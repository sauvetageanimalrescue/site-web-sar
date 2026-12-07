import { NextRequest, NextResponse } from "next/server";
import { creerCheckoutBoutique } from "@/lib/boutique-checkout";
import { configurationBoutique } from "@/lib/boutique-configuration";

export async function POST(requete: NextRequest) {
  try {
    const config = configurationBoutique();
    if (requete.headers.get("origin") !== config.origine) return NextResponse.json({ erreur: "origine" }, { status: 403 });
    if (!requete.headers.get("content-type")?.startsWith("application/json")) return NextResponse.json({ erreur: "format" }, { status: 400 });
    const texte = await requete.text();
    if (texte.length > 12000) return NextResponse.json({ erreur: "taille" }, { status: 413 });
    const ip = requete.headers.get("x-vercel-forwarded-for") ?? requete.headers.get("x-forwarded-for") ?? "local";
    const url = await creerCheckoutBoutique(JSON.parse(texte), ip.split(",")[0]);
    return NextResponse.json({ url }, { headers: { "Cache-Control": "no-store" } });
  } catch (erreur) {
    const code = erreur instanceof Error ? erreur.message : "indisponible";
    const client = ["panier_invalide", "produit_fictif", "commande_incompatible", "commande_expiree"].includes(code);
    // Les erreurs des fournisseurs peuvent contenir des données personnelles.
    return NextResponse.json({ erreur: client ? code : "indisponible" }, { status: client ? 400 : 503 });
  }
}
