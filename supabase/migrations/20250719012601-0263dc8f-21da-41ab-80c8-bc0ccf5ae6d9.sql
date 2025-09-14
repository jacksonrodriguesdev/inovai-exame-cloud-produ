-- Fix clinicas table structure and add initial data
-- First, drop the malformed clinicas table
DROP TABLE IF EXISTS public.clinicas CASCADE;

-- Recreate clinicas table with correct structure
CREATE TABLE public.clinicas (
    id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL,
    telefone TEXT,
    endereco TEXT,
    subdominio TEXT,
    foto_perfil_url TEXT,
    user_id UUID,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS on clinicas table
ALTER TABLE public.clinicas ENABLE ROW LEVEL SECURITY;

-- Insert the fixed clinic record
INSERT INTO public.clinicas (
    id,
    nome,
    email,
    telefone,
    endereco,
    created_at,
    updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Clínica Jackson',
    'moduloexames@inovai.com',
    '(11) 99999-9999',
    'Rua da Clínica, 123 - São Paulo, SP',
    now(),
    now()
);

-- Insert login configurations with the requested credentials
INSERT INTO public.configuracoes_clinica (
    clinica_id,
    email_login_clinica,
    senha_acesso_clinica,
    codigo_acesso_clinica,
    codigo_acesso_funcionario,
    created_at,
    updated_at
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'moduloexames@inovai.com',
    'clinica@123',
    'clinica2024',
    'func2024',
    now(),
    now()
);

-- Add trigger for updated_at on clinicas table
CREATE TRIGGER update_clinicas_updated_at
    BEFORE UPDATE ON public.clinicas
    FOR EACH ROW
    EXECUTE FUNCTION public.update_updated_at_column();

-- Insert some basic test data for system functionality
-- Add a test doctor
INSERT INTO public.medicos (
    clinica_id,
    nome_completo,
    cpf,
    especialidade,
    crm,
    categoria_trabalho,
    senha_acesso,
    ativo
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Dr. João Silva',
    '123.456.789-00',
    'Cardiologia',
    'CRM12345',
    ARRAY['Consulta', 'Exame'],
    'medico123',
    true
);

-- Add a test employee
INSERT INTO public.funcionarios (
    clinica_id,
    nome_completo,
    cpf,
    funcao,
    email,
    ativo
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Maria Santos',
    '987.654.321-00',
    'Recepcionista',
    'maria@clinica.com',
    true
);

-- Add basic exam categories
INSERT INTO public.categorias_exames (
    clinica_id,
    nome,
    valor,
    ativo
) VALUES 
    ('00000000-0000-0000-0000-000000000001', 'Exames de Sangue', 80.00, true),
    ('00000000-0000-0000-0000-000000000001', 'Radiologia', 150.00, true),
    ('00000000-0000-0000-0000-000000000001', 'Ultrassom', 120.00, true),
    ('00000000-0000-0000-0000-000000000001', 'Cardiologia', 200.00, true);

-- Add basic insurance plans
INSERT INTO public.convenios (
    clinica_id,
    nome,
    percentual_desconto,
    cor,
    ativo
) VALUES 
    ('00000000-0000-0000-0000-000000000001', 'Particular', 0, '#4A90E2', true),
    ('00000000-0000-0000-0000-000000000001', 'Unimed', 15, '#00B894', true),
    ('00000000-0000-0000-0000-000000000001', 'Bradesco Saúde', 20, '#E17055', true),
    ('00000000-0000-0000-0000-000000000001', 'SulAmérica', 10, '#FDCB6E', true);

-- Add automation settings
INSERT INTO public.configuracoes_automacao (
    clinica_id,
    auto_confirmacao_minutos,
    tolerancia_atraso_minutos,
    horario_inicio,
    horario_fim
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    15,
    15,
    '08:00:00',
    '18:00:00'
);

-- Add email configuration
INSERT INTO public.configuracoes_email (
    clinica_id,
    ativo,
    horas_antecedencia,
    horario_envio
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    true,
    24,
    '09:00:00'
);

-- Add basic subscription plan
INSERT INTO public.planos_assinatura (
    tipo_plano,
    valor_base,
    valor_final,
    periodo_meses,
    limite_medicos,
    limite_funcionarios,
    ativo
) VALUES (
    'Básico',
    99.90,
    99.90,
    1,
    5,
    10,
    true
);

-- Add clinic subscription
INSERT INTO public.assinaturas (
    clinica_id,
    tipo_plano,
    status,
    valor,
    proximo_pagamento,
    limite_medicos,
    limite_funcionarios
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    'Básico',
    'ativo',
    99.90,
    current_date + interval '30 days',
    5,
    10
);