import { GaleriePresse } from "@/components/galerie-presse";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import { communiques, numero, photoEnTete } from "@/contenu/communiques";
import { AppelAction, EnTetePage, Section } from "@/components/ui";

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
  const photo = photoEnTete(fiche.fichiers);
  return <article>
    <EnTetePage
      surtitre={`${t("communique")} · ${numero(fiche.id)}`}
      titre={contenu.titre}
      intro={`${contenu.date} · ${t("immediat")}`}
      {...(photo ? {
        image: chemin + photo.nom,
        imagePortrait: photo.enTete === "portrait",
      } : {
        image: "/images/medias-entrevue-cbc.jpg",
        imageTailleNaturelle: { largeur: 2400, hauteur: 1351 },
        imagePosition: "right -230px",
      })}
    />
    <Section largeur="carte">
      {contenu.texte.map(p => <p key={p.slice(0,40)} className="paragraphe mb-5 text-base leading-relaxed">{p}</p>)}
      <p className="mt-8 font-semibold">{t("contact")}</p>
      <p>Eric Dussault · <a className="underline" href="mailto:e.dussault@sar.quebec">e.dussault@sar.quebec</a></p>
    </Section>
    <Section largeur="carte" fond titre={t("telecharger")}>
      <div className="flex flex-wrap gap-3">
        {(["fr", "en"] as const).map(l => <a key={l} download href={chemin + fiche.id + "-" + l.toUpperCase() + ".pdf"}
          hrefLang={l} className="rounded-md bg-marine px-6 py-3 font-semibold text-white hover:underline">{t(l)} (PDF)</a>)}
      </div>
    </Section>
    <Section largeur="carte" titre={t("fichiers")}>
      <p className="paragraphe mb-5 text-base leading-relaxed">{t("conditions")}</p>
      {(["photo", "video"] as const).map(type => {
        const fichiers = fiche.fichiers.filter(f => f.type === type);
        if (!fichiers.length) return null;
        return <div key={type} className="mt-8">
          <h3 className="mb-4 text-xl font-bold text-marine">{t(type === "photo" ? "photos" : "videos")}</h3>
          <GaleriePresse fichiers={fichiers.map(f => ({
            type: f.type,
            original: chemin + f.nom,
            vignette: chemin + f.vignette,
            apercu: chemin + (f.apercu ?? f.nom),
            legende: f.legende[langue],
          }))} />
        </div>;
      })}
    </Section>
    <AppelAction titre={nav("communiques")} actions={[
      { href: "/communiques-de-presse", libelle: nav("communiques"), principal: true },
      { href: "/medias", libelle: nav("medias") },
    ]} />
  </article>;
}
