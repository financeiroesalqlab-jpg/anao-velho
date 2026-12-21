-- =====================================================================
-- Anão Velho — banco de dados (Supabase / PostgreSQL)
-- Rode este arquivo inteiro no SQL Editor do projeto Supabase.
-- Pode rodar de novo sem perder dados (usa "if not exists" / "or replace").
--
-- Regras:
--   * A PRIMEIRA conta criada vira mestre (admin) automaticamente.
--   * Mestre: vê e edita tudo, cria campanhas, libera níveis.
--   * Jogador: edita só os próprios personagens; vê as campanhas em que entrou
--     (pelo código de convite) e os personagens dos colegas, só para leitura.
--   * Nível: o jogador nunca grava um nível acima de max_level; só o mestre muda max_level.
-- =====================================================================

-- ---------------------------------------------------------------- tabelas
create table if not exists public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  email      text,
  name       text not null default '',
  is_admin   boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.campaigns (
  id         text primary key,
  name       text not null default 'Nova campanha',
  code       text not null unique,
  data       jsonb not null default '{}'::jsonb,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.campaign_players (
  campaign_id text not null references public.campaigns (id) on delete cascade,
  user_id     uuid not null references auth.users (id) on delete cascade,
  joined_at   timestamptz not null default now(),
  primary key (campaign_id, user_id)
);

create table if not exists public.characters (
  id          text primary key,
  owner       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  campaign_id text references public.campaigns (id) on delete set null,
  data        jsonb not null,
  max_level   int not null default 1 check (max_level between 1 and 20),
  updated_at  timestamptz not null default now()
);
create index if not exists characters_owner_idx on public.characters (owner);
create index if not exists characters_campaign_idx on public.characters (campaign_id);

-- ---------------------------------------------------------------- funções de apoio
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

create or replace function public.in_campaign(cid text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.campaign_players where campaign_id = cid and user_id = auth.uid());
$$;

-- cria o perfil quando alguém se cadastra; a primeira conta vira mestre
create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, name, is_admin)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'name', split_part(new.email, '@', 1)),
          not exists (select 1 from public.profiles))
  on conflict (id) do nothing;
  return new;
end $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- jogador não pode se promover a mestre nem trocar o e-mail do perfil
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then
    new.is_admin := old.is_admin;
    new.email := old.email;
  end if;
  return new;
end $$;
drop trigger if exists protect_profile on public.profiles;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

-- regras do personagem para quem não é mestre
create or replace function public.protect_character() returns trigger
language plpgsql security definer set search_path = public as $$
declare lvl int;
begin
  new.updated_at := now();
  lvl := coalesce((new.data ->> 'level')::int, 1);
  if public.is_admin() then
    -- quando o mestre sobe o nível direto, o nível fica liberado para o jogador
    new.max_level := greatest(new.max_level, least(20, lvl));
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.owner := auth.uid();
    new.max_level := 1;
  else
    new.owner := old.owner;
    new.max_level := old.max_level;
  end if;
  -- só pode colocar o personagem numa campanha em que entrou
  if new.campaign_id is not null and (tg_op = 'INSERT' or new.campaign_id is distinct from old.campaign_id)
     and not public.in_campaign(new.campaign_id) then
    raise exception 'Você não participa desta campanha.';
  end if;
  if lvl > greatest(new.max_level, case when tg_op = 'UPDATE' then coalesce((old.data ->> 'level')::int, 1) else 1 end) then
    raise exception 'Nível % ainda não liberado pelo mestre (máximo %).', lvl, new.max_level;
  end if;
  return new;
end $$;
drop trigger if exists protect_character on public.characters;
create trigger protect_character before insert or update on public.characters
  for each row execute function public.protect_character();

create or replace function public.touch_campaign() returns trigger
language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
drop trigger if exists touch_campaign on public.campaigns;
create trigger touch_campaign before update on public.campaigns
  for each row execute function public.touch_campaign();

