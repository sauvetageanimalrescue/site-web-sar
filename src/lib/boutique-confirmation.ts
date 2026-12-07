import "server-only";
import type Stripe from "stripe-boutique";
import { configurationBoutique } from "./boutique-configuration";
import { creerClientAdmin } from "./supabase/admin";
import { envoyerAvisCommandeBoutique } from "./boutique-courriels";

export async function confirmerCommandeBoutique(sessionId: string) {
  const { stripe, mode } = configurationBoutique();
  const session = await stripe.checkout.sessions.retrieve(sessionId);
  if (session.metadata?.type !== "boutique") return;
  if (session.livemode !== (mode === "live")) throw new Error("mode_stripe_incompatible");
  if (session.payment_status !== "paid") return;
  const db = creerClientAdmin();
  const { data: commande, error } = await db.from("commandes_boutique").select("*").eq("id", session.metadata.commande_id).eq("mode", mode).single();
  if (error || !commande || commande.stripe_session_id !== session.id) throw new Error("commande_incompatible");
  if (commande.statut === "payee") {
    await envoyerAvisCommandeBoutique(commande.id);
    return;
  }
  const adresse = session.collected_information?.shipping_details;
  const taxes = session.total_details?.amount_tax;
  const lignes = await stripe.checkout.sessions.listLineItems(sessionId, { limit: 100, expand: ["data.price.product"] });
  const attendues = commande.lignes as { id: string; prix_cents: number; quantite: number }[];
  // Vérifier le tarif enregistré, sans recalculer une ancienne commande avec le catalogue actuel.
  const expedition = commande.expedition_cents;
  if (!lignes || lignes.has_more || lignes.data.length !== attendues.length ||
      !Number.isInteger(expedition) || expedition < 0 ||
      session.currency !== "cad" || session.amount_subtotal !== commande.sous_total_cents ||
      session.shipping_cost?.amount_subtotal !== expedition ||
      session.total_details?.amount_discount !== 0 || typeof taxes !== "number" || taxes < 0 ||
      session.automatic_tax.status !== "complete" ||
      session.amount_total !== commande.sous_total_cents + expedition + taxes ||
      !adresse?.name || adresse.address?.country !== "CA" || !adresse.address.line1 || !adresse.address.postal_code || !adresse.address.city || !adresse.address.state ||
      !session.customer_details?.email) throw new Error("commande_a_verifier");
  const ids = new Set<string>();
  for (const ligne of lignes.data) {
    const produit = ligne.price?.product as Stripe.Product | undefined;
    const id = produit?.metadata?.boutique_id;
    const attendue = attendues.find(l => l.id === id);
    if (!id || ids.has(id) || !attendue || ligne.quantity !== attendue.quantite || ligne.price?.unit_amount !== attendue.prix_cents || ligne.price?.currency !== "cad" || ligne.price.tax_behavior !== "exclusive") throw new Error("lignes_incompatibles");
    ids.add(id);
  }
  // Mise à jour conditionnelle: les webhooks répétés ne créent jamais deux commandes.
  const { error: erreurConfirmation } = await db.from("commandes_boutique").update({
    statut: "payee", payee_le: new Date().toISOString(), total_cents: session.amount_total,
    taxes_cents: taxes, stripe_paiement_id: typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id,
    courriel: session.customer_details.email, destinataire: adresse.name, adresse_livraison: adresse.address,
  }).eq("id", commande.id).eq("stripe_session_id", session.id).neq("statut", "payee");
  if (erreurConfirmation) throw new Error("confirmation_indisponible");
  await envoyerAvisCommandeBoutique(commande.id);
}
