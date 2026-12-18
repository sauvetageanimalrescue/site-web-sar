import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import {
  IconBrandFacebook,
  IconBrandInstagram,
  IconBrandTiktok,
  IconBrandYoutube,
  IconBrandPatreon,
  IconMail,
  IconPhone,
} from "@tabler/icons-react";
import { Link } from "@/i18n/navigation";
import { menuLocalise } from "@/lib/menu";
import { ORGANISATION, lienTelephone } from "@/lib/constantes";

const RESEAUX = [
  { href: ORGANISATION.reseaux.facebook, Icone: IconBrandFacebook, nom: "Facebook" },
  { href: ORGANISATION.reseaux.instagram, Icone: IconBrandInstagram, nom: "Instagram" },
  { href: ORGANISATION.reseaux.tiktok, Icone: IconBrandTiktok, nom: "TikTok" },
  { href: ORGANISATION.reseaux.youtube, Icone: IconBrandYoutube, nom: "YouTube" },
  { href: ORGANISATION.reseaux.patreon, Icone: IconBrandPatreon, nom: "Patreon" },
];

// Une colonne du menu de bas de page, à partir d'une liste explicite de
// sections plutôt que de l'ordre du menu principal : Solutions (16 entrées)
// doit rester collée sous Services, pas héritée d'un ordre pensé pour la
// barre de navigation.
function ColonneMenu({ cles }: { cles: string[] }) {
  const t = useTranslations("nav");
  const langue = useLocale();
  const MENU = menuLocalise(langue, t);
  return (
    <div className="space-y-8">
      {cles.map((cle) => {
        const section = MENU.find((s) => s.cle === cle);
        if (!section) return null;

        // Certaines sections, comme Informations, sont une porte directe
        // vers leur index plutôt qu'un sous-menu. Leur titre reste cliquable
        // dans le pied de page afin de ne pas les faire disparaître ici.
        if (section.href && section.liens.length === 0) {
          return (
            <div key={section.cle}>
              <Link
                href={section.href}
                className="font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-lime transition hover:text-white"
              >
                {t(section.cle)}
              </Link>
            </div>
          );
        }

        if (section.liens.length === 0) return null;
        return (
          <div key={section.cle}>
            {section.href ? (
              <Link
                href={section.href}
                className="font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-lime transition hover:text-white"
              >
                {t(section.cle)}
              </Link>
            ) : (
              <p className="font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-lime">
                {t(section.cle)}
              </p>
            )}
            <ul className="mt-3 space-y-2 text-sm">
              {section.liens.map((lien) => (
                <li key={lien.cle}>
                  {lien.href ? (
                    <Link href={lien.href} className="transition hover:text-white">
                      {t(lien.cle)}
                    </Link>
                  ) : (
                    <span className="text-white/50">{t(lien.cle)}</span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

const LIENS_UTILES = [
  { cle: "animAlerte", href: "https://animalerte.ca" },
  { cle: "spcaMontreal", href: "https://www.spca.com/" },
  { cle: "spcaLaurentides", href: "https://spcall.ca/" },
  { cle: "spcaLanaudiere", href: "https://spcalanaudiere.org/" },
  { cle: "spcaRoussillon", href: "https://spcaroussillon.com/" },
  { cle: "proanima", href: "https://www.proanima.com/" },
] as const;

function LiensUtiles() {
  const t = useTranslations("nav");
  return (
    <div>
      <p className="font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-lime">
        {t("liens")}
      </p>
      <ul className="mt-3 space-y-2 text-sm">
        {LIENS_UTILES.map(({ cle, href }) => (
          <li key={cle}>
            <a href={href} target="_blank" rel="noreferrer" className="transition hover:text-white">
              {t(cle)}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// Regroupe les chiffres en 3-2-2-3 pour faciliter la mémorisation des deux lignes.
function numeroSignalement(numero: string) {
  return numero.replace(/\D/g, "").replace(/^(\d{3})(\d{2})(\d{2})(\d{3})$/, "$1-$2-$3-$4");
}

export function PiedSite() {
  const t = useTranslations("nav");
  const p = useTranslations("pied");
  const { adresse, telephones, courriels } = ORGANISATION;

  return (
    <footer className="mt-20 bg-marine text-white/80">
      <div className="bg-marine-clair text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-center gap-1.5 px-2 py-4 text-center md:flex-row md:gap-5">
          <span className="text-sm font-semibold md:text-base">
            {t("signalerBouton")}
          </span>
          <span className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-base font-bold leading-[1.625rem] text-lime sm:gap-x-3 sm:text-[1.2rem] md:border-l md:border-white/30 md:pl-5">
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
              <IconPhone className="size-5" aria-hidden />
              {numeroSignalement(telephones.signalement)}
            </span>
            <span className="text-xs font-medium text-white">{p("ou")}</span>
            <span className="whitespace-nowrap">{numeroSignalement(telephones.sansFrais)}</span>
          </span>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-3">
              <Image
                src="/images/logo-ecusson.png"
                alt=""
                width={56}
                height={56}
                className="size-14"
              />
              <span className="font-[family-name:var(--font-titre)] text-lg font-bold uppercase leading-[1.05] tracking-wide text-white">
                Sauvetage
                <br />
                Animal
                <br />
                Rescue
              </span>
            </div>
            {/* L'adresse postale a rejoint la colonne « Nous joindre » : elle
                appartient aux coordonnées, pas à la signature. */}
            <div className="mt-5 flex gap-2">
              {RESEAUX.map(({ href, Icone, nom }) => (
                <a
                  key={nom}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={nom}
                  className="rounded-md bg-white/10 p-2 transition hover:bg-lime hover:text-marine"
                >
                  <Icone className="size-5" aria-hidden />
                </a>
              ))}
            </div>
          </div>

          {/* Deux colonnes explicites plutôt qu'une grille en tableau : la
              grille plaçait Solutions (16 entrées) juste sous Organisation,
              ce qui allongeait démesurément une seule colonne, surtout sur
              mobile. Ici, Solutions reste collée sous Services, et les trois
              sections plus courtes s'empilent sous Organisation pour
              équilibrer la hauteur des deux colonnes. */}
          <div className="grid grid-cols-2 gap-8 lg:col-span-2">
            <ColonneMenu cles={["organisation", "contribuer", "formations", "fiches", "boutique"]} />
            <div className="space-y-8">
              <ColonneMenu cles={["services", "solutions"]} />
              <LiensUtiles />
            </div>
          </div>

          <div>
            <p className="font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-lime">
              {p("nousJoindre")}
            </p>
            <ul className="mt-3 space-y-3 text-sm">
              <li>
                <span className="block text-xs font-bold uppercase tracking-wide text-white/70">
                  {p("signalement")}
                </span>
                <a
                  href={lienTelephone(telephones.signalement)}
                  className="text-base font-semibold text-white hover:underline"
                >
                  {telephones.signalement}
                </a>
              </li>
              <li>
                <span className="block text-xs font-bold uppercase tracking-wide text-white/70">
                  {p("sansFrais")}
                </span>
                <a
                  href={lienTelephone(telephones.sansFrais)}
                  className="hover:text-white"
                >
                  {telephones.sansFrais}
                </a>
              </li>
              <li>
                <span className="block text-xs uppercase tracking-wide text-white/50">
                  {p("officier")}
                </span>
                <a
                  href={lienTelephone(telephones.officier)}
                  className="hover:text-white"
                >
                  {telephones.officier}
                </a>
              </li>
              <li>
                <span className="block text-xs uppercase tracking-wide text-white/50">
                  {p("adresse")}
                </span>
                <span className="block leading-relaxed">
                  {adresse.bureau}
                  <br />
                  {adresse.rue}
                  <br />
                  {adresse.ville} ({adresse.province})
                  <br />
                  {adresse.codePostal}
                </span>
              </li>
              <li>
                <a
                  href={`mailto:${courriels.general}`}
                  className="flex items-center gap-2 hover:text-white"
                >
                  <IconMail className="size-4" aria-hidden />
                  {courriels.general}
                </a>
              </li>
              <li>
                <Link
                  href="/dons"
                  className="mt-7 flex w-fit items-center gap-2 rounded-md bg-urgence px-4 py-2 text-sm font-semibold text-white transition hover:bg-urgence/90"
                >
                  {t("dons")}
                </Link>
              </li>
              <li className="pt-5">
                <p className="font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-lime">
                  {t("connexion")}
                </p>
                <ul className="mt-3 space-y-2 text-sm">
                  <li>
                    <span className="text-white/50">{t("espaceMembre")}</span>
                  </li>
                  <li>
                    <a
                      href="https://sar-intranet.com"
                      target="_blank"
                      rel="noreferrer"
                      className="transition hover:text-white"
                    >
                      {t("connexionIntervenant")}
                    </a>
                  </li>
                </ul>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/15 pt-6 text-xs sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} {p("droits")}
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href="/confidentialite" className="hover:text-white">
              {p("confidentialite")}
            </Link>
            <Link href="/conditions" className="hover:text-white">
              {p("conditions")}
            </Link>
            <Link href="/contact" className="hover:text-white">
              {t("contact")}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