-- entrar numa campanha pelo código (e, opcionalmente, levar um personagem)
create or replace function public.join_campaign(p_code text, p_char text default null) returns text
language plpgsql security definer set search_path = public as $$
declare cid text;
begin
  if auth.uid() is null then raise exception 'Faça login primeiro.'; end if;
  select id into cid from public.campaigns where upper(code) = upper(trim(p_code));
  if cid is null then raise exception 'Código de campanha não encontrado.'; end if;
  insert into public.campaign_players (campaign_id, user_id) values (cid, auth.uid()) on conflict do nothing;
  if p_char is not null then
    update public.characters set campaign_id = cid where id = p_char and owner = auth.uid();
  end if;
  return cid;
end $$;

-- mestre libera níveis
create or replace function public.set_max_level(p_char text, p_level int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Só o mestre libera níveis.'; end if;
  update public.characters set max_level = greatest(1, least(20, p_level)) where id = p_char;
end $$;

-- ---------------------------------------------------------------- segurança por linha (RLS)
alter table public.profiles enable row level security;
alter table public.campaigns enable row level security;
alter table public.campaign_players enable row level security;
alter table public.characters enable row level security;

drop policy if exists profiles_select on public.profiles;
create policy profiles_select on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin()
         or exists (select 1 from public.campaign_players a join public.campaign_players b using (campaign_id)
                    where a.user_id = auth.uid() and b.user_id = profiles.id));
drop policy if exists profiles_update on public.profiles;
create policy profiles_update on public.profiles for update to authenticated
  using (id = auth.uid() or public.is_admin()) with check (id = auth.uid() or public.is_admin());

drop policy if exists campaigns_select on public.campaigns;
create policy campaigns_select on public.campaigns for select to authenticated
  using (public.is_admin() or public.in_campaign(id));
drop policy if exists campaigns_admin on public.campaigns;
create policy campaigns_admin on public.campaigns for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists players_select on public.campaign_players;
create policy players_select on public.campaign_players for select to authenticated
  using (user_id = auth.uid() or public.is_admin() or public.in_campaign(campaign_id));
drop policy if exists players_delete on public.campaign_players;
create policy players_delete on public.campaign_players for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists players_admin_insert on public.campaign_players;
create policy players_admin_insert on public.campaign_players for insert to authenticated
  with check (public.is_admin());

drop policy if exists chars_select on public.characters;
create policy chars_select on public.characters for select to authenticated
  using (owner = auth.uid() or public.is_admin()
         or (campaign_id is not null and public.in_campaign(campaign_id)));
drop policy if exists chars_insert on public.characters;
create policy chars_insert on public.characters for insert to authenticated
  with check (owner = auth.uid() or public.is_admin());
drop policy if exists chars_update on public.characters;
create policy chars_update on public.characters for update to authenticated
  using (owner = auth.uid() or public.is_admin());
drop policy if exists chars_delete on public.characters;
create policy chars_delete on public.characters for delete to authenticated
  using (owner = auth.uid() or public.is_admin());

grant select, insert, update, delete on public.profiles, public.campaigns, public.campaign_players, public.characters to authenticated;
grant execute on function public.join_campaign(text, text) to authenticated;
grant execute on function public.set_max_level(text, int) to authenticated;

-- ---------------------------------------------------------------- tempo real (mudanças aparecem na hora)
do $$ begin
  begin alter publication supabase_realtime add table public.characters; exception when others then null; end;
  begin alter publication supabase_realtime add table public.campaigns; exception when others then null; end;
end $$;

-- =====================================================================
-- v2.6 — documentos (imagens/PDF) e edição pelo SQL Editor
-- =====================================================================

