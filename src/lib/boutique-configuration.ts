import "server-only";
import Stripe from "stripe-boutique";

export type ModeBoutique = "simulation" | "test" | "live";
export function modeBoutique(): ModeBoutique {
  const mode = process.env.BOUTIQUE_PAIEMENT_MODE;
  if (mode !== "test" && mode !== "live") return "simulation";
  // Un déploiement de préparation ne peut pas activer le paiement par accident.
  if (process.env.BOUTIQUE_CONFIGURATION_VERIFIEE !== "oui") return "simulation";
  return mode;
}

export function configurationBoutique() {
  const mode = modeBoutique();
  const cle = process.env.STRIPE_BOUTIQUE_SECRET_KEY;
  const webhook = process.env.STRIPE_BOUTIQUE_WEBHOOK_SECRET;
  const codeFiscal = process.env.STRIPE_BOUTIQUE_TAX_CODE;
  const compte = process.env.STRIPE_BOUTIQUE_ACCOUNT_ID;
  const origine = mode === "live" ? "https://www.sar.quebec" : process.env.NEXT_PUBLIC_SITE_URL;
  if (mode === "simulation" || !cle || !webhook || !codeFiscal?.match(/^txcd_\d+$/) || !compte || !origine) throw new Error("boutique_non_configuree");
  if (!(mode === "live" ? /^(sk|rk)_live_/ : /^(sk|rk)_test_/).test(cle)) throw new Error("mode_stripe_incompatible");
  const url = new URL(origine);
  if (mode === "live" && (url.origin !== "https://www.sar.quebec" || process.env.VERCEL_ENV !== "production")) throw new Error("origine_incompatible");
  return { mode, webhook, codeFiscal, compte, origine: url.origin, stripe: new Stripe(cle, { maxNetworkRetries: 2, timeout: 20000 }) };
}
