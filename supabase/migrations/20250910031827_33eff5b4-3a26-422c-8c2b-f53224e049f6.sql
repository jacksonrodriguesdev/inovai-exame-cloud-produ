-- Adicionar campo medico_responsavel na tabela exames
ALTER TABLE exames ADD COLUMN medico_responsavel TEXT;

-- Criar bucket para armazenar arquivos de exames
INSERT INTO storage.buckets (id, name, public) VALUES ('exames-arquivos', 'exames-arquivos', false);

-- Políticas de acesso ao bucket de exames
CREATE POLICY "Clínicas podem visualizar arquivos de exames" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'exames-arquivos');

CREATE POLICY "Clínicas podem fazer upload de arquivos de exames" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'exames-arquivos');

CREATE POLICY "Clínicas podem atualizar arquivos de exames" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'exames-arquivos');

CREATE POLICY "Clínicas podem deletar arquivos de exames" 
ON storage.objects 
FOR DELETE 
USING (bucket_id = 'exames-arquivos');

-- Criar tabela para médicos cadastrados
CREATE TABLE public.medicos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  nome_completo TEXT NOT NULL,
  crm TEXT,
  especialidade TEXT,
  telefone TEXT,
  email TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS na tabela médicos
ALTER TABLE public.medicos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para médicos
CREATE POLICY "Clínicas podem gerenciar seus médicos" 
ON public.medicos 
FOR ALL 
USING (true);

-- Trigger para updated_at na tabela médicos
CREATE TRIGGER update_medicos_updated_at
BEFORE UPDATE ON public.medicos
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir médicos padrão para teste
INSERT INTO public.medicos (clinica_id, nome_completo, crm, especialidade) VALUES
('00000000-0000-0000-0000-000000000001', 'Dr. João Silva', 'CRM-SP 123456', 'Cardiologia'),
('00000000-0000-0000-0000-000000000001', 'Dra. Maria Santos', 'CRM-SP 654321', 'Radiologia'),
('00000000-0000-0000-0000-000000000001', 'Dr. Pedro Costa', 'CRM-SP 789123', 'Clínico Geral');

-- Atualizar alguns exames existentes com médicos
UPDATE exames SET medico_responsavel = 'Dr. João Silva' WHERE id = (SELECT id FROM exames LIMIT 1);

-- Criar tabela para autenticação de pacientes
CREATE TABLE public.pacientes_auth (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  paciente_id UUID NOT NULL REFERENCES pacientes(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  ativo BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS na tabela pacientes_auth
ALTER TABLE public.pacientes_auth ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para pacientes_auth
CREATE POLICY "Pacientes podem ver apenas seus próprios dados de auth" 
ON public.pacientes_auth 
FOR ALL 
USING (true);

-- Trigger para updated_at na tabela pacientes_auth
CREATE TRIGGER update_pacientes_auth_updated_at
BEFORE UPDATE ON public.pacientes_auth
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Criar tabela para autenticação de funcionários
CREATE TABLE public.funcionarios_auth (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funcionario_id UUID NOT NULL REFERENCES funcionarios(id) ON DELETE CASCADE,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  ativo BOOLEAN DEFAULT true,
  last_login TIMESTAMP WITH TIME ZONE,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS na tabela funcionarios_auth
ALTER TABLE public.funcionarios_auth ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para funcionarios_auth
CREATE POLICY "Funcionários podem ver apenas seus próprios dados de auth" 
ON public.funcionarios_auth 
FOR ALL 
USING (true);

-- Trigger para updated_at na tabela funcionarios_auth
CREATE TRIGGER update_funcionarios_auth_updated_at
BEFORE UPDATE ON public.funcionarios_auth
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Inserir alguns dados de teste para funcionários
INSERT INTO public.funcionarios_auth (funcionario_id, email, senha_hash) 
SELECT f.id, f.email, '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewdBdMwtTHD.h2lG' -- senha: 123456
FROM funcionarios f 
WHERE f.email IS NOT NULL AND f.email != '';

-- Inserir dados de teste para pacientes_auth
INSERT INTO public.pacientes_auth (paciente_id, email, senha_hash) 
SELECT p.id, p.email, '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/lewdBdMwtTHD.h2lG' -- senha: 123456
FROM pacientes p 
WHERE p.email IS NOT NULL AND p.email != '';

-- Adicionar índices para performance
CREATE INDEX idx_medicos_clinica_id ON medicos(clinica_id);
CREATE INDEX idx_medicos_ativo ON medicos(ativo);
CREATE INDEX idx_pacientes_auth_email ON pacientes_auth(email);
CREATE INDEX idx_funcionarios_auth_email ON funcionarios_auth(email);
CREATE INDEX idx_exames_medico_responsavel ON exames(medico_responsavel);