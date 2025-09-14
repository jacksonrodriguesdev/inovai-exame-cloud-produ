
-- Criar bucket para fotos de perfil das clínicas
INSERT INTO storage.buckets (id, name, public) 
VALUES ('clinicas', 'clinicas', true);

-- Criar políticas para o bucket clinicas
CREATE POLICY "Permitir visualização pública de fotos das clínicas" ON storage.objects
  FOR SELECT USING (bucket_id = 'clinicas');

CREATE POLICY "Permitir upload de fotos pelas clínicas" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'clinicas');

CREATE POLICY "Permitir atualização de fotos pelas clínicas" ON storage.objects
  FOR UPDATE USING (bucket_id = 'clinicas');

CREATE POLICY "Permitir deleção de fotos pelas clínicas" ON storage.objects
  FOR DELETE USING (bucket_id = 'clinicas');

-- Adicionar coluna codigo_acesso_admin na tabela configuracoes_clinica se não existir
ALTER TABLE public.configuracoes_clinica 
ADD COLUMN IF NOT EXISTS codigo_acesso_admin text;

-- Garantir que existe um registro de configuração para a clínica
INSERT INTO public.configuracoes_clinica (
  clinica_id, 
  codigo_acesso_admin,
  codigo_acesso_clinica, 
  codigo_acesso_funcionario, 
  senha_acesso_clinica, 
  email_login_clinica
) 
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin2024',
  'clinica2024',
  'funcionario2024',
  'inovaiadmin@321',
  'adminclinica@inovai.com'
)
ON CONFLICT (clinica_id) DO UPDATE SET
  codigo_acesso_admin = COALESCE(configuracoes_clinica.codigo_acesso_admin, 'admin2024'),
  codigo_acesso_clinica = COALESCE(configuracoes_clinica.codigo_acesso_clinica, 'clinica2024'),
  codigo_acesso_funcionario = COALESCE(configuracoes_clinica.codigo_acesso_funcionario, 'funcionario2024'),
  senha_acesso_clinica = COALESCE(configuracoes_clinica.senha_acesso_clinica, 'inovaiadmin@321'),
  email_login_clinica = COALESCE(configuracoes_clinica.email_login_clinica, 'adminclinica@inovai.com');
