-- Create subscription plans catalog
CREATE TABLE public.planos_assinatura (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  periodo_meses INTEGER NOT NULL,
  valor_base NUMERIC NOT NULL,
  valor_final NUMERIC,
  tipo_plano TEXT,
  limite_funcionarios INTEGER,
  limite_medicos INTEGER,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create medical insurance plans
CREATE TABLE public.convenios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  nome TEXT NOT NULL,
  cor TEXT,
  percentual_desconto NUMERIC,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create clinic subscriptions
CREATE TABLE public.assinaturas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  stripe_subscription_id TEXT,
  status TEXT,
  valor NUMERIC,
  proximo_pagamento DATE,
  tipo_plano TEXT,
  limite_funcionarios INTEGER,
  limite_medicos INTEGER,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create medical professionals
CREATE TABLE public.medicos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  nome_completo TEXT NOT NULL,
  crm TEXT UNIQUE,
  cpf TEXT NOT NULL,
  especialidade TEXT,
  categoria_trabalho TEXT[],
  ativo BOOLEAN DEFAULT true,
  senha_acesso TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create administrative staff
CREATE TABLE public.funcionarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  nome_completo TEXT NOT NULL,
  cpf TEXT NOT NULL UNIQUE,
  funcao TEXT NOT NULL,
  email TEXT,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create patients
CREATE TABLE public.pacientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  nome TEXT NOT NULL,
  cpf TEXT NOT NULL,
  email TEXT,
  data_nascimento DATE,
  convenio_id UUID REFERENCES public.convenios(id),
  numero_convenio TEXT,
  senha_acesso TEXT NOT NULL,
  created_by UUID,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  UNIQUE(clinica_id, cpf)
);