-- O SQL Editor do painel (sem login de jogador) pode inserir/editar fichas direto,
-- por exemplo para o Claude criar NPCs a pedido do mestre. Pedidos do site sempre têm
-- papel 'anon' ou 'authenticated' e continuam passando pelas regras abaixo.
create or replace function public.protect_character() returns trigger
language plpgsql security definer set search_path = public as $$
declare lvl int;
begin
  new.updated_at := now();
  if auth.uid() is null and coalesce(auth.role(), '') not in ('anon', 'authenticated') then
    return new;
  end if;
  -- v2.14.1: trava contra ficha em branco gravada por cima (abas antigas do site):
  -- ficha grande que encolheria para menos de 25% do tamanho é recusada, para qualquer usuário
  if tg_op = 'UPDATE' and old.data is not null and new.data is distinct from old.data
     and length(old.data::text) > 8000
     and length(coalesce(new.data::text, '')) < length(old.data::text) * 0.25 then
    raise exception 'Gravação recusada: esta aba tentou apagar a ficha "%". Recarregue a página (F5).', coalesce(old.data ->> 'name', old.id);
  end if;
  lvl := coalesce((new.data ->> 'level')::int, 1);
  if public.is_admin() then
    new.max_level := greatest(new.max_level, least(20, lvl));
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.owner := auth.uid();
    new.max_level := 1;
  else
    new.owner := old.owner;
    new.max_level := old.max_level;
  end if;
  if new.campaign_id is not null and (tg_op = 'INSERT' or new.campaign_id is distinct from old.campaign_id)
     and not public.in_campaign(new.campaign_id) then
    raise exception 'Você não participa desta campanha.';
  end if;
  if lvl > greatest(new.max_level, case when tg_op = 'UPDATE' then coalesce((old.data ->> 'level')::int, 1) else 1 end) then
    raise exception 'Nível % ainda não liberado pelo mestre (máximo %).', lvl, new.max_level;
  end if;
  return new;
end $$;

-- documentos enviados pelo mestre; visibility: none (oculto), all (todos da campanha), some (só os de "allowed")
create table if not exists public.documents (
  id          uuid primary key default gen_random_uuid(),
  campaign_id text not null references public.campaigns (id) on delete cascade,
  name        text not null,
  path        text not null unique,
  mime        text not null default '',
  size        bigint not null default 0,
  visibility  text not null default 'none' check (visibility in ('none', 'all', 'some')),
  allowed     uuid[] not null default '{}',
  part_id     text,
  created_at  timestamptz not null default now()
);
create index if not exists documents_campaign_idx on public.documents (campaign_id);
alter table public.documents enable row level security;

create or replace function public.can_see_doc(cid text, vis text, allowed uuid[]) returns boolean
language sql stable security definer set search_path = public as $$
  select public.is_admin() or (public.in_campaign(cid) and (vis = 'all' or (vis = 'some' and auth.uid() = any (allowed))));
$$;

drop policy if exists docs_select on public.documents;
create policy docs_select on public.documents for select to authenticated
  using (public.can_see_doc(campaign_id, visibility, allowed));
drop policy if exists docs_admin on public.documents;
create policy docs_admin on public.documents for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.documents to authenticated;
grant execute on function public.can_see_doc(text, text, uuid[]) to authenticated;
-- função claude-upload (envio sem navegador) usa o service_role: precisa ler campanhas e gravar documentos
grant select on public.campaigns to service_role;
grant select, insert, delete on public.documents to service_role;

-- arquivos: bucket privado "docs" (até 50 MB por arquivo; imagens e PDF)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('docs', 'docs', false, 52428800, array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/pdf'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists docs_obj_select on storage.objects;
create policy docs_obj_select on storage.objects for select to authenticated
  using (bucket_id = 'docs' and (public.is_admin() or exists (
    select 1 from public.documents d where d.path = storage.objects.name and public.can_see_doc(d.campaign_id, d.visibility, d.allowed))));
drop policy if exists docs_obj_insert on storage.objects;
create policy docs_obj_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'docs' and public.is_admin());
drop policy if exists docs_obj_update on storage.objects;
create policy docs_obj_update on storage.objects for update to authenticated
  using (bucket_id = 'docs' and public.is_admin()) with check (bucket_id = 'docs' and public.is_admin());
