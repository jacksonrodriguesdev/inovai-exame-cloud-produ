
-- Adicionar campos faltantes nas tabelas existentes

-- Adicionar telefone na tabela pacientes
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS telefone text;

-- Adicionar campos na tabela agendamentos para controle de pagamento
ALTER TABLE agendamentos ADD COLUMN IF NOT EXISTS valor_pago numeric DEFAULT 0;
ALTER TABLE agendamentos ADD COLUMN IF NOT EXISTS metodo_pagamento text;
ALTER TABLE agendamentos ADD COLUMN IF NOT EXISTS horario text;

-- Adicionar status na tabela exames
ALTER TABLE exames ADD COLUMN IF NOT EXISTS status text DEFAULT 'disponivel';

-- Adicionar cor na tabela categorias_exames
ALTER TABLE categorias_exames ADD COLUMN IF NOT EXISTS cor text DEFAULT '#3B82F6';

-- Criar relacionamento direto entre agendamentos e convenios
ALTER TABLE agendamentos ADD COLUMN IF NOT EXISTS convenio_id uuid;
ALTER TABLE agendamentos ADD CONSTRAINT fk_agendamentos_convenio 
  FOREIGN KEY (convenio_id) REFERENCES convenios(id);

-- Criar relacionamento direto entre exames e convenios
ALTER TABLE exames ADD COLUMN IF NOT EXISTS convenio_id uuid;
ALTER TABLE exames ADD CONSTRAINT fk_exames_convenio 
  FOREIGN KEY (convenio_id) REFERENCES convenios(id);

-- Adicionar campos de controle de sessão para clínicas
CREATE TABLE IF NOT EXISTS clinicas_sessoes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  login_at timestamp with time zone NOT NULL DEFAULT now(),
  logout_at timestamp with time zone,
  ativa boolean NOT NULL DEFAULT true,
  ip_address text,
  user_agent text,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Adicionar logs de acesso para clínicas
CREATE TABLE IF NOT EXISTS clinicas_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  clinica_id uuid NOT NULL REFERENCES clinicas(id) ON DELETE CASCADE,
  acao text NOT NULL,
  descricao text,
  ip_address text,
  user_agent text,
  detalhes jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Habilitar RLS nas novas tabelas
ALTER TABLE clinicas_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE clinicas_logs ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para as novas tabelas
CREATE POLICY "Clinic isolation" ON clinicas_sessoes
  FOR ALL USING (clinica_id = ((current_setting('request.jwt.claims', true))::jsonb ->> 'clinica_id')::uuid);

CREATE POLICY "Clinic isolation" ON clinicas_logs
  FOR ALL USING (clinica_id = ((current_setting('request.jwt.claims', true))::jsonb ->> 'clinica_id')::uuid);
