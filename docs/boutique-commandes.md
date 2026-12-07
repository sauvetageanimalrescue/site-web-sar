# Commandes de la boutique

Les 15 autocollants enfants coûtent 8 $ CA chacun; l’ensemble coûte 98 $ CA. Chaque autocollant Escouade Mal-Aimés coûte 10 $ CA, l’insigne sur socle 14 $ CA, l’épinglette acrylique 8 $ CA et l’autocollant de l’insigne officiel 8 $ CA. Les prix sont avant taxes. Les autocollants de pare-chocs coûtent 12 $ CA (petit, 240 × 62 mm) et 15 $ CA (grand, 365 × 94 mm). Une commande expédiée au Canada ajoute une seule fois 2 $ CA si elle contient exclusivement le petit format, quelle que soit la quantité, et 3 $ CA sinon. Le panier et Checkout utilisent `expeditionPanierBoutique`; la confirmation vérifie le tarif enregistré dans `expedition_cents`, préservant les anciennes commandes. Le serveur accepte uniquement les références du catalogue marquées en vente, avec un prix fixé côté serveur; les anciens produits de démonstration sont refusés.

Les images sources sont préservées. Le traitement visuel commun et la retouche de l’épinglette sont décrits dans `boutique-visuels.md`.

## Préparer les expéditions

Dans le projet Supabase « Site Web - Sauvetage Animal Rescue », ouvrir la table `public.commandes_boutique`. Filtrer `mode = live`, `statut = payee` et `expediee_le` vide. Une commande `ouverte` n’est pas payée et ne doit pas être expédiée.

Chaque ligne contient les modèles et quantités dans `lignes`, le nom dans `destinataire`, l’adresse complète dans `adresse_livraison`, le courriel et les montants en cents. Après l’envoi, remplir `expediee_le` et, si disponible, `suivi_expedition`.

Le paiement correspondant est consultable dans Stripe grâce à `stripe_paiement_id`. Les métadonnées Stripe contiennent `type = boutique` et `commande_id`. Aucune donnée bancaire n’est enregistrée dans Supabase. La table est inaccessible au public et aux comptes ordinaires de l’application.

## Configuration indépendante des dons

Les variables serveur de production sont `STRIPE_BOUTIQUE_SECRET_KEY`, `STRIPE_BOUTIQUE_WEBHOOK_SECRET`, `STRIPE_BOUTIQUE_ACCOUNT_ID`, `STRIPE_BOUTIQUE_TAX_CODE`, `BOUTIQUE_PAIEMENT_MODE=live` et `BOUTIQUE_CONFIGURATION_VERIFIEE=oui`. Le code fiscal de ces produits physiques est `txcd_99999999`; l’expédition utilise `txcd_92010001`. Les réglages fiscaux globaux et les inscriptions Stripe restent inchangés.

Le webhook signé `/api/boutique/webhook` traite `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` et `checkout.session.expired`. Seul un paiement confirmé, avec montants, articles et adresse canadienne vérifiés, marque la commande payée. Les échecs d’enregistrement renvoient 500 pour que Stripe réessaie; les événements répétés ne créent pas une seconde commande.

La page de retour affiche la confirmation enregistrée. Si le webhook n’est pas encore arrivé, elle demande d’actualiser et de ne pas payer de nouveau. En cas de retard persistant, vérifier les livraisons du webhook dans Stripe avant d’expédier.

Pour désactiver les paiements, retirer `BOUTIQUE_CONFIGURATION_VERIFIEE=oui` et redéployer. Ne pas retirer le webhook tant que des paiements sont en attente.

## Vérification sans débit

`node scripts/test-boutique-paiement.cjs` vérifie les prix et quantités côté serveur, le refus des articles fictifs, les paiements différés et la confirmation idempotente. Une session réelle peut être ouverte puis expirée sans soumettre de paiement. Le propriétaire effectue lui-même le premier achat réel.
