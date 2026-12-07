-- Contenu immuable par destinataire; aucun accès depuis le navigateur.
create table if not exists public.courriels_boutique (
  cle text primary key,
  commande_id uuid references public.commandes_boutique(id),
  genre text not null check (genre in ('client','interne','verification')),
  contenu jsonb not null,
  cree_le timestamptz not null default now(),
  premiere_tentative_le timestamptz,
  accepte_le timestamptz,
  fournisseur_id text,
  a_verifier boolean not null default false,
  check ((genre = 'verification' and commande_id is null and contenu->'to' = '["delivered@resend.dev"]'::jsonb)
    or (genre in ('client','interne') and commande_id is not null))
);
alter table public.courriels_boutique enable row level security;
revoke all on public.courriels_boutique from public, anon, authenticated;
grant all on public.courriels_boutique to service_role;
create index if not exists courriels_boutique_commande_idx on public.courriels_boutique(commande_id);
