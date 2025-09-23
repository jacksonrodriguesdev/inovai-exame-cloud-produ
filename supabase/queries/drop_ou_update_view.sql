-- Exemplo para remover uma VIEW antiga
DROP VIEW IF EXISTS public.minha_view_antiga;

-- Ou recriar com o JOIN correto:
CREATE OR REPLACE VIEW public.vw_assinaturas_enriquecidas AS
SELECT
  a.clinica_id,
  p.slug AS tipo_plano,
  a.periodo_meses,
  a.status,
  a.valor,
  a.proximo_pagamento,
  p.valor_base AS valor_base_plano,
  p.limite_funcionarios,
  p.limite_exames_mensais
FROM public.assinaturas a
LEFT JOIN public.planos_assinatura p ON p.id = a.plano_id;
select
  p.id,
  p.nome,
  p.slug,
  p.slug as tipo_plano, -- compatível com schema sem coluna tipo_plano
  p.valor_base,
  p.limite_funcionarios,
  p.limite_exames_mensais,
  p.ativo
from public.planos_assinatura p
-- se existir algum filtro por tipo_plano, troque por slug, por ex.:
-- where p.slug = 'basico'
order by p.valor_base;