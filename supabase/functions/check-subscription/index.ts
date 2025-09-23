
import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { clinicaId } = await req.json()

    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    // Get subscription data
    const { data: assinatura, error } = await supabase
      .from('assinaturas')
      .select('*')
      .eq('clinica_id', clinicaId)
      .single()

    if (error || !assinatura) {
      return new Response(JSON.stringify({
        subscription: null,
        status: 'inactive',
        dias_restantes: 0
      }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      })
    }

    // NOVO: calcular dias_restantes por proximo_pagamento e atualizar status se venceu
    let diasRestantes = 0
    let novoStatus = assinatura.status

    if (assinatura.proximo_pagamento) {
      const hoje = new Date()
      const dataProx = new Date(assinatura.proximo_pagamento)
      const diffDays = Math.ceil((dataProx.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24))
      diasRestantes = Math.max(0, diffDays)
      // Se passou da data, expirar
      if (diffDays <= 0) {
        novoStatus = 'expirada'
      }
    }

    // Atualiza se algo mudou
    if (novoStatus !== assinatura.status || diasRestantes !== assinatura.dias_restantes) {
      await supabase
        .from('assinaturas')
        .update({
          status: novoStatus,
          dias_restantes: diasRestantes,
          updated_at: new Date().toISOString(),
        })
        .eq('id', assinatura.id)
    }

    return new Response(JSON.stringify({
      subscription: {
        ...assinatura,
        status: novoStatus,
        dias_restantes: diasRestantes,
      }
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      status: 200,
    })
  } catch (error) {
    console.error('Error checking subscription:', error)
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})
