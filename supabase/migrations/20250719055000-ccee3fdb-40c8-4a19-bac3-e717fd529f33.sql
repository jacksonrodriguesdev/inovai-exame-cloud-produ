-- Criar buckets para armazenamento de arquivos de exames
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types) 
VALUES 
  ('exam-images', 'exam-images', true, 52428800, ARRAY['image/jpeg', 'image/png', 'image/gif', 'image/tiff', 'image/webp']),
  ('exam-reports', 'exam-reports', true, 104857600, ARRAY['application/pdf', 'image/jpeg', 'image/png', 'image/tiff']);

-- Políticas para imagens de exames (bucket público)
CREATE POLICY "Allow public read for exam images" ON storage.objects 
FOR SELECT USING (bucket_id = 'exam-images');

CREATE POLICY "Allow authenticated upload for exam images" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'exam-images');

CREATE POLICY "Allow authenticated update for exam images" ON storage.objects 
FOR UPDATE USING (bucket_id = 'exam-images');

CREATE POLICY "Allow authenticated delete for exam images" ON storage.objects 
FOR DELETE USING (bucket_id = 'exam-images');

-- Políticas para laudos/relatórios (bucket público)
CREATE POLICY "Allow public read for exam reports" ON storage.objects 
FOR SELECT USING (bucket_id = 'exam-reports');

CREATE POLICY "Allow authenticated upload for exam reports" ON storage.objects 
FOR INSERT WITH CHECK (bucket_id = 'exam-reports');

CREATE POLICY "Allow authenticated update for exam reports" ON storage.objects 
FOR UPDATE USING (bucket_id = 'exam-reports');

CREATE POLICY "Allow authenticated delete for exam reports" ON storage.objects 
FOR DELETE USING (bucket_id = 'exam-reports');

-- Adicionar colunas para nomes dos arquivos na tabela exames
ALTER TABLE public.exames 
ADD COLUMN IF NOT EXISTS imagens_nomes text[],
ADD COLUMN IF NOT EXISTS laudo_nome text,
ADD COLUMN IF NOT EXISTS arquivo_nome text;