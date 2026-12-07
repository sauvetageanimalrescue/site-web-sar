import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Section } from "@/components/ui";
import { Link } from "@/i18n/navigation";
import { creerClientAdmin } from "@/lib/supabase/admin";
import { modeBoutique } from "@/lib/boutique-configuration";
import { ViderPanierConfirme } from "@/components/boutique-demo/boutique";

export default async function MerciBoutique({ params, searchParams }: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ session?: string }>;
}) {
  const { locale } = await params;
  const { session } = await searchParams;
  setRequestLocale(locale);
  const mode = modeBoutique();
  if (mode === "simulation" || !session || !/^cs_(test|live)_[A-Za-z0-9]+$/.test(session)) notFound();
  const t = await getTranslations({ locale, namespace: "boutiqueDemo.paiement" });
  const { data: commande } = await creerClientAdmin().from("commandes_boutique").select("statut, total_cents").eq("stripe_session_id", session).eq("mode", mode).maybeSingle();
  const payee = commande?.statut === "payee";
  const echec = commande?.statut === "echouee" || commande?.statut === "expiree";
  return <Section largeur="carte" titre={t(payee ? "confirmee" : echec ? "nonConfirmee" : "confirmationAttente")}>
    {payee && <ViderPanierConfirme />}
    {mode === "test" && <p className="mb-4 font-bold">{t("modeTest")}</p>}
    <p className="paragraphe">{t(payee ? "confirmationTexte" : echec ? "echecTexte" : "confirmationPatience")}</p>
    {payee && <p className="mt-4 font-semibold">{new Intl.NumberFormat(locale, { style: "currency", currency: "CAD" }).format(commande.total_cents / 100)}</p>}
    {!payee && !echec && <a className="mt-5 inline-block text-ciel underline" href={`/${locale}/boutique/merci?session=${encodeURIComponent(session)}`}>{t("actualiser")}</a>}
    <Link className="mt-6 block text-ciel underline" href="/boutique">{t("retour")}</Link>
  </Section>;
}
