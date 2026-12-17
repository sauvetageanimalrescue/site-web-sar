import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { communiques, numero } from "@/contenu/communiques";
import { Section } from "@/components/ui";
import { Link } from "@/i18n/navigation";

type Props = PageProps<"/[locale]/medias/[numero]">;

async function dossier(params: Props["params"]) {
  const { locale, numero: id } = await params;
  const fiche = communiques.find(c => c.id === id);
  if (!fiche) notFound();
  const langue = locale as Locale;
  if (!Object.hasOwn(fiche.contenu, langue)) notFound();
  return { fiche, langue, contenu: fiche.contenu[langue] };
}

export async function generateMetadata({ params }: Props) {
  const { contenu } = await dossier(params);
  return { title: contenu.titre, description: contenu.texte[0] };
}

export default async function DossierPresse({ params }: Props) {
  const { fiche, langue, contenu } = await dossier(params);
  setRequestLocale(langue);
  const t = await getTranslations("medias");
  const nav = await getTranslations("nav");
  const chemin = `/medias/${fiche.id}/`;
  return <article>
    <header className="bg-marine text-white">
      <div className="mx-auto max-w-2xl px-4 py-14">
        <p className="font-semibold uppercase tracking-wider text-lime">{t("immediat")} · {numero(fiche.id)}</p>
        <h1 className="my-5 font-[family-name:var(--font-titre)] text-4xl font-bold leading-tight sm:text-5xl">{contenu.titre}</h1>
        <time dateTime={fiche.date}>{contenu.date}</time>
      </div>
    </header>
    <Section largeur="carte">
      {contenu.texte.map(p => <p key={p.slice(0,40)} className="paragraphe mb-5 text-lg leading-relaxed">{p}</p>)}
      <p className="mt-8 font-semibold">{t("contact")}</p>
      <p>Eric Dussault · <a className="underline" href="mailto:e.dussault@sar.quebec">e.dussault@sar.quebec</a></p>
    </Section>
    <Section largeur="carte" fond titre={t("telecharger")}>
      <div className="flex flex-wrap gap-3">
        {(["fr", "en"] as const).map(l => <a key={l} download href={chemin + fiche.id + "-" + l.toUpperCase() + ".pdf"}
          hrefLang={l} className="rounded-md bg-marine px-6 py-3 font-semibold text-white hover:underline">{t(l)} (PDF)</a>)}
      </div>
    </Section>
    {fiche.fichiers.length > 0 && <Section largeur="carte" titre={t("fichiers")}>
      <ul className="space-y-4">{fiche.fichiers.map(f => <li key={f.nom}>
        <a className="font-semibold underline" href={chemin + f.nom} download>{f.libelle[langue]}</a>
      </li>)}</ul>
    </Section>}
    <div className="mx-auto max-w-2xl px-4 pt-8">
      <Link className="font-semibold underline" href="/communiques-de-presse">← {nav("communiques")}</Link>
    </div>
  </article>;
}
