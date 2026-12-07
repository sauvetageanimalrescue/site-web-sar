import { NextRequest, NextResponse } from "next/server";
import { configurationBoutique } from "@/lib/boutique-configuration";
import { composerCourrielBoutique, expedierCourrielBoutique } from "@/lib/boutique-courriels";

// Diagnostic signé, sans commande ni paiement et sans destinataire humain configurable.
export async function POST(requete: NextRequest) {
  let evenement;
  try {
    const config = configurationBoutique();
    evenement = config.stripe.webhooks.constructEvent(await requete.text(), requete.headers.get("stripe-signature") ?? "", config.webhook);
  } catch { return NextResponse.json({ erreur: "signature" }, { status: 400 }); }
  if ((evenement.type as string) !== "sar.boutique.courriels.verification") return NextResponse.json({ erreur: "type" }, { status: 400 });
  const entree = evenement.data.object as unknown as { langue?: string; genre?: string };
  const langue = entree.langue;
  const genre = entree.genre;
  if (!["fr", "en", "es"].includes(langue ?? "") || (genre !== "client" && genre !== "interne")) return NextResponse.json({ erreur: "parametres" }, { status: 400 });
  if (process.env.BOUTIQUE_COURRIELS_ACTIFS !== "oui") return NextResponse.json({ erreur: "configuration" }, { status: 503 });
  try {
    const contenu = await composerCourrielBoutique({
      id: "VERIFICATION-SANS-COMMANDE", langue: langue!, mode: "verification", statut: "verification",
      courriel: "delivered@resend.dev", destinataire: "Vérification technique SAR",
      lignes: [{ id: "verification", nom: "Article de vérification", quantite: 2, prix_cents: 800 }],
      sous_total_cents: 1600, expedition_cents: 300, taxes_cents: 285, total_cents: 2185,
      adresse_livraison: { line1: "Adresse de vérification", city: "Montréal", state: "QC", postal_code: "H0H 0H0", country: "CA" },
    }, genre, "delivered@resend.dev");
    const resultat = await expedierCourrielBoutique(`boutique-verification-v1-${langue}-${genre}`, null, "verification", contenu);
    return NextResponse.json(resultat);
  } catch { return NextResponse.json({ erreur: "courriel" }, { status: 503 }); }
}
