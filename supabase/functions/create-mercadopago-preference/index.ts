
/// <reference path="../_types/deno-shim.d.ts" />
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

// No escopo do arquivo (topo): defina um CORS padrão
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-env",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
};

const DESCONTOS: Record<number, number> = { 1: 0, 3: 5, 6: 10, 12: 15 };

// Fim do arquivo (assegure que não há código após o fechamento do serve)
serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json().catch(() => ({}));
    const { clinicaId, clinicaNome, clinicaEmail, tipoPlano, periodoMeses } = body || {};

    if (!clinicaId || !tipoPlano || !periodoMeses) {
      return new Response(JSON.stringify({ error: "Parâmetros inválidos" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL") ?? "";
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ 
        error: "Variáveis de ambiente do Supabase ausentes",
        details: {
          missing: [
            !SUPABASE_URL ? "SUPABASE_URL" : null,
            !SUPABASE_SERVICE_ROLE_KEY ? "SUPABASE_SERVICE_ROLE_KEY" : null
          ].filter(Boolean)
        }
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });

    // Buscar plano por slug (modelo novo) com fallback para tipo_plano (modelo antigo), sem selecionar tipo_plano
    let plano: any = null;

    // 1) Tenta por slug (sem filtrar por 'ativo' para evitar erro se a coluna não existir)
    const { data: planoBySlug, error: slugErr } = await supabase
      .from("planos_assinatura")
      .select("id, nome, slug, valor_base, limite_funcionarios, limite_exames_mensais")
      .eq("slug", String(tipoPlano))
      .maybeSingle();

    if (planoBySlug) {
      plano = planoBySlug;
    }

    // 2) Fallback por tipo_plano (se existir no schema antigo)
    if (!plano) {
      const { data: planoByTipo, error: byTipoErr } = await supabase
        .from("planos_assinatura")
        .select("id, nome, slug, valor_base, limite_funcionarios, limite_exames_mensais")
        .eq("tipo_plano", String(tipoPlano))
        .maybeSingle();

      if (planoByTipo) {
        plano = { ...planoByTipo, slug: planoByTipo.slug ?? String(tipoPlano) };
      } else if (byTipoErr) {
        console.warn("Fallback por tipo_plano falhou (coluna pode não existir):", byTipoErr?.message);
      }

      if (!plano) {
        return new Response(JSON.stringify({ 
          error: "Plano não encontrado",
          details: {
            tipoPlanoRecebido: tipoPlano,
            slugErr: slugErr?.message ?? null,
            byTipoErr: byTipoErr?.message ?? null
          }
        }), {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }

    if (!plano) {
      return new Response(JSON.stringify({ error: "Plano não encontrado ou inativo" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const meses = Number(periodoMeses);
    const pct = DESCONTOS[meses] ?? 0;
    const valorPeriodo = Number(plano.valor_base) * meses;
    const valorFinal = Math.round(valorPeriodo * (1 - pct / 100) * 100) / 100;

    const planDescription = meses === 1 ? "Mensal" : meses === 3 ? "Trimestral" : meses === 6 ? "Semestral" : "Anual";
    const title = `MedSys Pro - Plano ${plano.nome} - ${planDescription}`;
    const description = `Acesso ao sistema (${plano.nome}) - ${planDescription}`;
    const payerEmail = clinicaEmail || "assinatura@medsyspro.com";
    const originUrl = req.headers.get("origin") || "https://medsyspro.com";

    // Corrigido para usar /pagamentos
    const successUrl = `${originUrl}/pagamentos?success=true`;
    const failureUrl = `${originUrl}/pagamentos?failure=true`;
    const pendingUrl = `${originUrl}/pagamentos?pending=true`;

    const preferencePayload = {
      items: [
        {
          id: `assinatura-medsyspro-${plano.slug}-${meses}m`,
          title,
          description,
          quantity: 1,
          currency_id: "BRL",
          unit_price: valorFinal,
        },
      ],
      payer: {
        email: payerEmail,
        name: clinicaNome || "Clínica",
      },
      external_reference: JSON.stringify({
        clinicaId,
        tipo_plano: String(plano.slug),
        periodoMeses: meses,
        valorFinal,
        valorOriginal: valorPeriodo,
        percentualDesconto: pct,
        limite_funcionarios: plano.limite_funcionarios,
        limite_exames_mensais: plano.limite_exames_mensais,
      }),
      back_urls: { success: successUrl, failure: failureUrl, pending: pendingUrl },
      auto_return: "approved",
      notification_url: `${SUPABASE_URL}/functions/v1/mercadopago-webhook`,
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    };

    // Auto-seleção de ambiente (test | production) com override por header x-env
    const url = new URL(req.url);
    const origin = req.headers.get('origin') || '';
    const host = origin ? new URL(origin).host : url.host;
  
    const headerEnv = (req.headers.get('x-env') || '').toLowerCase();
    const targetEnv =
      headerEnv === 'test' || headerEnv === 'production'
        ? headerEnv
        : host.includes('localhost') || host.includes('127.0.0.1')
        ? 'test'
        : 'production';
    
    // 1) Resolve Access Token por variáveis de ambiente (test/prod e PT-BR/EN)
    let MERCADOPAGO_ACCESS_TOKEN =
      Deno.env.get('MERCADOPAGO_ACCESS_TOKEN') ||
      (targetEnv === 'test'
        ? (
            // seus secrets personalizados (TESTE)
            Deno.env.get('TESTE_DE_TOKEN_DE_ACESSO_DO_MERCADOPAGO') ||
            // nomes padrão/fallbacks
            Deno.env.get('MERCADOPAGO_ACCESS_TOKEN_TEST') ||
            Deno.env.get('APP_USR_TOKEN_DE_ACESSO') ||
            Deno.env.get('APP_USR_ACCESS_TOKEN')
          )
        : (
            // seus secrets personalizados (PRODUÇÃO)
            Deno.env.get('PRODUÇÃO_DE_TOKEN_DE_ACESSO_MERCADOPAGO') ||
            Deno.env.get('PRODUCAO_DE_TOKEN_DE_ACESSO_MERCADOPAGO') ||
            // nomes padrão/fallbacks
            Deno.env.get('MERCADOPAGO_ACCESS_TOKEN_PRODUCTION') ||
            Deno.env.get('MERCADOPAGO_ACCESS_TOKEN_PRODUCAO') ||
            Deno.env.get('APP_USR_TOKEN_DE_ACESSO_PRODUCAO') ||
            Deno.env.get('APP_USR_ACCESS_TOKEN_PRODUCTION') ||
            Deno.env.get('APP_USR_ACCESS_TOKEN')
          )
      ) ||
      '';
  
    // 2) Fallback: buscar no banco em mercadopago_credentials (environment = 'test'|'production' e active = true)
    if (!MERCADOPAGO_ACCESS_TOKEN) {
      const { data: cred, error: credError } = await supabase
        .from('mercadopago_credentials')
        .select('access_token')
        .eq('environment', targetEnv)
        .eq('active', true)
        .maybeSingle();
  
      if (credError) {
        console.error('Erro ao buscar credenciais do Mercado Pago:', credError);
        return new Response(
          JSON.stringify({ error: 'Credenciais do Mercado Pago não configuradas.' }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
  
      if (cred?.access_token) {
        MERCADOPAGO_ACCESS_TOKEN = cred.access_token;
      }
    }
  
    if (!MERCADOPAGO_ACCESS_TOKEN) {
      return new Response(
        JSON.stringify({ error: 'Access Token do Mercado Pago ausente.' }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }
  
    // Criar preferência no Mercado Pago
    const mpResp = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${MERCADOPAGO_ACCESS_TOKEN}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(preferencePayload),
    });

    const mpData = await mpResp.json();

    if (!mpResp.ok || !mpData?.init_point) {
      return new Response(JSON.stringify({ error: "Erro ao criar preferência", details: mpData }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Escolhe URL apropriada para o ambiente (sandbox no test; init_point no production)
    const chosenUrl = targetEnv === 'test'
      ? (mpData.sandbox_init_point || mpData.init_point)
      : mpData.init_point;

    return new Response(JSON.stringify({
      url: chosenUrl,
      preference_id: mpData.id,
      init_point: mpData.init_point,
      sandbox_init_point: mpData.sandbox_init_point ?? null,
      environment: targetEnv,
      preference: {
        id: mpData.id,
        init_point: mpData.init_point,
        sandbox_init_point: mpData.sandbox_init_point ?? null
      }
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    return new Response(JSON.stringify({ error: error?.message || "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
