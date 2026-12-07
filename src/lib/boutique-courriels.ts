import "server-only";
import { getTranslations } from "next-intl/server";
import { creerClientAdmin } from "./supabase/admin";
import { gabaritCourriel } from "./courriel";

export type CommandeCourriel = {
  id: string; langue: string; mode: string; statut: string; courriel: string; destinataire: string;
  lignes: { id: string; nom: string; quantite: number; prix_cents: number }[];
  sous_total_cents: number; expedition_cents: number; taxes_cents: number; total_cents: number;
  adresse_livraison: { line1: string; line2?: string; city: string; state: string; postal_code: string; country: string };
};
type Contenu = { from: string; to: string[]; subject: string; html: string; text: string };
const echapper = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function composerCourrielBoutique(commande: CommandeCourriel, genre: "client" | "interne", destinataire: string): Promise<Contenu> {
  const langue = genre === "interne" ? "fr" : commande.langue;
  const t = await getTranslations({ locale: langue, namespace: "boutiqueCourriels" });
  const argent = (cents: number) => new Intl.NumberFormat(`${langue}-CA`, { style: "currency", currency: "CAD" }).format(cents / 100);
  const titre = t(genre === "client" ? "confirmation" : "preparation");
  const intro = t(genre === "client" ? "priseEnCharge" : "commandePayee");
  const adresse = commande.adresse_livraison;
  const adresseTexte = [commande.destinataire, adresse.line1, adresse.line2, `${adresse.city}, ${adresse.state} ${adresse.postal_code}`, adresse.country].filter(Boolean).join("\n");
  const totaux = [[t("sousTotal"), commande.sous_total_cents], [t("expedition"), commande.expedition_cents], [t("taxes"), commande.taxes_cents], [t("total"), commande.total_cents]] as const;
  const texteArticles = commande.lignes.map(l => `${l.nom} × ${l.quantite}: ${argent(l.prix_cents * l.quantite)}`).join("\n");
  const corps = `<p>${echapper(intro)}</p><p>${echapper(t("numero"))}: <strong style="overflow-wrap:anywhere">${echapper(commande.id)}</strong></p>
    <table width="100%" cellpadding="6" cellspacing="0"><thead><tr><th align="left">${echapper(t("article"))}</th><th>${echapper(t("quantite"))}</th><th align="right">${echapper(t("montant"))}</th></tr></thead><tbody>
    ${commande.lignes.map(l => `<tr><td>${echapper(l.nom)}</td><td align="center">${l.quantite}</td><td align="right">${echapper(argent(l.prix_cents * l.quantite))}</td></tr>`).join("")}
    ${totaux.map(([libelle, cents], i) => `<tr style="${i === 3 ? "font-weight:bold;border-top:1px solid #dae1e7" : ""}"><td colspan="2">${echapper(libelle)}</td><td align="right">${echapper(argent(cents))}</td></tr>`).join("")}</tbody></table>
    <h2 style="font-size:16px">${echapper(t("adresse"))}</h2><p>${echapper(adresseTexte).replace(/\n/g, "<br>")}</p>
    ${genre === "interne" ? `<p>${echapper(commande.courriel)}</p>` : ""}`;
  return {
    from: process.env.COURRIEL_EXPEDITEUR || "Sauvetage Animal Rescue <info@sar.quebec>",
    to: [destinataire], subject: `${titre} | ${commande.id}`, html: gabaritCourriel({ titre: echapper(titre), corps, pied: 'Sauvetage Animal Rescue &bull; <a href="https://www.sar.quebec">sar.quebec</a>' }),
    text: `${titre}\n${intro}\n${t("numero")}: ${commande.id}\n\n${texteArticles}\n\n${totaux.map(([l,c]) => `${l}: ${argent(c)}`).join("\n")}\n\n${t("adresse")}\n${adresseTexte}${genre === "interne" ? `\n${commande.courriel}` : ""}\n\nSauvetage Animal Rescue | https://www.sar.quebec`,
  };
}

// Le contenu enregistré et la clé restent identiques lors des appels concurrents et des reprises.
export async function expedierCourrielBoutique(cle: string, commandeId: string | null, genre: "client" | "interne" | "verification", contenu: Contenu) {
  if (!process.env.RESEND_API_KEY) throw new Error("courriels_non_configures");
  if (genre === "verification" && (commandeId !== null || contenu.to.length !== 1 || contenu.to[0] !== "delivered@resend.dev")) throw new Error("verification_invalide");
  const db = creerClientAdmin();
  const { error: insertion } = await db.from("courriels_boutique").upsert({ cle, commande_id: commandeId, genre, contenu }, { onConflict: "cle", ignoreDuplicates: true });
  if (insertion) throw new Error("courriel_enregistrement");
  const { error: tentative } = await db.from("courriels_boutique").update({ premiere_tentative_le: new Date().toISOString() }).eq("cle", cle).is("premiere_tentative_le", null);
  if (tentative) throw new Error("courriel_enregistrement");
  const { data: avis, error } = await db.from("courriels_boutique").select("*").eq("cle", cle).single();
  if (error || !avis) throw new Error("courriel_enregistrement");
  if (avis.accepte_le) return { accepte: true, dejaAccepte: true };
  // Resend conserve ses clés 24 h. Une réponse perdue ne doit pas causer un second envoi après ce délai.
  if (avis.a_verifier || Date.now() - Date.parse(avis.premiere_tentative_le) >= 23 * 3600000) {
    await db.from("courriels_boutique").update({ a_verifier: true }).eq("cle", cle);
    console.error("courriel_boutique_a_verifier", cle);
    throw new Error("courriel_a_verifier");
  }
  const reponse = await fetch("https://api.resend.com/emails", {
    method: "POST", headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json", "Idempotency-Key": cle },
    body: JSON.stringify(avis.contenu), signal: AbortSignal.timeout(15000),
  });
  if (!reponse.ok) throw new Error(`courriel_fournisseur_${reponse.status}`);
  const resultat = await reponse.json();
  if (typeof resultat.id !== "string" || !resultat.id) throw new Error("courriel_reponse_invalide");
  const { error: sauvegarde } = await db.from("courriels_boutique").update({ accepte_le: new Date().toISOString(), fournisseur_id: resultat.id }).eq("cle", cle);
  if (sauvegarde) throw new Error("courriel_enregistrement");
  return { accepte: true, dejaAccepte: false };
}

export async function envoyerAvisCommandeBoutique(id: string) {
  if (process.env.BOUTIQUE_COURRIELS_ACTIFS !== "oui") return;
  const { data, error } = await creerClientAdmin().from("commandes_boutique").select("*").eq("id", id).single();
  if (error || !data) throw new Error("commande_indisponible");
  const commande = data as CommandeCourriel;
  if (commande.statut !== "payee" || commande.mode !== "live") return;
  const interne = process.env.COURRIEL_COMMANDES;
  const resultats = await Promise.allSettled((["client", "interne"] as const).map(async genre => {
    const destinataire = genre === "client" ? commande.courriel : interne;
    if (!destinataire) throw new Error("destinataire_non_configure");
    const contenu = await composerCourrielBoutique(commande, genre, destinataire);
    await expedierCourrielBoutique(`boutique-v1-${id}-${genre}`, id, genre, contenu);
  }));
  if (resultats.some(r => r.status === "rejected")) throw new Error("courriels_a_reprendre");
}
