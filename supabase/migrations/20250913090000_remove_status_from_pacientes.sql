-- Remover coluna 'status' da tabela 'pacientes' (se existir)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name = 'pacientes'
      AND column_name = 'status'
  ) THEN
    ALTER TABLE public.pacientes
      DROP COLUMN IF EXISTS status;
  END IF;
END $$;