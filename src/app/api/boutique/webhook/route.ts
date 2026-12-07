import { NextRequest, NextResponse } from "next/server";
import { configurationBoutique } from "@/lib/boutique-configuration";
import { confirmerCommandeBoutique } from "@/lib/boutique-confirmation";
import { creerClientAdmin } from "@/lib/supabase/admin";

export async function POST(requete: NextRequest) {
  let config;
  try { config = configurationBoutique(); } catch { return NextResponse.json({ erreur: "configuration" }, { status: 503 }); }
  let evenement;
  try { evenement = config.stripe.webhooks.constructEvent(await requete.text(), requete.headers.get("stripe-signature") ?? "", config.webhook); }
  catch { return NextResponse.json({ erreur: "signature" }, { status: 400 }); }
  if (evenement.livemode !== (config.mode === "live")) return NextResponse.json({ erreur: "mode" }, { status: 400 });
  try {
    if (evenement.type === "checkout.session.completed" || evenement.type === "checkout.session.async_payment_succeeded") {
      await confirmerCommandeBoutique(evenement.data.object.id);
    }
    if (evenement.type === "checkout.session.async_payment_failed" || evenement.type === "checkout.session.expired") {
      const session = evenement.data.object;
      if (session.metadata?.type === "boutique") {
        const { error } = await creerClientAdmin().from("commandes_boutique").update({ statut: evenement.type === "checkout.session.expired" ? "expiree" : "echouee" }).eq("stripe_session_id", session.id).eq("mode", config.mode).eq("statut", "ouverte");
        if (error) throw new Error("enregistrement");
      }
    }
    return NextResponse.json({ recu: true });
  } catch {
    // Une erreur d'enregistrement doit provoquer une nouvelle livraison par Stripe.
    return NextResponse.json({ erreur: "confirmation" }, { status: 500 });
  }
}
