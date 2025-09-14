-- Adicionar coluna percentual_desconto na tabela planos_assinatura primeiro
ALTER TABLE planos_assinatura ADD COLUMN IF NOT EXISTS percentual_desconto NUMERIC(5,2) DEFAULT 0.00;