drop policy if exists docs_obj_delete on storage.objects;
create policy docs_obj_delete on storage.objects for delete to authenticated
  using (bucket_id = 'docs' and public.is_admin());

do $$ begin
  begin alter publication supabase_realtime add table public.documents; exception when others then null; end;
end $$;

-- =====================================================================
-- v2.7 — rolagens da campanha e dados só do mestre
-- =====================================================================

-- O que é só do mestre (anotações, notas dos capítulos, diário oculto, mapas e locais ocultos,
-- CD dos pedidos de teste) fica aqui, fora da tabela campaigns que os jogadores leem.
create table if not exists public.campaign_secrets (
  campaign_id text primary key references public.campaigns (id) on delete cascade,
  data        jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);
alter table public.campaign_secrets enable row level security;
drop policy if exists secrets_admin on public.campaign_secrets;
create policy secrets_admin on public.campaign_secrets for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
grant select, insert, update, delete on public.campaign_secrets to authenticated;

-- rolagens feitas no site, por campanha; "secret" = só o mestre (e quem rolou) vê
create table if not exists public.rolls (
  id          uuid primary key default gen_random_uuid(),
  campaign_id text not null references public.campaigns (id) on delete cascade,
  user_id     uuid not null default auth.uid(),
  char_id     text,
  who         text not null default '',
  label       text not null default '',
  expr        text not null default '',
  total       int  not null default 0,
  nat         int,
  detail      text not null default '',
  secret      boolean not null default false,
  req         text,
  created_at  timestamptz not null default now()
);
create index if not exists rolls_campaign_idx on public.rolls (campaign_id, created_at desc);
alter table public.rolls enable row level security;
drop policy if exists rolls_select on public.rolls;
create policy rolls_select on public.rolls for select to authenticated
  using (public.is_admin() or user_id = auth.uid() or (public.in_campaign(campaign_id) and not secret));
drop policy if exists rolls_insert on public.rolls;
create policy rolls_insert on public.rolls for insert to authenticated
  with check (user_id = auth.uid() and (public.is_admin() or public.in_campaign(campaign_id)));
drop policy if exists rolls_delete on public.rolls;
create policy rolls_delete on public.rolls for delete to authenticated
  using (public.is_admin());
grant select, insert, delete on public.rolls to authenticated;

-- guarda só as 300 rolagens mais recentes de cada campanha
create or replace function public.trim_rolls() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  delete from public.rolls where id in (
    select id from public.rolls where campaign_id = new.campaign_id order by created_at desc offset 300);
  return null;
end $$;
drop trigger if exists rolls_trim on public.rolls;
create trigger rolls_trim after insert on public.rolls for each row execute function public.trim_rolls();

do $$ begin
  begin alter publication supabase_realtime add table public.rolls; exception when others then null; end;
end $$;

-- ============================================================
-- Histórico de fichas (aplicado em 20/12/2026, migração character_history)
-- Cópia automática da ficha ANTES de: exclusão; gravação que encolhe a ficha para menos de 60%;
-- e no máximo uma cópia periódica a cada 10 minutos. Até 50 cópias por ficha, por 90 dias.
-- Só o mestre lê (RLS). Para restaurar: update characters set data = (select data from character_history where hid = N) where id = '...';
-- ============================================================
create table if not exists public.character_history (
  hid bigint generated always as identity primary key,
  char_id text not null, owner uuid, campaign_id text, data jsonb not null, max_level int,
  reason text not null, saved_at timestamptz not null default now(), by_user uuid default auth.uid()
);
create index if not exists character_history_char_idx on public.character_history (char_id, saved_at desc);
alter table public.character_history enable row level security;
create policy history_admin_read on public.character_history for select to authenticated using (public.is_admin());
-- função public.character_backup() e gatilho character_backup (after update or delete on characters): ver migração no Supabase
