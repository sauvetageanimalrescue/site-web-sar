import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { CATEGORIES_DEMO, PRODUITS_DEMO } from "@/lib/boutique-demo";
import { BoutiqueDemo } from "@/components/boutique-demo/boutique";

type Parametres = { params: Promise<{ locale: string; chemin?: string[] }> };

export default async function PageBoutique({ params }: Parametres) {
  const { locale, chemin = [] } = await params;
  setRequestLocale(locale);
  const route = chemin.join("/");
  const routes = ["", "panier", "caisse", ...CATEGORIES_DEMO.map(c => `categorie/${c}`), ...PRODUITS_DEMO.map(p => `produit/${p.id}`)];
  if (!routes.includes(route)) notFound();
  return <BoutiqueDemo key={route} route={route} />;
}

export async function generateMetadata({ params }: Parametres) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "boutiqueDemo" });
  return { title: t("titre"), description: t("avertissement"), robots: { index: false, follow: false } };
}
