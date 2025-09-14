-- Corrigir políticas RLS para tabela clinicas
-- Remover políticas existentes
DROP POLICY IF EXISTS "Clinic isolation" ON clinicas;

-- Criar políticas RLS mais permissivas para clinicas
CREATE POLICY "Allow all operations on clinicas" 
ON clinicas FOR ALL 
USING (true) 
WITH CHECK (true);

-- Adicionar campos faltantes na tabela medicos
ALTER TABLE medicos ADD COLUMN IF NOT EXISTS telefone text;
ALTER TABLE medicos ADD COLUMN IF NOT EXISTS email text;
ALTER TABLE medicos ADD COLUMN IF NOT EXISTS coren text;