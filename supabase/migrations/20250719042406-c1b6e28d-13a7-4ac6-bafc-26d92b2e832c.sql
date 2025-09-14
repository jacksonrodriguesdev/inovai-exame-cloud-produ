-- Adicionar colunas faltantes na tabela pacientes
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS rg text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS genero text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS telefone_urgencia text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS numero text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS nome_mae text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS nome_pai text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS peso text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS foto_perfil_url text;
ALTER TABLE pacientes ADD COLUMN IF NOT EXISTS idade integer;

-- Verificar e corrigir outras tabelas que podem estar faltando colunas
-- Verificar se precisamos da coluna idade no momento da inserção
-- Melhorar a estrutura de dados dos pacientes para funcionar corretamente

COMMENT ON COLUMN pacientes.rg IS 'Documento RG do paciente';
COMMENT ON COLUMN pacientes.genero IS 'Gênero do paciente (masculino, feminino, outro)';
COMMENT ON COLUMN pacientes.telefone_urgencia IS 'Telefone de emergência';
COMMENT ON COLUMN pacientes.numero IS 'Número do endereço';
COMMENT ON COLUMN pacientes.nome_mae IS 'Nome da mãe do paciente';
COMMENT ON COLUMN pacientes.nome_pai IS 'Nome do pai do paciente';
COMMENT ON COLUMN pacientes.peso IS 'Peso do paciente';
COMMENT ON COLUMN pacientes.foto_perfil_url IS 'URL da foto de perfil do paciente';
COMMENT ON COLUMN pacientes.idade IS 'Idade calculada do paciente';