-- Un identifiant aléatoire temporaire par navigateur, sans adresse IP ni page consultée.
create table if not exists public.presences_site (
  session_id uuid primary key,
  derniere_visite timestamptz not null default now()
);
alter table public.presences_site enable row level security;
revoke all on public.presences_site from public, anon, authenticated;
grant select, insert, update, delete on public.presences_site to service_role;
create index if not exists presences_site_visite on public.presences_site (derniere_visite);

create or replace function public.compter_presences(p_session uuid)
returns bigint language plpgsql security invoker set search_path = '' as $$
declare total bigint;
begin
  delete from public.presences_site where derniere_visite < now() - interval '60 seconds';
  insert into public.presences_site (session_id, derniere_visite) values (p_session, now())
  on conflict (session_id) do update set derniere_visite = excluded.derniere_visite;
  select count(*) into total from public.presences_site where derniere_visite >= now() - interval '60 seconds';
  return total;
end;
$$;
revoke all on function public.compter_presences(uuid) from public, anon, authenticated;
grant execute on function public.compter_presences(uuid) to service_role;
