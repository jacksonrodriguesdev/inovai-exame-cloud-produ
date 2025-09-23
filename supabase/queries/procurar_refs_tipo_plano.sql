-- Views com 'tipo_plano'
SELECT schemaname, viewname, definition
FROM pg_views
WHERE schemaname = 'public'
  AND definition ILIKE '%tipo_plano%'
ORDER BY 1,2;

-- Funções com 'tipo_plano' (pode não retornar tudo dependendo das permissões)
SELECT routine_schema, routine_name, routine_definition
FROM information_schema.routines
WHERE specific_schema = 'public'
  AND routine_definition ILIKE '%tipo_plano%'
ORDER BY 1,2;