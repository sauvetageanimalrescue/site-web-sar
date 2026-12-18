"use client";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  IconArrowRight,
  IconChevronDown,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
import { SelecteurLangue } from "@/components/selecteur-langue";
import { menuLocalise, LIENS_DIRECTS, MENU_CONNEXION, type SectionMenu } from "@/lib/menu";

// Le menu Connexion se comporte comme les autres, mais il est rendu à la
// suite des liens directs pour rester le dernier avant le sélecteur de langue.

export function EnteteSite() {
  const t = useTranslations("nav");
  const langue = useLocale();
  const MENU = menuLocalise(langue, t);
  const SECTIONS_DEROULANTES: SectionMenu[] = [...MENU, MENU_CONNEXION];
  const chemin = usePathname();
  const [mobileOuvert, setMobileOuvert] = useState(false);
  const [sectionOuverte, setSectionOuverte] = useState<string | null>(null);
  // Sur mobile, les sections se replient : sans quoi la coquille dépasse la
  // hauteur de l'écran, et comme elle vit dans l'en-tête collée en haut, la
  // page ne peut jamais défiler jusqu'à son bas. Organisation reste ouverte
  // par défaut, comme première section du menu.
  const [sectionMobileOuverte, setSectionMobileOuverte] = useState<string | null>(
    MENU[0]?.cle ?? null,
  );

  const actif = (href: string) =>
    chemin === href || chemin.startsWith(`${href}/`);

  // Une destination hors du site ne passe pas par le Link de next-intl, qui
  // préfixerait la locale à l'URL absolue. Sans href, la page n'existe pas
  // encore : le libellé s'affiche, en retrait, mais ne mène nulle part.
  const LienMenu = ({
    href,
    className,
    children,
  }: {
    href?: string;
    className: string;
    children: React.ReactNode;
  }) => {
    if (!href) {
      return (
        <span className={`${className} cursor-default text-muted`}>
          {children}
        </span>
      );
    }
    return /^https?:\/\//.test(href) ? (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className={className}
        onClick={() => setSectionOuverte(null)}
      >
        {children}
      </a>
    ) : (
      <Link
        href={href}
        className={className}
        onClick={() => {
          setSectionOuverte(null);
          setMobileOuvert(false);
        }}
      >
        {children}
      </Link>
    );
  };

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/95 backdrop-blur">
      {/* Rangée blanche: logo, don, connexion, langue. Toujours là, peu
          importe la taille d'écran ; c'est la rangée du dessous, le menu, qui
          change de forme selon la place disponible. */}
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Logo />

        <div className="ml-auto flex items-center gap-2">
          <Link
            href="/dons"
            aria-label={t("dons")}
            className="flex items-center gap-2 rounded-md bg-urgence p-2.5 text-sm font-semibold text-white transition hover:bg-urgence/90 sm:px-4 sm:py-2"
          >
            <span>{t("dons")}</span>
          </Link>

          {/* Connexion : à côté du sélecteur de langue plutôt que dans le
              menu, elle mène ailleurs qu'aux pages du site (registre des
              missions). */}
          <div
            className="relative hidden lg:block"
            onMouseEnter={() => setSectionOuverte(MENU_CONNEXION.cle)}
            onMouseLeave={() => setSectionOuverte(null)}
          >
            <button
              type="button"
              aria-expanded={sectionOuverte === MENU_CONNEXION.cle}
              onClick={() =>
                setSectionOuverte(
                  sectionOuverte === MENU_CONNEXION.cle ? null : MENU_CONNEXION.cle,
                )
              }
              className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-foreground transition hover:bg-surface-2"
            >
              {t(MENU_CONNEXION.cle)}
              <IconChevronDown className="size-4 text-muted" aria-hidden />
            </button>
            {sectionOuverte === MENU_CONNEXION.cle && (
              <div className="absolute right-0 top-full w-64 rounded-lg border border-border bg-surface p-2 shadow-lg">
                {MENU_CONNEXION.liens.map((lien) => (
                  <LienMenu
                    key={lien.cle}
                    href={lien.href}
                    className="block rounded-md px-3 py-2 text-sm text-foreground transition hover:bg-surface-2"
                  >
                    {t(lien.cle)}
                  </LienMenu>
                ))}
              </div>
            )}
          </div>

          <SelecteurLangue />

          <button
            type="button"
            onClick={() => setMobileOuvert((v) => !v)}
            aria-expanded={mobileOuvert}
            aria-label={mobileOuvert ? t("fermer") : t("menu")}
            className="rounded-md p-2 text-marine transition hover:bg-surface-2 lg:hidden"
          >
            {mobileOuvert ? (
              <IconX className="size-6" aria-hidden />
            ) : (
              <IconMenu2 className="size-6" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <nav aria-label={t("raccourcis")} className="border-t border-marine bg-marine text-white">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 text-xs font-medium sm:gap-6 sm:text-sm">
          <LienMenu href="/medias" className="flex h-10 items-center hover:text-lime">
            {t("medias")}
          </LienMenu>
          <LienMenu href="/contact" className="flex h-10 items-center hover:text-lime">
            {t("contact")}
          </LienMenu>
          <LienMenu href="/membre" className="ml-auto flex h-10 items-center gap-1.5 font-semibold text-lime hover:underline">
            {t("membre")}
            <IconArrowRight className="size-4" aria-hidden />
          </LienMenu>
        </div>
      </nav>

      {/* Rangée grise: la racine du menu, visible en entier sur un écran
          assez large. En dessous du seuil, elle disparaît complètement, le
          hamburger de la rangée du haut prend le relais. */}
      <nav
        className="hidden border-t border-border bg-surface-2 lg:block"
        aria-label={t("menu")}
      >
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4">
          {MENU.map((section) =>
            section.href && section.liens.length === 0 ? (
              <Link
                key={section.cle}
                href={section.href}
                className={`rounded-md px-3 py-2.5 text-sm font-medium transition hover:bg-surface ${
                  actif(section.href) ? "text-marine" : "text-foreground"
                }`}
              >
                {t(section.cle)}
              </Link>
            ) : (
            <div
              key={section.cle}
              className="relative"
              onMouseEnter={() => setSectionOuverte(section.cle)}
              onMouseLeave={() => setSectionOuverte(null)}
            >
              <div className="flex items-center rounded-md transition hover:bg-surface">
                {section.href ? (
                  <Link
                    href={section.href}
                    className={`px-3 py-2.5 text-sm font-medium transition ${
                      actif(section.href) ? "text-marine" : "text-foreground"
                    }`}
                    onClick={() => setSectionOuverte(null)}
                  >
                    {t(section.cle)}
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-expanded={sectionOuverte === section.cle}
                    onClick={() =>
                      setSectionOuverte(
                        sectionOuverte === section.cle ? null : section.cle,
                      )
                    }
                    className="px-3 py-2.5 text-sm font-medium text-foreground"
                  >
                    {t(section.cle)}
                  </button>
                )}
                <button
                  type="button"
                  aria-label={t(section.cle)}
                  aria-expanded={sectionOuverte === section.cle}
                  onClick={() =>
                    setSectionOuverte(
                      sectionOuverte === section.cle ? null : section.cle,
                    )
                  }
                  className="-ml-2 p-2.5 text-muted"
                >
                  <IconChevronDown className="size-4" aria-hidden />
                </button>
              </div>
              {sectionOuverte === section.cle && (
                <div className="absolute left-0 top-full max-h-[calc(100dvh-164px)] w-64 overflow-y-auto rounded-lg border border-border bg-surface p-2 shadow-lg">
                  {section.liens.map((lien) => (
                    <LienMenu
                      key={lien.cle}
                      href={lien.href}
                      className={`block rounded-md px-3 py-2 text-sm transition hover:bg-surface-2 ${
                        lien.href && actif(lien.href)
                          ? "font-semibold text-marine"
                          : "text-foreground"
                      }`}
                    >
                      {t(lien.cle)}
                    </LienMenu>
                  ))}
                </div>
              )}
            </div>
            ),
          )}

          {LIENS_DIRECTS.map((lien) => (
            <LienMenu
              key={lien.cle}
              href={lien.href}
              className={`rounded-md px-3 py-2.5 text-sm font-medium transition hover:bg-surface ${
                lien.href && actif(lien.href) ? "text-marine" : "text-foreground"
              }`}
            >
              {t(lien.cle)}
            </LienMenu>
          ))}
        </div>
      </nav>

      {mobileOuvert && (
        <nav
          className="max-h-[calc(100dvh-110px)] sm:max-h-[calc(100dvh-122px)] overflow-y-auto border-t border-border bg-surface lg:hidden"
          aria-label={t("menu")}
        >
          <div className="mx-auto max-w-7xl px-4 py-3">
            {SECTIONS_DEROULANTES.filter((s) => s.liens.length > 0).map((section) => {
              const ouverte = sectionMobileOuverte === section.cle;
              return (
                <div key={section.cle} className="border-t border-border py-2">
                  <div className="flex items-center justify-between">
                    {section.href ? (
                      <Link
                        href={section.href}
                        onClick={() => setMobileOuvert(false)}
                        className="px-1 py-1 font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-ciel"
                      >
                        {t(section.cle)}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setSectionMobileOuverte(ouverte ? null : section.cle)}
                        aria-expanded={ouverte}
                        className="px-1 py-1 text-left font-[family-name:var(--font-titre)] text-sm font-semibold uppercase tracking-wider text-ciel"
                      >
                        {t(section.cle)}
                      </button>
                    )}
                    <button
                      type="button"
                      aria-label={t(section.cle)}
                      onClick={() => setSectionMobileOuverte(ouverte ? null : section.cle)}
                      aria-expanded={ouverte}
                      className="p-1 text-ciel"
                    >
                      <IconChevronDown
                        className={`size-4 shrink-0 transition ${ouverte ? "rotate-180" : ""}`}
                        aria-hidden
                      />
                    </button>
                  </div>
                  {ouverte && (
                    <div className="mt-1">
                      {section.liens.map((lien) => (
                        <LienMenu
                          key={lien.cle}
                          href={lien.href}
                          className="block rounded-md px-1 py-2 text-sm text-foreground"
                        >
                          {t(lien.cle)}
                        </LienMenu>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
            <div className="border-t border-border py-2">
              {[...MENU.filter((s) => s.href).map((s) => ({ cle: s.cle, href: s.href })), ...LIENS_DIRECTS].map((lien) => (
                <LienMenu
                  key={lien.cle}
                  href={lien.href}
                  className="block rounded-md px-1 py-2 text-sm font-medium text-foreground"
                >
                  {t(lien.cle)}
                </LienMenu>
              ))}
            </div>
          </div>
        </nav>
      )}
    </header>
  );
}
