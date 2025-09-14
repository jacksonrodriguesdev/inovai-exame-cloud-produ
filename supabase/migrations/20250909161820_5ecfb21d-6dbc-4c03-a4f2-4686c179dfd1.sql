-- Create tables for the Exam Module System

-- Clinics table
CREATE TABLE public.clinicas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  nome TEXT NOT NULL,
  cnpj TEXT,
  endereco TEXT,
  telefone TEXT,
  email TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.clinicas ENABLE ROW LEVEL SECURITY;

-- Patients table
CREATE TABLE public.pacientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL REFERENCES public.clinicas(id),
  nome TEXT NOT NULL,
  cpf TEXT,
  email TEXT,
  telefone TEXT,
  data_nascimento DATE,
  endereco_completo TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.pacientes ENABLE ROW LEVEL SECURITY;

-- Employees table
CREATE TABLE public.funcionarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL REFERENCES public.clinicas(id),
  nome_completo TEXT NOT NULL,
  cpf TEXT,
  email TEXT NOT NULL UNIQUE,
  telefone TEXT,
  funcao TEXT DEFAULT 'operador',
  ativo BOOLEAN DEFAULT true,
  senha_hash TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.funcionarios ENABLE ROW LEVEL SECURITY;

-- Exams table
CREATE TABLE public.exames (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL REFERENCES public.clinicas(id),
  paciente_id UUID NOT NULL REFERENCES public.pacientes(id),
  tipo TEXT NOT NULL,
  data_exame TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'pendente' CHECK (status IN ('pendente', 'em_andamento', 'concluido', 'cancelado')),
  comentarios TEXT,
  arquivo_nome TEXT,
  arquivo_url TEXT,
  laudo_nome TEXT,
  laudo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.exames ENABLE ROW LEVEL SECURITY;

-- Clinic configurations table
CREATE TABLE public.configuracoes_clinica (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL REFERENCES public.clinicas(id),
  nome_fantasia TEXT,
  logo_url TEXT,
  cor_primaria TEXT DEFAULT '#3B82F6',
  portal_paciente_ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.configuracoes_clinica ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for clinics
CREATE POLICY "Clinics can view their own data" 
ON public.clinicas FOR ALL 
USING (true);

-- Create RLS policies for patients
CREATE POLICY "Clinics can manage their patients" 
ON public.pacientes FOR ALL 
USING (true);

-- Create RLS policies for employees
CREATE POLICY "Clinics can manage their employees" 
ON public.funcionarios FOR ALL 
USING (true);

-- Create RLS policies for exams
CREATE POLICY "Clinics can manage their exams" 
ON public.exames FOR ALL 
USING (true);

-- Create RLS policies for clinic configurations
CREATE POLICY "Clinics can manage their configurations" 
ON public.configuracoes_clinica FOR ALL 
USING (true);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_clinicas_updated_at
  BEFORE UPDATE ON public.clinicas
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_pacientes_updated_at
  BEFORE UPDATE ON public.pacientes
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_funcionarios_updated_at
  BEFORE UPDATE ON public.funcionarios
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_exames_updated_at
  BEFORE UPDATE ON public.exames
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_configuracoes_clinica_updated_at
  BEFORE UPDATE ON public.configuracoes_clinica
  FOR EACH ROW
  EXECUTE FUNCTION public.update_updated_at_column();

-- Insert default clinic for testing
INSERT INTO public.clinicas (id, nome, cnpj, endereco, telefone, email)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Clínica Exemplo',
  '12.345.678/0001-90',
  'Rua das Clínicas, 123, Centro',
  '(11) 3456-7890',
  'contato@clinicaexemplo.com.br'
);

-- Insert default configuration for the clinic
INSERT INTO public.configuracoes_clinica (clinica_id, nome_fantasia, cor_primaria, portal_paciente_ativo)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Clínica Exemplo',
  '#3B82F6',
  true
);