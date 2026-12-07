# Courriels des commandes payées

Activation en production: `BOUTIQUE_COURRIELS_ACTIFS=oui`, `COURRIEL_COMMANDES=e.dussault@sar.quebec`, avec les variables Resend déjà utilisées par le recrutement. Les autres courriels ne changent pas.

Le webhook Stripe vérifie le paiement et enregistre la commande avant les courriels. Même si la commande est déjà payée, une nouvelle livraison du webhook reprend ses avis manquants. Chaque destinataire possède une entrée privée dans `courriels_boutique`. Les modèles client sont français, anglais et espagnol; l’avis interne est français. Les données et totaux proviennent de la commande enregistrée.

Les deux envois sont indépendants. Une erreur renvoie HTTP 500 à Stripe pour qu’il relivre l’événement; elle n’annule pas le paiement enregistré. Une entrée acceptée par Resend n’est plus envoyée. La clé d’idempotence et le contenu enregistré restent identiques pour les requêtes concurrentes ou une réponse perdue.

Resend garde ses [clés d’idempotence pendant 24 heures](https://resend.com/changelog/idempotency-keys). Au-delà de 23 heures depuis la première tentative, un avis non confirmé est marqué `a_verifier` et ne repart pas automatiquement, afin d’éviter un doublon. Vérifier cet avis dans le tableau de bord Resend avant toute reprise manuelle. Une acceptation du fournisseur ne garantit pas l’arrivée dans la boîte de réception: les rebonds doivent être vérifiés dans Resend. Les reçus automatiques éventuellement configurés directement dans Stripe sont indépendants.

## Exploitation

Dans Supabase, consulter `commandes_boutique` (commandes payées et adresses pour expédition) et `courriels_boutique` (deux lignes par commande, `accepte_le`, `fournisseur_id`). Ces tables ne sont pas lisibles depuis le navigateur. Ne pas exporter les contenus complets dans les journaux. Pour reprendre une panne temporaire, relivrer l’événement Stripe dans sa fenêtre de reprise. Après la fenêtre d’idempotence, réconcilier avec Resend avant toute intervention; ne pas simplement effacer les marqueurs de tentative.

## Vérification sans paiement ni destinataire humain

`node scripts/test-boutique-courriels.cjs` utilise exclusivement des doublures réseau/base de données. `test-boutique-paiement.cjs` couvre les contrôles du paiement et du webhook.

Le POST `/api/boutique/courriels/verification` nécessite une signature valide avec le secret webhook boutique et le type `sar.boutique.courriels.verification`. Son objet accepte seulement `langue` (fr/en/es) et `genre` (client/interne). Il produit une fixture fixe, sans commande ni paiement, vers **delivered@resend.dev uniquement**, [adresse de simulation officielle Resend](https://resend.com/changelog/sending-test-emails). Aucun destinataire arbitraire n’est accepté. Une clé stable par langue et genre permet de vérifier une seconde requête sans nouvel envoi. La contrainte SQL impose également cette destination aux entrées de vérification.
