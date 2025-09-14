
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const body = await req.json();
    const { 
      clinicaId, 
      clinicaNome, 
      clinicaEmail, 
      planoId,
      periodoMeses,
      valorFinal,
      valorOriginal,
      percentualDesconto
    } = body;

    console.log('Dados recebidos:', { 
      clinicaId, 
      clinicaNome, 
      clinicaEmail, 
      planoId, 
      periodoMeses, 
      valorFinal,
      valorOriginal,
      percentualDesconto
    });

    // Verificar se o Access Token está configurado
    const mpAccessToken = Deno.env.get("MERCADOPAGO_ACCESS_TOKEN");
    if (!mpAccessToken) {
      console.error("MERCADOPAGO_ACCESS_TOKEN não configurado");
      return new Response(JSON.stringify({ 
        error: "Access Token do Mercado Pago não configurado" 
      }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    console.log('Access Token encontrado, criando preferência...');

    // Conectar ao Supabase para validar o plano
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Buscar dados do plano no banco
    const { data: planoData, error: planoError } = await supabaseClient
      .from('planos_assinatura')
      .select('*')
      .eq('id', planoId)
      .single();

    if (planoError || !planoData) {
      console.error('Erro ao buscar plano:', planoError);
      return new Response(JSON.stringify({ error: 'Plano não encontrado' }), {
        status: 404,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    console.log('Plano encontrado:', planoData);

    // Calcular valores corretos
    const valorCalculado = planoData.valor_base * (1 - (planoData.percentual_desconto || 0) / 100);
    const valorFinalCorreto = Math.round(valorCalculado * 100) / 100; // Arredondar para 2 casas decimais
    
    console.log('Valores:', {
      valorBase: planoData.valor_base,
      percentualDesconto: planoData.percentual_desconto,
      valorCalculado,
      valorFinalCorreto,
      valorRecebido: valorFinal
    });

    // Usar valor calculado para garantir consistência
    const amount = valorFinalCorreto;
    const planDescription = periodoMeses === 1 ? "Mensal" : 
                          periodoMeses === 3 ? "Trimestral" :
                          periodoMeses === 6 ? "Semestral" : 
                          periodoMeses === 12 ? "Anual" : `${periodoMeses} Meses`;
    
    const title = `MedSys Pro - Plano ${planDescription}`;
    const description = `Acesso completo ao sistema de gestão clínica - ${clinicaNome || 'Clínica'} - ${planDescription}`;
    const payerEmail = clinicaEmail || "assinatura@medsyspro.com";
    const originUrl = req.headers.get("origin") || "https://medsyspro.com";
    
    const successUrl = `${originUrl}/dashboard/pagamentos?success=true`;
    const failureUrl = `${originUrl}/dashboard/pagamentos?failure=true`;
    const pendingUrl = `${originUrl}/dashboard/pagamentos?pending=true`;

    // Criação da preferência via API Mercado Pago
    const preferencePayload = {
      items: [
        {
          id: `assinatura-medsyspro-${periodoMeses}m`,
          title,
          description,
          quantity: 1,
          currency_id: "BRL",
          unit_price: amount,
        },
      ],
      payer: {
        email: payerEmail,
        name: clinicaNome || "Clínica"
      },
      external_reference: JSON.stringify({
        clinicaId,
        planoId,
        periodoMeses,
        valorFinal: valorFinalCorreto,
        valorOriginal: planoData.valor_base,
        percentualDesconto: planoData.percentual_desconto,
        tipo_plano: planoData.tipo_plano,
        limite_funcionarios: planoData.limite_funcionarios,
        limite_medicos: planoData.limite_medicos
      }),
      back_urls: {
        success: successUrl,
        failure: failureUrl,
        pending: pendingUrl
      },
      auto_return: "approved",
      notification_url: `https://sxtqlnayloetwlcjtkbj.supabase.co/functions/v1/mercadopago-webhook`,
      expires: true,
      expiration_date_from: new Date().toISOString(),
      expiration_date_to: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 horas
    };

    console.log('Enviando preferência para Mercado Pago...');

    const mpResponse = await fetch("https://api.mercadopago.com/checkout/preferences", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${mpAccessToken}`,
      },
      body: JSON.stringify(preferencePayload),
    });

    const mpData = await mpResponse.json();
    console.log('Resposta do Mercado Pago:', mpData);

    if (!mpResponse.ok) {
      console.error('Erro na API do Mercado Pago:', mpData);
      return new Response(JSON.stringify({ 
        error: "Erro ao criar preferência no Mercado Pago", 
        details: mpData 
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    if (!mpData.init_point) {
      console.error('URL de pagamento não gerada:', mpData);
      return new Response(JSON.stringify({ 
        error: "URL de pagamento não foi gerada pelo Mercado Pago" 
      }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    console.log('Preferência criada com sucesso:', mpData.init_point);

    return new Response(JSON.stringify({ 
      url: mpData.init_point,
      preference_id: mpData.id 
    }), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error('Erro geral:', error);
    return new Response(JSON.stringify({ 
      error: error.message || "Erro interno do servidor" 
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
