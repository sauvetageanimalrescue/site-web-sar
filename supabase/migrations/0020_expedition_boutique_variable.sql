-- Les anciens frais restent intacts; le serveur enregistre le tarif de chaque nouvelle commande.
alter table public.commandes_boutique
  drop constraint if exists commandes_boutique_expedition_cents_check;
alter table public.commandes_boutique
  add constraint commandes_boutique_expedition_cents_check check (expedition_cents in (200, 300));
