/// <reference path="../_types/deno-shim.d.ts" />
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.50.0";

serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-env, accept",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
  };

  if (req.method === "OPTIONS") {
    // retorna 204 com "ok" para passar no preflight
    return new Response("ok", { status: 204, headers: corsHeaders });
  }

  try {
    const { clinicaId } = await req.json();

    if (!clinicaId) {
      return new Response(JSON.stringify({ error: "clinicaId é obrigatório" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: "Supabase não configurado" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Já existe assinatura?
    const { data: assinaturaExistente, error: assinaturaErr } = await supabase
      .from("assinaturas")
      .select("*")
      .eq("clinica_id", clinicaId)
      .maybeSingle();

    if (assinaturaErr) {
      console.error("Erro ao buscar assinatura:", assinaturaErr);
      return new Response(JSON.stringify({ error: "Erro ao buscar assinatura" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (assinaturaExistente) {
      return new Response(JSON.stringify({ created: false, assinatura: assinaturaExistente }), {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Buscar Plano Básico no banco
    const { data: planoBasico, error: planoErr } = await supabase
      .from("planos_assinatura")
      .select("id, nome, slug, valor_base, limite_funcionarios, limite_exames_mensais, ativo")
      .eq("slug", "basico")
      .eq("ativo", true)
      .maybeSingle();

    if (planoErr || !planoBasico) {
      return new Response(JSON.stringify({ error: "Plano Básico não encontrado ou inativo" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Dentro do handler principal, ao montar o payload de assinatura inicial:
    const hoje = new Date();
    const periodo = 1; // plano básico inicial padrão (ajuste se houver outro fluxo)
    const inicio = hoje.toISOString().split("T")[0];
    
    // Próximo pagamento por mês-calendário
    const proximo = new Date(hoje);
    proximo.setMonth(proximo.getMonth() + periodo);
    const proximoPagamento = proximo.toISOString().split("T")[0];
    
    // Cálculos financeiros do plano inicial (básico mensal, sem desconto)
    const valorBaseMensal = Number(planoBasico.valor_base ?? 0);
    const percentualDesconto = 0; // sem desconto para o plano inicial
    const valorPeriodo = Math.round((valorBaseMensal * periodo) * (1 - percentualDesconto / 100) * 100) / 100;

    const insertPayload = {
      clinica_id: clinicaId,
      plano_id: planoBasico.id,
      status: "ativa",
      periodo_meses: periodo,
      data_inicio: inicio,
      proximo_pagamento: proximoPagamento,
      dias_restantes: 30,
      valor_base: valorBaseMensal,
      percentual_desconto: percentualDesconto,
      valor: valorPeriodo,
      limite_funcionarios: planoBasico.limite_funcionarios,
      limite_exames_mensais: planoBasico.limite_exames_mensais,
      exames_uploads_consumidos: 0,
      tipo_plano: planoBasico.slug, // novo: garante slug do plano ativo
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    const { error: insertErr } = await supabase.from("assinaturas").insert(insertPayload);
    if (insertErr) {
      console.error("Erro ao criar assinatura inicial:", insertErr);
      return new Response(JSON.stringify({ error: "Erro ao criar assinatura inicial" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(JSON.stringify({ created: true, assinatura: insertPayload }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Erro ensure-initial-basic-subscription:", error);
    return new Response(JSON.stringify({ error: error?.message || "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});