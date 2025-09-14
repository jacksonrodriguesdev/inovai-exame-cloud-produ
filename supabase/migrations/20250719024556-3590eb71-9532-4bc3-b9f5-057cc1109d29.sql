
-- Fase 1: Correção da Estrutura do Banco de Dados

-- 1. Adicionar campos faltantes na tabela assinaturas (se não existirem)
ALTER TABLE assinaturas ADD COLUMN IF NOT EXISTS periodo_meses INTEGER DEFAULT 1;
ALTER TABLE assinaturas ADD COLUMN IF NOT EXISTS data_inicio DATE DEFAULT CURRENT_DATE;
ALTER TABLE assinaturas ADD COLUMN IF NOT EXISTS dias_restantes INTEGER DEFAULT 30;
ALTER TABLE assinaturas ADD COLUMN IF NOT EXISTS valor_original NUMERIC(10,2);
ALTER TABLE assinaturas ADD COLUMN IF NOT EXISTS percentual_desconto NUMERIC(5,2) DEFAULT 0.00;

-- 2. Atualizar registros existentes de assinaturas
UPDATE assinaturas 
SET 
  periodo_meses = 1,
  data_inicio = CURRENT_DATE,
  dias_restantes = 30,
  valor_original = 250.00,
  percentual_desconto = 0.00,
  valor = 250.00
WHERE periodo_meses IS NULL;

-- 3. Limpar planos antigos e criar novos planos corretos
DELETE FROM planos_assinatura;

-- 4. Inserir os 4 novos planos com valores corretos
INSERT INTO planos_assinatura (periodo_meses, valor_base, percentual_desconto, tipo_plano, limite_funcionarios, limite_medicos, ativo) VALUES
-- Mensal: R$ 250,00 (sem desconto)
(1, 250.00, 0.00, 'basico', 4, 8, true),
-- Trimestral: R$ 712,50 (5% desconto - equivale a R$ 237,50/mês)
(3, 750.00, 5.00, 'basico', 4, 8, true),
-- Semestral: R$ 1.350,00 (10% desconto - equivale a R$ 225,00/mês) 
(6, 1500.00, 10.00, 'basico', 4, 8, true),
-- Anual: R$ 2.550,00 (15% desconto - equivale a R$ 212,50/mês)
(12, 3000.00, 15.00, 'basico', 4, 8, true);

-- 5. Função para calcular próximo pagamento baseado no período
CREATE OR REPLACE FUNCTION calcular_proximo_pagamento(data_inicio DATE, periodo_meses INTEGER)
RETURNS DATE
LANGUAGE SQL
IMMUTABLE
AS $$
  SELECT data_inicio + INTERVAL '1 month' * periodo_meses;
$$;

-- 6. Trigger para atualizar próximo pagamento automaticamente
CREATE OR REPLACE FUNCTION update_proximo_pagamento()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.proximo_pagamento := calcular_proximo_pagamento(NEW.data_inicio, NEW.periodo_meses);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_proximo_pagamento ON assinaturas;
CREATE TRIGGER trigger_update_proximo_pagamento
  BEFORE INSERT OR UPDATE ON assinaturas
  FOR EACH ROW
  EXECUTE FUNCTION update_proximo_pagamento();
