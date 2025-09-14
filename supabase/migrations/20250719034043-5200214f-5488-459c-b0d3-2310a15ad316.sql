-- Adicionar uma assinatura de teste para a clínica
INSERT INTO assinaturas (
  clinica_id,
  tipo_plano,
  valor,
  status,
  data_inicio,
  periodo_meses,
  dias_restantes,
  limite_funcionarios,
  limite_medicos,
  percentual_desconto,
  valor_original
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Mensal',
  250.00,
  'ativa',
  CURRENT_DATE,
  1,
  30,
  4,
  8,
  0.00,
  250.00
);