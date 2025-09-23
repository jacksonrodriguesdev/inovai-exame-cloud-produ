-- Habilitar extensão para UUID aleatório (gen_random_uuid)
create extension if not exists pgcrypto;

-- Tabela: planos_assinatura
create table if not exists public.planos_assinatura (
  id uuid primary key default gen_random_uuid(),
  nome text not null,
  slug text not null unique,
  descricao text,
  valor_base numeric(10,2) not null, -- valor mensal base do plano
  limite_funcionarios integer not null default 0,
  limite_exames_mensais integer not null default 0,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Função utilitária para updated_at
create or replace function public.set_updated_at_timestamp()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Trigger de updated_at para planos_assinatura
drop trigger if exists trg_planos_assinatura_updated_at on public.planos_assinatura;
create trigger trg_planos_assinatura_updated_at
before update on public.planos_assinatura
for each row
execute function public.set_updated_at_timestamp();

-- Seed dos planos (basico, profissional, premium)
insert into public.planos_assinatura (nome, slug, descricao, valor_base, limite_funcionarios, limite_exames_mensais, ativo)
values
  ('Básico', 'basico', 'Plano básico mensal', 300.00, 4, 100, true),
  ('Profissional', 'profissional', '490/mês com 4 funcionários e 200 exames', 490.00, 4, 200, true),
  ('Premium', 'premium', '690/mês com 10 funcionários e 500 exames', 690.00, 10, 500, true)
on conflict (slug) do update
  set nome = excluded.nome,
      descricao = excluded.descricao,
      valor_base = excluded.valor_base,
      limite_funcionarios = excluded.limite_funcionarios,
      limite_exames_mensais = excluded.limite_exames_mensais,
      ativo = excluded.ativo;

-- Tabela: planos_periodos (descontos por período)
create table if not exists public.planos_periodos (
  id uuid primary key default gen_random_uuid(),
  plano_id uuid not null references public.planos_assinatura(id) on delete cascade,
  periodo_meses integer not null check (periodo_meses in (1,3,6,12)),
  desconto_percentual numeric(5,2) not null default 0.00,
  unique (plano_id, periodo_meses)
);

-- Seed de descontos (1=0%, 3=5%, 6=10%, 12=15%)
with planos as (
  select id, slug from public.planos_assinatura
)
insert into public.planos_periodos (plano_id, periodo_meses, desconto_percentual)
select p.id, x.periodo_meses, x.desconto
from planos p
cross join (values (1, 0.00::numeric), (3, 5.00), (6, 10.00), (12, 15.00)) as x(periodo_meses, desconto)
on conflict (plano_id, periodo_meses) do update
  set desconto_percentual = excluded.desconto_percentual;

-- Tabela: assinaturas (assume que public.clinicas já existe)
create table if not exists public.assinaturas (
  id uuid primary key default gen_random_uuid(),
  clinica_id uuid not null references public.clinicas(id) on delete cascade,
  plano_id uuid not null references public.planos_assinatura(id) on delete restrict,

  status text not null default 'pendente'
    check (status in ('pendente', 'ativa', 'cancelada', 'expirada')),

  periodo_meses integer not null default 1
    check (periodo_meses in (1,3,6,12)),

  data_inicio date not null default current_date,
  proximo_pagamento date,
  dias_restantes integer,

  -- Preços
  valor_base numeric(10,2) not null, -- valor MENSAL do plano no momento da contratação
  percentual_desconto numeric(5,2) not null default 0.00,
  valor numeric(10,2) not null, -- valor total cobrado no período (com desconto)

  -- Limites
  limite_funcionarios integer not null default 0,
  limite_exames_mensais integer not null default 0,
  exames_uploads_consumidos integer not null default 0,

  -- Campos para conciliação com Mercado Pago (opcionais)
  mp_preference_id text,
  mp_payment_id text,
  mp_status text,
  mp_payload jsonb,

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_assinaturas_clinica on public.assinaturas(clinica_id);
create index if not exists idx_assinaturas_plano on public.assinaturas(plano_id);

-- Única assinatura pendente/ativa por clínica (evita duplicidade)
drop index if exists uniq_assinatura_ativa_por_clinica;
create unique index uniq_assinatura_ativa_por_clinica
on public.assinaturas (clinica_id)
where status in ('pendente', 'ativa');

-- Trigger de updated_at em assinaturas
drop trigger if exists trg_assinaturas_updated_at on public.assinaturas;
create trigger trg_assinaturas_updated_at
before update on public.assinaturas
for each row
execute function public.set_updated_at_timestamp();

-- Função: aplica regras de negócio (valor com desconto, datas e limites)
create or replace function public.assinaturas_apply_business_rules()
returns trigger
language plpgsql
as $$
declare
  v_lim_func int;
  v_lim_exam int;
  v_valor_base numeric(10,2);
  v_desconto numeric(5,2);
  v_periodo int;
begin
  if new.periodo_meses is null then
    new.periodo_meses := 1;
  end if;
  v_periodo := new.periodo_meses;

  -- Popular limites e valor_base a partir do plano no INSERT ou quando o plano mudar
  if tg_op = 'INSERT' or (old.plano_id is distinct from new.plano_id) then
    select limite_funcionarios, limite_exames_mensais, valor_base
      into v_lim_func, v_lim_exam, v_valor_base
    from public.planos_assinatura
    where id = new.plano_id;

    if v_lim_func is not null and (new.limite_funcionarios is null or new.limite_funcionarios = 0) then
      new.limite_funcionarios := v_lim_func;
    end if;

    if v_lim_exam is not null and (new.limite_exames_mensais is null or new.limite_exames_mensais = 0) then
      new.limite_exames_mensais := v_lim_exam;
    end if;

    if v_valor_base is not null then
      new.valor_base := v_valor_base;
    end if;
  end if;

  -- Obter desconto padrão do período (se não definido manualmente)
  if coalesce(new.percentual_desconto, 0) = 0 then
    select desconto_percentual into v_desconto
    from public.planos_periodos
    where plano_id = new.plano_id and periodo_meses = v_periodo;

    if v_desconto is not null then
      new.percentual_desconto := v_desconto;
    else
      new.percentual_desconto := 0.00;
    end if;
  end if;

  -- Calcular valor do período: valor_base (mensal) * meses * (1 - desconto%)
  new.valor := round( (coalesce(new.valor_base,0) * v_periodo) * (1 - coalesce(new.percentual_desconto,0)/100.0), 2);

  -- Datas
  if new.data_inicio is null then
    new.data_inicio := current_date;
  end if;

  new.proximo_pagamento := (new.data_inicio + (v_periodo || ' months')::interval)::date;
  new.dias_restantes := greatest(0, (new.proximo_pagamento - current_date));

  return new;
end;
$$;

-- Trigger: aplica regras de negócio antes de inserir/atualizar
drop trigger if exists trg_assinaturas_business_rules on public.assinaturas;
create trigger trg_assinaturas_business_rules
before insert or update of plano_id, periodo_meses, data_inicio, valor_base, percentual_desconto
on public.assinaturas
for each row
execute function public.assinaturas_apply_business_rules();

-- RLS/Políticas
alter table public.planos_assinatura enable row level security;
drop policy if exists "read plans (all)" on public.planos_assinatura;
create policy "read plans (all)" on public.planos_assinatura
for select using (true);

alter table public.planos_periodos enable row level security;
drop policy if exists "read plan periods (all)" on public.planos_periodos;
create policy "read plan periods (all)" on public.planos_periodos
for select using (true);

alter table public.assinaturas enable row level security;

drop policy if exists "assinaturas select (by clinic)" on public.assinaturas;
create policy "assinaturas select (by clinic)" on public.assinaturas
for select
using (
  clinica_id = ((current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid)
);

drop policy if exists "assinaturas insert (by clinic)" on public.assinaturas;
create policy "assinaturas insert (by clinic)" on public.assinaturas
for insert
with check (
  clinica_id = ((current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid)
);

drop policy if exists "assinaturas update (by clinic)" on public.assinaturas;
create policy "assinaturas update (by clinic)" on public.assinaturas
for update
using (
  clinica_id = ((current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid)
)
with check (
  clinica_id = ((current_setting('request.jwt.claims', true)::jsonb ->> 'clinica_id')::uuid)
);