-- Create exam categories and pricing
CREATE TABLE public.categorias_exames (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  nome TEXT NOT NULL,
  categoria_pai_id UUID REFERENCES public.categorias_exames(id),
  valor NUMERIC,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create exam pricing sync table
CREATE TABLE public.exames_valores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  tipo_exame TEXT NOT NULL,
  valor NUMERIC NOT NULL,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create main appointments table
CREATE TABLE public.agendamentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  paciente_id UUID NOT NULL REFERENCES public.pacientes(id),
  medico_id UUID REFERENCES public.medicos(id),
  tipo_exame TEXT NOT NULL,
  data_agendamento TIMESTAMP WITH TIME ZONE NOT NULL,
  status TEXT DEFAULT 'agendado',
  valor_exame NUMERIC,
  status_pagamento TEXT DEFAULT 'pendente',
  check_in_time TIMESTAMP WITH TIME ZONE,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointment status history
CREATE TABLE public.agendamentos_historico (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agendamento_id UUID NOT NULL REFERENCES public.agendamentos(id),
  status_anterior TEXT,
  status_novo TEXT NOT NULL,
  motivo TEXT,
  usuario_id UUID,
  detalhes JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create exam results and files
CREATE TABLE public.exames (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  paciente_id UUID NOT NULL REFERENCES public.pacientes(id),
  medico_id UUID REFERENCES public.medicos(id),
  tipo TEXT NOT NULL,
  data_exame DATE NOT NULL,
  arquivo_url TEXT,
  imagens_urls TEXT[],
  laudo_url TEXT,
  observacoes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create digital prescriptions
CREATE TABLE public.receitas_medicas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  medico_id UUID NOT NULL REFERENCES public.medicos(id),
  paciente_id UUID NOT NULL REFERENCES public.pacientes(id),
  clinica_id UUID NOT NULL,
  medicamentos TEXT NOT NULL,
  tipo_receita TEXT,
  data_emissao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create medical notes and evolution
CREATE TABLE public.anotacoes_medicas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  paciente_id UUID NOT NULL REFERENCES public.pacientes(id),
  medico_id UUID NOT NULL REFERENCES public.medicos(id),
  clinica_id UUID NOT NULL,
  agendamento_id UUID REFERENCES public.agendamentos(id),
  titulo TEXT NOT NULL,
  conteudo TEXT NOT NULL,
  data_anotacao TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create appointment rescheduling history
CREATE TABLE public.reagendamentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agendamento_original_id UUID NOT NULL REFERENCES public.agendamentos(id),
  agendamento_novo_id UUID NOT NULL REFERENCES public.agendamentos(id),
  clinica_id UUID NOT NULL,
  usuario_id UUID,
  data_reagendamento TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  motivo TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email reminder logs
CREATE TABLE public.email_lembretes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  agendamento_id UUID REFERENCES public.agendamentos(id),
  clinica_id UUID NOT NULL,
  email_paciente TEXT NOT NULL,
  status_envio TEXT DEFAULT 'pendente',
  data_envio TIMESTAMP WITH TIME ZONE,
  tentativas INTEGER DEFAULT 0,
  erro_detalhes TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create email settings per clinic
CREATE TABLE public.configuracoes_email (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL UNIQUE,
  ativo BOOLEAN DEFAULT true,
  horas_antecedencia INTEGER DEFAULT 24,
  horario_envio TIME DEFAULT '09:00:00',
  template_personalizado TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create automation settings
CREATE TABLE public.configuracoes_automacao (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  auto_confirmacao_minutos INTEGER DEFAULT 15,
  tolerancia_atraso_minutos INTEGER DEFAULT 15,
  horario_inicio TIME DEFAULT '08:00:00',
  horario_fim TIME DEFAULT '18:00:00',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create clinic global settings
CREATE TABLE public.configuracoes_clinica (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL UNIQUE,
  email_login_clinica TEXT,
  senha_acesso_clinica TEXT,
  codigo_acesso_clinica TEXT,
  codigo_acesso_funcionario TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create doctor login credentials
CREATE TABLE public.medicos_login (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  medico_id UUID NOT NULL UNIQUE REFERENCES public.medicos(id),
  cpf TEXT UNIQUE,
  senha TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create staff login credentials
CREATE TABLE public.funcionarios_login (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funcionario_id UUID NOT NULL UNIQUE REFERENCES public.funcionarios(id),
  cpf TEXT UNIQUE,
  senha TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create doctor session control
CREATE TABLE public.medicos_sessoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  medico_id UUID NOT NULL REFERENCES public.medicos(id),
  clinica_id UUID NOT NULL,
  login_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  logout_at TIMESTAMP WITH TIME ZONE,
  ativa BOOLEAN NOT NULL DEFAULT true
);

-- Create staff session control
CREATE TABLE public.funcionarios_sessoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funcionario_id UUID NOT NULL REFERENCES public.funcionarios(id),
  clinica_id UUID NOT NULL,
  login_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  logout_at TIMESTAMP WITH TIME ZONE,
  ativa BOOLEAN NOT NULL DEFAULT true
);

-- Create doctor audit logs
CREATE TABLE public.medicos_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  medico_id UUID NOT NULL REFERENCES public.medicos(id),
  clinica_id UUID NOT NULL,
  acao TEXT NOT NULL,
  tabela_afetada TEXT,
  detalhes JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create staff audit logs
CREATE TABLE public.funcionarios_logs (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  funcionario_id UUID NOT NULL REFERENCES public.funcionarios(id),
  clinica_id UUID NOT NULL,
  acao TEXT NOT NULL,
  tabela_afetada TEXT,
  detalhes JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create general access logs
CREATE TABLE public.logs_acesso (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  usuario_id UUID,
  acao TEXT NOT NULL,
  tabela_afetada TEXT,
  detalhes JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create alternative auth system users
CREATE TABLE public.usuarios (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  funcionario_id UUID REFERENCES public.funcionarios(id),
  cpf TEXT UNIQUE,
  senha_hash TEXT NOT NULL,
  role TEXT NOT NULL,
  ativo BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Create user preferences
CREATE TABLE public.user_preferences (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  clinica_id UUID NOT NULL,
  user_type TEXT,
  preference_key TEXT NOT NULL,
  preference_value JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE public.clinicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.convenios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assinaturas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funcionarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pacientes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.categorias_exames ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exames ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.receitas_medicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.anotacoes_medicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reagendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_lembretes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracoes_email ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos_login ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs_acesso ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;

-- Create basic RLS policies for multi-tenant isolation
CREATE POLICY "Clinic isolation" ON public.convenios USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.assinaturas USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.medicos USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.funcionarios USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.pacientes USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.categorias_exames USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.agendamentos USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.exames USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.receitas_medicas USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.anotacoes_medicas USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.reagendamentos USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.email_lembretes USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);
CREATE POLICY "Clinic isolation" ON public.configuracoes_email USING (clinica_id = (current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid);

-- Create indexes for performance
CREATE INDEX idx_medicos_clinica_id ON public.medicos(clinica_id);
CREATE INDEX idx_pacientes_clinica_id ON public.pacientes(clinica_id);
CREATE INDEX idx_agendamentos_clinica_id ON public.agendamentos(clinica_id);
CREATE INDEX idx_agendamentos_data ON public.agendamentos(data_agendamento);
CREATE INDEX idx_agendamentos_status ON public.agendamentos(status);
CREATE INDEX idx_pacientes_cpf ON public.pacientes(cpf);
CREATE INDEX idx_medicos_cpf ON public.medicos(cpf);
CREATE INDEX idx_funcionarios_cpf ON public.funcionarios(cpf);

-- Create GIN index for medical categories array
CREATE INDEX idx_medicos_categoria_trabalho ON public.medicos USING GIN(categoria_trabalho);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for automatic timestamp updates
CREATE TRIGGER update_clinicas_updated_at BEFORE UPDATE ON public.clinicas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_convenios_updated_at BEFORE UPDATE ON public.convenios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_assinaturas_updated_at BEFORE UPDATE ON public.assinaturas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medicos_updated_at BEFORE UPDATE ON public.medicos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_funcionarios_updated_at BEFORE UPDATE ON public.funcionarios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_pacientes_updated_at BEFORE UPDATE ON public.pacientes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_categorias_exames_updated_at BEFORE UPDATE ON public.categorias_exames FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_exames_valores_updated_at BEFORE UPDATE ON public.exames_valores FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_agendamentos_updated_at BEFORE UPDATE ON public.agendamentos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_exames_updated_at BEFORE UPDATE ON public.exames FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_receitas_medicas_updated_at BEFORE UPDATE ON public.receitas_medicas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_anotacoes_medicas_updated_at BEFORE UPDATE ON public.anotacoes_medicas FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_email_lembretes_updated_at BEFORE UPDATE ON public.email_lembretes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_configuracoes_email_updated_at BEFORE UPDATE ON public.configuracoes_email FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_configuracoes_automacao_updated_at BEFORE UPDATE ON public.configuracoes_automacao FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_configuracoes_clinica_updated_at BEFORE UPDATE ON public.configuracoes_clinica FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_medicos_login_updated_at BEFORE UPDATE ON public.medicos_login FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_funcionarios_login_updated_at BEFORE UPDATE ON public.funcionarios_login FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_usuarios_updated_at BEFORE UPDATE ON public.usuarios FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TRIGGER update_user_preferences_updated_at BEFORE UPDATE ON public.user_preferences FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();