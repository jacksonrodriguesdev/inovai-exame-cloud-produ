-- Enforce de limites sem alterar a estrutura das tabelas existentes

--------------------------------------------------------------------------------
-- Funcionários: bloquear cadastro/reativação acima do limite
--------------------------------------------------------------------------------
create or replace function public.funcionarios_enforce_limit()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_limite int;
  v_qtd_ativos int;
begin
  -- Só valida quando NEW.ativo for true
  if coalesce(new.ativo, false) is false then
    return new;
  end if;

  -- Busca o limite da assinatura ativa da clínica
  select a.limite_funcionarios
    into v_limite
  from public.assinaturas a
  where a.clinica_id = new.clinica_id
    and a.status = 'ativa'
    and (a.proximo_pagamento is null or a.proximo_pagamento > current_date)
  order by a.created_at desc
  limit 1;

  if coalesce(v_limite, 0) = 0 then
    raise exception 'Sua assinatura não permite adicionar funcionários no momento.';
  end if;

  -- Conta quantos funcionários ativos (desconsiderando o próprio NEW)
  select count(*)
    into v_qtd_ativos
  from public.funcionarios f
  where f.clinica_id = new.clinica_id
    and f.ativo = true
    and (new.id is null or f.id <> new.id);

  if (coalesce(v_qtd_ativos, 0) + 1) > v_limite then
    raise exception 'Limite de % funcionários atingido.', v_limite;
  end if;

  return new;
end;
$$;

drop trigger if exists trg_funcionarios_enforce_limit_ins on public.funcionarios;
create trigger trg_funcionarios_enforce_limit_ins
before insert on public.funcionarios
for each row
execute function public.funcionarios_enforce_limit();

drop trigger if exists trg_funcionarios_enforce_limit_upd on public.funcionarios;
create trigger trg_funcionarios_enforce_limit_upd
before update of ativo, clinica_id on public.funcionarios
for each row
when (new.ativo is true)
execute function public.funcionarios_enforce_limit();

-- Índice opcional para performance na contagem
create index if not exists idx_funcionarios_clinica_ativo
on public.funcionarios (clinica_id, ativo);

--------------------------------------------------------------------------------
-- Exames: consumir cota de uploads de forma atômica e bloquear quando acabar
--------------------------------------------------------------------------------
create or replace function public.exames_reserve_upload_quota()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_assinatura public.assinaturas%rowtype;
begin
  -- Consome 1 da cota de forma atômica se houver assinatura ativa no ciclo e limite disponível
  update public.assinaturas a
     set exames_uploads_consumidos = a.exames_uploads_consumidos + 1
   where a.clinica_id = new.clinica_id
     and a.status = 'ativa'
     and (a.proximo_pagamento is null or a.proximo_pagamento > current_date)
     and a.exames_uploads_consumidos < a.limite_exames_mensais
  returning a.* into v_assinatura;

  if not found then
    raise exception 'Limite de uploads de exames atingido ou assinatura inativa.';
  end if;

  return new;
end;
$$;

drop trigger if exists trg_exames_reserve_quota on public.exames;
create trigger trg_exames_reserve_quota
before insert on public.exames
for each row
execute function public.exames_reserve_upload_quota();

--------------------------------------------------------------------------------
-- Assinaturas: resetar contador ao renovar (status ativa ou avanço de próximo pagamento)
--------------------------------------------------------------------------------
create or replace function public.assinaturas_reset_quota_on_renew()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'UPDATE' then
    if (new.status = 'ativa' and old.status is distinct from 'ativa')
       or (new.proximo_pagamento is not null and old.proximo_pagamento is not null and new.proximo_pagamento > old.proximo_pagamento) then
      new.exames_uploads_consumidos := 0;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_assinaturas_reset_quota on public.assinaturas;
create trigger trg_assinaturas_reset_quota
before update of status, proximo_pagamento on public.assinaturas
for each row
execute function public.assinaturas_reset_quota_on_renew();