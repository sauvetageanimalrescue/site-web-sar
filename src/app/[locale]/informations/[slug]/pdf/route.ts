import { getTranslations } from "next-intl/server";
import { FICHES, ficheEstTraduite, texteFiche, trouverFiche } from "@/contenu/fiches";
import { routing, type Locale } from "@/i18n/routing";
import { ORGANISATION } from "@/lib/constantes";
import { genererFiche } from "@/lib/fiche-pdf";

export const dynamic = "force-static";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    FICHES.filter(({ slug }) => ficheEstTraduite(slug, locale) && !texteFiche(slug, locale)?.editorial)
      .map(({ slug }) => ({ locale, slug })),
  );
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string; slug: string }> },
) {
  const { locale, slug } = await params;
  const langue = locale as Locale;
  if (!routing.locales.includes(langue) || !trouverFiche(slug) || !ficheEstTraduite(slug, langue)) {
    return new Response(null, { status: 404 });
  }
  const fiche = texteFiche(slug, langue);
  if (fiche?.editorial) {
    return new Response(null, { status: 307, headers: { Location: `/documents/fiches/${slug}-${locale}.pdf` } });
  }
  if (!fiche) return new Response(null, { status: 404 });
  const t = await getTranslations({ locale, namespace: "fiches" });
  const pdf = await genererFiche(fiche, langue, {
    fiche: t("fiche"), faire: t("faire"), eviter: t("eviter"),
    appeler: t("appeler"), sources: t("sources"),
    telephone: ORGANISATION.telephones.signalement,
  });
  return new Response(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${slug}-${locale}.pdf"`,
    },
  });
}
