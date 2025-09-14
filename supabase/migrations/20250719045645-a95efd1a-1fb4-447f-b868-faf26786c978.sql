-- Corrigir todas as políticas RLS para usar o clinica_id fixo
-- Primeiro, remover políticas problemáticas e recriar corretamente

-- Para tabela funcionarios
DROP POLICY IF EXISTS "Clinic isolation" ON public.funcionarios;
CREATE POLICY "Clinic isolation for funcionarios" 
ON public.funcionarios
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela agendamentos  
DROP POLICY IF EXISTS "Clinic isolation" ON public.agendamentos;
CREATE POLICY "Clinic isolation for agendamentos" 
ON public.agendamentos
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela exames
DROP POLICY IF EXISTS "Clinic isolation" ON public.exames;
CREATE POLICY "Clinic isolation for exames" 
ON public.exames
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela pacientes
DROP POLICY IF EXISTS "Clinic isolation" ON public.pacientes;
CREATE POLICY "Clinic isolation for pacientes" 
ON public.pacientes
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela convenios (adicionar RLS se não existir)
ALTER TABLE public.convenios ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Clinic isolation" ON public.convenios;
CREATE POLICY "Clinic isolation for convenios" 
ON public.convenios
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela categorias_exames (adicionar RLS se não existir) 
ALTER TABLE public.categorias_exames ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Clinic isolation" ON public.categorias_exames;
CREATE POLICY "Clinic isolation for categorias_exames" 
ON public.categorias_exames
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela receitas_medicas (adicionar RLS se não existir)
ALTER TABLE public.receitas_medicas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Clinic isolation" ON public.receitas_medicas;
CREATE POLICY "Clinic isolation for receitas_medicas" 
ON public.receitas_medicas
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Para tabela anotacoes_medicas (adicionar RLS se não existir)
ALTER TABLE public.anotacoes_medicas ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Clinic isolation" ON public.anotacoes_medicas;
CREATE POLICY "Clinic isolation for anotacoes_medicas" 
ON public.anotacoes_medicas
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');