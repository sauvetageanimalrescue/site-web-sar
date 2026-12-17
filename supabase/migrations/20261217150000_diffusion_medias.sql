create table if not exists public.diffusion_medias (
  courriel text primary key check (courriel = lower(trim(courriel)) and length(courriel) between 5 and 254),
  nom text not null check (length(trim(nom)) between 1 and 120),
  media text not null check (length(trim(media)) between 1 and 160),
  telephone text check (length(telephone) <= 40),
  langue text not null check (langue in ('fr','en','es')),
  inscrit_le timestamptz not null default now()
);
alter table public.diffusion_medias enable row level security;
revoke all on public.diffusion_medias from public, anon, authenticated;
grant select, insert, delete on public.diffusion_medias to service_role;
