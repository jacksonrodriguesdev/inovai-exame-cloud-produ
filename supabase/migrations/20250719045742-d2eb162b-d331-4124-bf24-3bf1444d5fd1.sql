-- Habilitar RLS em todas as tabelas que estão faltando
ALTER TABLE public.funcionarios_login ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funcionarios_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funcionarios_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos_login ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.medicos_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinicas_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.clinicas_sessoes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracoes_clinica ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracoes_automacao ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.configuracoes_email ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.email_lembretes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reagendamentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agendamentos_historico ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exames_valores ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.logs_acesso ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.planos_assinatura ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assinaturas ENABLE ROW LEVEL SECURITY;

-- Criar políticas básicas para tabelas que precisam de acesso geral
-- Planos assinatura - acesso público para leitura
CREATE POLICY "Allow read planos_assinatura" 
ON public.planos_assinatura 
FOR SELECT 
USING (true);

-- Assinaturas - isolamento por clínica
CREATE POLICY "Clinic isolation for assinaturas" 
ON public.assinaturas
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Configurações - isolamento por clínica
CREATE POLICY "Clinic isolation for configuracoes_clinica" 
ON public.configuracoes_clinica
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY "Clinic isolation for configuracoes_automacao" 
ON public.configuracoes_automacao
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY "Clinic isolation for configuracoes_email" 
ON public.configuracoes_email
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY "Clinic isolation for email_lembretes" 
ON public.email_lembretes
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY "Clinic isolation for reagendamentos" 
ON public.reagendamentos
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY "Clinic isolation for exames_valores" 
ON public.exames_valores
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

CREATE POLICY "Clinic isolation for user_preferences" 
ON public.user_preferences
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');