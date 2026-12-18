import type { Metadata } from "next";
import { adressePublique, estSiteDefinitif } from "@/lib/site";
import { Inter, Barlow_Condensed } from "next/font/google";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Analytics } from "@vercel/analytics/next";
import { routing } from "@/i18n/routing";
import { EnteteSite } from "@/components/entete-site";
import { PiedSite } from "@/components/pied-site";
import "../globals.css";

const inter = Inter({ variable: "--font-geist-sans", subsets: ["latin"] });
// Titres en condensé : la typographie des véhicules et des écussons de service.
const barlow = Barlow_Condensed({
  variable: "--font-titre",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "meta" });
  return {
    metadataBase: new URL(adressePublique()),
    // Sur une adresse temporaire, on interdit explicitement l'indexation en
    // plus du fichier robots : la balise est respectée même quand le fichier
    // robots ne l'est pas.
    robots: estSiteDefinitif() ? undefined : { index: false, follow: false },
    title: { default: t("titre"), template: `%s • Sauvetage Animal Rescue` },
    description: t("description"),
    openGraph: {
      title: t("titre"),
      description: t("description"),
      locale,
      type: "website",
      siteName: "Sauvetage Animal Rescue",
    },
    alternates: {
      canonical: `/${locale}`,
      languages: Object.fromEntries(
        routing.locales.map((l) => [l, `/${l}`]),
      ),
    },
  };
}

export default async function LocaleLayout({
  children,
  params,
}: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={`${inter.variable} ${barlow.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html:
          'try{if(localStorage.getItem("sar-theme")==="sombre")document.documentElement.dataset.theme="sombre"}catch{}'
        }} />
      </head>
      <body className="flex min-h-full flex-col">
        <NextIntlClientProvider>
          <EnteteSite />
          <main className="flex-1">{children}</main>
          <PiedSite />
        </NextIntlClientProvider>
        <Analytics />
      </body>
    </html>
  );
}
