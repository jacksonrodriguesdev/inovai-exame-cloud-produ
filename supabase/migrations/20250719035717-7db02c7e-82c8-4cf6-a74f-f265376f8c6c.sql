
-- 1. Remover planos existentes incorretos
DELETE FROM planos_assinatura;

-- 2. Criar os novos planos conforme especificado

-- PLANO BÁSICO (4 funcionários, 10 médicos, R$ 250/mês)
INSERT INTO planos_assinatura (periodo_meses, valor_base, percentual_desconto, tipo_plano, limite_funcionarios, limite_medicos, ativo) VALUES
(1, 250.00, 0.00, 'basico', 4, 10, true),      -- Mensal: R$ 250,00
(3, 750.00, 5.00, 'basico', 4, 10, true),      -- Trimestral: R$ 712,50 (5% desconto)
(6, 1500.00, 10.00, 'basico', 4, 10, true),    -- Semestral: R$ 1.350,00 (10% desconto)
(12, 3000.00, 15.00, 'basico', 4, 10, true);   -- Anual: R$ 2.550,00 (15% desconto)

-- PLANO INTERMEDIÁRIO (8 funcionários, 15 médicos, R$ 450/mês)
INSERT INTO planos_assinatura (periodo_meses, valor_base, percentual_desconto, tipo_plano, limite_funcionarios, limite_medicos, ativo) VALUES
(1, 450.00, 0.00, 'intermediario', 8, 15, true),   -- Mensal: R$ 450,00
(3, 1350.00, 5.00, 'intermediario', 8, 15, true),  -- Trimestral: R$ 1.282,50 (5% desconto)
(6, 2700.00, 10.00, 'intermediario', 8, 15, true), -- Semestral: R$ 2.430,00 (10% desconto)
(12, 5400.00, 15.00, 'intermediario', 8, 15, true); -- Anual: R$ 4.590,00 (15% desconto)

-- PLANO PRÓ (12 funcionários, 20 médicos, R$ 650/mês)
INSERT INTO planos_assinatura (periodo_meses, valor_base, percentual_desconto, tipo_plano, limite_funcionarios, limite_medicos, ativo) VALUES
(1, 650.00, 0.00, 'pro', 12, 20, true),        -- Mensal: R$ 650,00
(3, 1950.00, 5.00, 'pro', 12, 20, true),       -- Trimestral: R$ 1.852,50 (5% desconto)
(6, 3900.00, 10.00, 'pro', 12, 20, true),      -- Semestral: R$ 3.510,00 (10% desconto)
(12, 7800.00, 15.00, 'pro', 12, 20, true);     -- Anual: R$ 6.630,00 (15% desconto)

-- 3. Atualizar a assinatura existente da clínica para o plano básico correto
UPDATE assinaturas 
SET 
  tipo_plano = 'basico',
  limite_funcionarios = 4,
  limite_medicos = 10,
  valor = 250.00,
  valor_original = 250.00,
  status = 'ativa',
  dias_restantes = 30,
  proximo_pagamento = CURRENT_DATE + INTERVAL '30 days',
  periodo_meses = 1,
  percentual_desconto = 0.00,
  updated_at = NOW()
WHERE clinica_id = '00000000-0000-0000-0000-000000000001';

-- 4. Verificar se existe a assinatura, se não existir, criar uma
INSERT INTO assinaturas (clinica_id, tipo_plano, limite_funcionarios, limite_medicos, valor, valor_original, status, dias_restantes, proximo_pagamento, periodo_meses, percentual_desconto)
SELECT '00000000-0000-0000-0000-000000000001', 'basico', 4, 10, 250.00, 250.00, 'ativa', 30, CURRENT_DATE + INTERVAL '30 days', 1, 0.00
WHERE NOT EXISTS (
  SELECT 1 FROM assinaturas WHERE clinica_id = '00000000-0000-0000-0000-000000000001'
);
