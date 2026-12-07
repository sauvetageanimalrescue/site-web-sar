-- La boutique est indépendante des dons, stages et adhésions.
create table if not exists public.commandes_boutique (
  id uuid primary key,
  cree_le timestamptz not null default now(),
  mode text not null check (mode in ('test', 'live')),
  langue text not null check (langue in ('fr', 'en', 'es')),
  empreinte text not null,
  source_hash text not null,
  statut text not null default 'ouverte' check (statut in ('ouverte', 'payee', 'echouee', 'expiree')),
  lignes jsonb not null check (jsonb_typeof(lignes) = 'array'),
  sous_total_cents integer not null check (sous_total_cents > 0),
  expedition_cents integer not null default 300 check (expedition_cents = 300),
  taxes_cents integer,
  total_cents integer,
  devise text not null default 'cad' check (devise = 'cad'),
  stripe_session_id text unique,
  stripe_paiement_id text unique,
  courriel text,
  destinataire text,
  adresse_livraison jsonb,
  payee_le timestamptz,
  expediee_le timestamptz,
  suivi_expedition text,
  check (statut <> 'payee' or (stripe_session_id is not null and payee_le is not null and adresse_livraison is not null and total_cents = sous_total_cents + expedition_cents + taxes_cents))
);
create index if not exists commandes_boutique_source_idx on public.commandes_boutique (source_hash, cree_le);
create index if not exists commandes_boutique_expedition_idx on public.commandes_boutique (mode, statut, expediee_le);
alter table public.commandes_boutique enable row level security;
revoke all on public.commandes_boutique from public, anon, authenticated;
grant select, insert, update, delete on public.commandes_boutique to service_role;
