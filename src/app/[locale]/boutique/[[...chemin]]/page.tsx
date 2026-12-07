import { notFound, redirect } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CATEGORIES_DEMO, PRODUITS_DEMO } from "@/lib/boutique-demo";
import { BoutiqueDemo } from "@/components/boutique-demo/boutique";
import { modeBoutique } from "@/lib/boutique-configuration";

type Parametres = { params: Promise<{ locale: string; chemin?: string[] }> };

export default async function PageBoutique({ params }: Parametres) {
  const { locale, chemin = [] } = await params;
  setRequestLocale(locale);
  const route = chemin.join("/");
  if (route === "categorie/chandails" || route === "categorie/sacs") redirect(`/${locale}/boutique`);
  const routes = ["", "panier", "caisse", ...CATEGORIES_DEMO.map(c => `categorie/${c}`), ...PRODUITS_DEMO.map(p => `produit/${p.id}`)];
  if (!routes.includes(route)) notFound();
  return <BoutiqueDemo key={route} route={route} mode={modeBoutique()} />;
}

export async function generateMetadata({ params }: Parametres) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "boutiqueDemo" });
  const simulation = modeBoutique() === "simulation";
  return { title: t(simulation ? "titre" : "paiement.titre"), description: t(simulation ? "avertissement" : "paiement.avertissement"), robots: { index: false, follow: false } };
}
