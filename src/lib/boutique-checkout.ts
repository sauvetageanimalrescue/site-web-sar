import "server-only";
import { createHash } from "node:crypto";
import { getTranslations } from "next-intl/server";
import { creerClientAdmin } from "@/lib/supabase/admin";
import { configurationBoutique } from "@/lib/boutique-configuration";
import { expeditionPanierBoutique, totalPanierBoutique, validerPanierBoutique } from "@/lib/boutique-panier";

export async function creerCheckoutBoutique(entree: unknown, adresseIp: string) {
  if (!entree || typeof entree !== "object") throw new Error("panier_invalide");
  const { demande, langue, lignes: brut } = entree as Record<string, unknown>;
  if (typeof demande !== "string" || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(demande)) throw new Error("panier_invalide");
  if (langue !== "fr" && langue !== "en" && langue !== "es") throw new Error("panier_invalide");
  const lignes = validerPanierBoutique(brut);
  const config = configurationBoutique();
  const { stripe, mode } = config;
  const [compte, taxes, inscriptions] = await Promise.all([
    stripe.accounts.retrieve(config.compte), stripe.tax.settings.retrieve(), stripe.tax.registrations.list({ status: "active", limit: 100 }),
  ]);
  if (compte.id !== config.compte || !compte.charges_enabled || taxes.status !== "active") throw new Error("boutique_non_configuree");
  if (!inscriptions.data.some(i => i.country === "CA" && i.country_options.ca?.type === "standard")) throw new Error("taxes_non_configurees");
  const empreinte = createHash("sha256").update(JSON.stringify({ mode, langue, lignes, codeFiscal: config.codeFiscal })).digest("hex");
  const source = createHash("sha256").update(config.webhook + adresseIp).digest("hex");
  const db = creerClientAdmin();
  const { count, error: erreurLimite } = await db.from("commandes_boutique").select("id", { count: "exact", head: true }).eq("source_hash", source).gte("cree_le", new Date(Date.now() - 600000).toISOString());
  if (erreurLimite) throw new Error("commande_indisponible");
  if ((count ?? 0) >= 20) throw new Error("trop_de_tentatives");
  const t = await getTranslations({ locale: langue, namespace: "boutiqueDemo" });
  const articles = lignes.map(l => ({ ...l, nom: t(`produits.${l.id}.nom`) }));
  const { error: erreurInsertion } = await db.from("commandes_boutique").upsert({
    id: demande, mode, langue, empreinte, source_hash: source, lignes: articles,
    sous_total_cents: totalPanierBoutique(lignes), expedition_cents: expeditionPanierBoutique(lignes),
  }, { onConflict: "id", ignoreDuplicates: true });
  if (erreurInsertion) throw new Error("commande_indisponible");
  const { data: commande, error } = await db.from("commandes_boutique").select("id, empreinte, cree_le, statut, stripe_session_id, expedition_cents").eq("id", demande).single();
  if (error || !commande || commande.empreinte !== empreinte || commande.statut !== "ouverte") throw new Error("commande_incompatible");
  const expiration = Math.floor(new Date(commande.cree_le).getTime() / 1000) + 3600;
  // Une même tentative réutilise une session; un rechargement ne doit pas créer un double paiement.
  if (commande.stripe_session_id) {
    const existante = await stripe.checkout.sessions.retrieve(commande.stripe_session_id);
    if (existante.status !== "open" || !existante.url) throw new Error("commande_expiree");
    return existante.url;
  }
  if (expiration < Math.floor(Date.now() / 1000) + 1800) throw new Error("commande_expiree");
  const session = await stripe.checkout.sessions.create({
    mode: "payment", locale: langue, integration_identifier: "sar_boutique_mqvzplra",
    expires_at: expiration,
    billing_address_collection: "required",
    shipping_address_collection: { allowed_countries: ["CA"] },
    automatic_tax: { enabled: true },
    adaptive_pricing: { enabled: false },
    line_items: articles.map(l => ({ quantity: l.quantite, price_data: {
      currency: "cad", unit_amount: l.prix_cents, tax_behavior: "exclusive",
      product_data: { name: l.nom, tax_code: config.codeFiscal, metadata: { boutique_id: l.id } },
    } })),
    shipping_options: [{ shipping_rate_data: {
      type: "fixed_amount", fixed_amount: { amount: commande.expedition_cents, currency: "cad" },
      display_name: t("expeditionCanada"), tax_behavior: "exclusive", tax_code: "txcd_92010001",
    } }],
    metadata: { type: "boutique", commande_id: demande, langue },
    payment_intent_data: { metadata: { type: "boutique", commande_id: demande } },
    success_url: `${config.origine}/${langue}/boutique/merci?session={CHECKOUT_SESSION_ID}`,
    cancel_url: `${config.origine}/${langue}/boutique/panier`,
  }, { idempotencyKey: `boutique-${mode}-${demande}` });
  if (session.livemode !== (mode === "live") || !session.url) throw new Error("mode_stripe_incompatible");
  const { error: rattachement } = await db.from("commandes_boutique").update({ stripe_session_id: session.id }).eq("id", demande).eq("empreinte", empreinte);
  if (rattachement) {
    await stripe.checkout.sessions.expire(session.id);
    throw new Error("commande_indisponible");
  }
  return session.url;
}
