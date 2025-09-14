-- Corrigir problema RLS na tabela medicos - habilitar Row Level Security
ALTER TABLE public.medicos ENABLE ROW LEVEL SECURITY;

-- Verificar se a política já existe e remover se necessário
DROP POLICY IF EXISTS "Clinic isolation" ON public.medicos;

-- Criar nova política RLS correta para médicos
CREATE POLICY "Clinic isolation for medicos" 
ON public.medicos
FOR ALL
USING (clinica_id = '00000000-0000-0000-0000-000000000001');

-- Adicionar colunas faltantes na tabela funcionarios
ALTER TABLE public.funcionarios 
ADD COLUMN IF NOT EXISTS rg TEXT,
ADD COLUMN IF NOT EXISTS endereco TEXT,
ADD COLUMN IF NOT EXISTS cep TEXT;

-- Adicionar colunas faltantes na tabela convenios se não existirem
ALTER TABLE public.convenios 
ADD COLUMN IF NOT EXISTS descricao TEXT;

-- Verificar e corrigir estrutura da tabela exames
DO $$
BEGIN
    -- Adicionar coluna observacoes se não existir
    IF NOT EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'exames' 
        AND column_name = 'observacoes'
        AND table_schema = 'public'
    ) THEN
        ALTER TABLE public.exames ADD COLUMN observacoes TEXT;
    END IF;
    
    -- Renomear coluna se necessário
    IF EXISTS (
        SELECT 1 FROM information_schema.columns 
        WHERE table_name = 'exames' 
        AND column_name = 'comentarios'
        AND table_schema = 'public'
    ) THEN
        -- Se a coluna comentarios existe, renomear para observacoes
        IF NOT EXISTS (
            SELECT 1 FROM information_schema.columns 
            WHERE table_name = 'exames' 
            AND column_name = 'observacoes'
            AND table_schema = 'public'
        ) THEN
            ALTER TABLE public.exames RENAME COLUMN comentarios TO observacoes;
        END IF;
    END IF;
END $$;