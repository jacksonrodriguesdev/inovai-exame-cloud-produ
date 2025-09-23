/// <reference path="../_types/deno-shim.d.ts" />
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-env",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { clinicaId, motivo, feedback } = body;

    console.log("Cancelamento solicitado:", { clinicaId, motivo, feedback });

    // Conectar ao Supabase
    const { createClient } = await import("https://esm.sh/@supabase/supabase-js@2.50.0");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return new Response(JSON.stringify({ error: "Supabase não configurado" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

    // Buscar assinatura atual
    const { data: assinatura, error: assinaturaError } = await supabase
      .from("assinaturas")
      .select("*")
      .eq("clinica_id", clinicaId)
      .single();

    if (assinaturaError || !assinatura) {
      return new Response(JSON.stringify({ error: "Assinatura não encontrada" }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Atualizar para pendente_cancelamento até fim do período já pago
    const { error: updateError } = await supabase
      .from("assinaturas")
      .update({
        status: "pendente_cancelamento",
        cancelamento_motivo: motivo,
        cancelamento_feedback: feedback,
        cancelamento_solicitado_em: new Date().toISOString(),
      })
      .eq("clinica_id", clinicaId);

    if (updateError) {
      return new Response(JSON.stringify({ error: "Erro ao cancelar assinatura" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        success: true,
        message: "Cancelamento solicitado com sucesso",
        usoAte: assinatura.proximo_pagamento, // data do fim do ciclo
      }),
      {
        status: 200,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  } catch (error) {
    console.error("Erro no cancelamento:", error);
    return new Response(JSON.stringify({ error: error.message || "Erro interno" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});