
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

// No escopo do arquivo (topo): CORS padrão
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-env",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

serve(async (req) => {
  // Handle preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Ajuste: aceitar seus secrets personalizados e manter fallbacks
    let MERCADOPAGO_ACCESS_TOKEN =
      // Prioriza produção (webhook geralmente roda em produção)
      Deno.env.get('PRODUÇÃO_DE_TOKEN_DE_ACESSO_MERCADOPAGO') || // com acento
      Deno.env.get('PRODUCAO_DE_TOKEN_DE_ACESSO_MERCADOPAGO') ||  // sem acento
      Deno.env.get('MERCADOPAGO_ACCESS_TOKEN') ||
      Deno.env.get('MERCADOPAGO_ACCESS_TOKEN_PRODUCTION') ||
      Deno.env.get('MERCADOPAGO_ACCESS_TOKEN_PRODUCAO') ||
      Deno.env.get('APP_USR_ACCESS_TOKEN_PRODUCTION') ||
      // Fallbacks de teste
      Deno.env.get('MERCADOPAGO_ACCESS_TOKEN_TEST') ||
      Deno.env.get('TESTE_DE_TOKEN_DE_ACESSO_DO_MERCADOPAGO') ||
      Deno.env.get('APP_USR_ACCESS_TOKEN');
    
    if (!MERCADOPAGO_ACCESS_TOKEN) {
      console.error("MERCADOPAGO_ACCESS_TOKEN não configurado.");
      return new Response(JSON.stringify({ error: "MERCADOPAGO_ACCESS_TOKEN não configurado." }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Recebe a notificação do Mercado Pago
    const url = new URL(req.url);
    const body = req.method === "POST" ? await req.json().catch(() => ({})) : {};
    const type = url.searchParams.get("type") || body.type || "";
    const action = url.searchParams.get("action") || body.action || "";
    const dataId = url.searchParams.get("data.id") || (body.data && body.data.id) || "";

    console.log("[Webhook] type:", type, "action:", action, "id:", dataId);

    // Só processa eventos de pagamento (payment)
    if (type === "payment" && dataId) {
      // Buscar status do pagamento no Mercado Pago
      const paymentRes = await fetch(`https://api.mercadopago.com/v1/payments/${dataId}`, {
        headers: {
          "Authorization": `Bearer ${mpAccessToken}`,
          "Content-Type": "application/json"
        },
      });
      const paymentData = await paymentRes.json();

      if (!paymentData || !paymentData.status) {
        console.error("Pagamento não encontrado no Mercado Pago", paymentData);
        return new Response("Pagamento não encontrado", { status: 400, headers: corsHeaders });
      }

      // Determinar status da assinatura
      let novoStatus = "";
      if (paymentData.status === "approved") {
        novoStatus = "ativa";
      } else if (paymentData.status === "pending") {
        novoStatus = "pendente";
      } else {
        novoStatus = "expirada";
      }

      // A referência externa contém os dados do plano
      let referenceData;
      try {
        referenceData = JSON.parse(paymentData.external_reference || "{}");
      } catch (_) {
        referenceData = {};
      }

      const { 
        clinicaId, 
        tipo_plano = "basico",
        periodoMeses = 1, 
        valorFinal = 300.00,
        valorOriginal = 300.00,
        percentualDesconto = 0.00,
        limite_funcionarios: limiteFuncRef,
        limite_exames_mensais: limiteExamesRef
      } = referenceData;

      if (!clinicaId) {
        console.error("clinicaId não encontrado na referência externa.");
        return new Response("Referencia externa inválida", { status: 400, headers: corsHeaders });
      }

      // Conecta Supabase client
      const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.50.0");
      const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
      const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
      if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
        console.error("Credenciais do Supabase não configuradas.");
        return new Response("Supabase não configurado", { status: 500, headers: corsHeaders });
      }
      const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

      // Recupera assinatura existente
      const { data: assinatura, error: assinaturaErr } = await supabase
        .from("assinaturas")
        .select("*")
        .eq("clinica_id", clinicaId)
        .maybeSingle();

      if (assinaturaErr) {
        console.error("Erro ao buscar assinatura", assinaturaErr);
        return new Response("Erro ao buscar assinatura", { status: 500, headers: corsHeaders });
      }

      // Calcular data de início e próximo pagamento
      const hoje = new Date();
      const dataInicio = hoje.toISOString().split("T")[0];

      // Fallback local (alinhado com o seed do banco)
      const FALLBACK: Record<string, { limite_funcionarios: number; limite_exames_mensais: number; valor_base: number }> = {
        basico:       { limite_funcionarios: 4,  limite_exames_mensais: 100, valor_base: 300 },
        profissional: { limite_funcionarios: 4,  limite_exames_mensais: 200, valor_base: 490 },
        premium:      { limite_funcionarios: 10, limite_exames_mensais: 500, valor_base: 690 },
      };
      const fallback = FALLBACK[tipo_plano] || FALLBACK.basico;

      const periodo = Number(periodoMeses) || 1;
      const valorOrigNum = Number(valorOriginal) || 0;
      const valorFinalNum = Number(valorFinal) || 0;
      const monthlyBaseCalc = valorOrigNum > 0 && periodo > 0
        ? Math.round((valorOrigNum / periodo) * 100) / 100
        : fallback.valor_base;

      // Monta payload
      let updatePayload: Record<string, any> = {
        status: novoStatus,
        valor: valorFinalNum,
        valor_base: monthlyBaseCalc,
        percentual_desconto: Number(percentualDesconto) || 0,
        periodo_meses: periodo,
        tipo_plano,
        updated_at: new Date().toISOString(),
      };

      if (novoStatus === "ativa") {
        const proximoPagamento = new Date(dataInicio);
        proximoPagamento.setMonth(proximoPagamento.getMonth() + periodo);

        updatePayload.dias_restantes = 30;
        updatePayload.proximo_pagamento = proximoPagamento.toISOString().split("T")[0];
        updatePayload.limite_funcionarios   = (typeof limiteFuncRef === "number") ? limiteFuncRef : fallback.limite_funcionarios;
        updatePayload.limite_exames_mensais = (typeof limiteExamesRef === "number") ? limiteExamesRef : fallback.limite_exames_mensais;
        updatePayload.exames_uploads_consumidos = 0;
      }

      // Inserir/atualizar assinatura
      if (!assinatura) {
        const { error: insertErr } = await supabase
          .from("assinaturas")
          .insert({
            clinica_id: clinicaId,
            ...updatePayload,
            created_at: new Date().toISOString(),
          });
        if (insertErr) {
          console.error("Erro ao inserir assinatura", insertErr);
          return new Response("Erro ao salvar assinatura", { status: 500, headers: corsHeaders });
        }
        console.log("Assinatura criada para a clínica", clinicaId, "status:", novoStatus, "período:", periodo, "meses");
      } else {
        // Atualizar assinatura existente
        const { error: updateErr } = await supabase
          .from("assinaturas")
          .update(updatePayload)
          .eq("clinica_id", clinicaId);
        if (updateErr) {
          console.error("Erro ao atualizar assinatura", updateErr);
          return new Response("Erro ao atualizar assinatura", { status: 500, headers: corsHeaders });
        }
        console.log("Assinatura atualizada para clínica", clinicaId, "para status:", novoStatus, "período:", periodo, "meses");
      }

      return new Response("Notificação processada", { status: 200, headers: corsHeaders });
    }

    // Outros tipos
    return new Response("Evento ignorado", { status: 200, headers: corsHeaders });
  } catch (e) {
    console.error("Erro no webhook do Mercado Pago", e);
    return new Response("Erro interno", { status: 500, headers: corsHeaders });
  }
});

// Ao retornar (sucesso/erro), sempre inclua os headers
return new Response(JSON.stringify({ ok: true }), {
  status: 200,
  headers: { ...corsHeaders, "Content-Type": "application/json" }
});
