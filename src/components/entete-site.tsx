"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  IconChevronDown,
  IconMenu2,
  IconX,
} from "@tabler/icons-react";
import { Link, usePathname } from "@/i18n/navigation";
import { Logo } from "@/components/logo";
import { SelecteurLangue } from "@/components/selecteur-langue";
import { menuLocalise, LIENS_DIRECTS, INFORMATIONS, MEDIAS, RACCOURCIS } from "@/lib/menu";

const raccourci = "flex h-10 items-center gap-0.5 rounded-md px-1 transition-colors min-[380px]:px-2.5 hover:bg-white/15 focus-visible:bg-white/15 sm:px-3";
const menusBleus = [
  { ...MEDIAS, liens: [{ cle: "espaceMedias", href: MEDIAS.href }, ...MEDIAS.liens] },
  INFORMATIONS,
];

const boutonAction = "flex min-h-10 items-center justify-center rounded-md px-1.5 py-1 text-center text-xs font-semibold text-white transition sm:min-h-9 sm:px-4 sm:py-2 sm:text-sm";

export function EnteteSite() {
  const t = useTranslations("nav");
  const langue = useLocale();
  const MENU = menuLocalise(langue, t);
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

  const zoneOuverte = useRef<HTMLDivElement>(null);
  const boutonOuvert = useRef<HTMLButtonElement>(null);
  const menuBleuOuvert = menusBleus.some(({ cle }) =>
    sectionOuverte === cle || sectionOuverte === "survol-" + cle
  );

  useEffect(() => {
    if (!menuBleuOuvert) return;
    function fermerDehors(e: Event) {
      if (!zoneOuverte.current?.contains(e.target as Node)) setSectionOuverte(null);
    }
    function fermerClavier(e: KeyboardEvent) {
      if (e.key !== "Escape") return;
      if (zoneOuverte.current?.contains(document.activeElement)) boutonOuvert.current?.focus();
      setSectionOuverte(null);
    }
    document.addEventListener("pointerdown", fermerDehors);
    document.addEventListener("focusin", fermerDehors);
    document.addEventListener("keydown", fermerClavier);
    return () => {
      document.removeEventListener("pointerdown", fermerDehors);
      document.removeEventListener("focusin", fermerDehors);
      document.removeEventListener("keydown", fermerClavier);
    };
  }, [menuBleuOuvert]);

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
        onClick={() => { setSectionOuverte(null); setMobileOuvert(false); }}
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
      <div className="mx-auto flex max-w-7xl items-center gap-1 px-2 py-3 sm:gap-3 sm:px-4 sm:max-lg:[&>a>span]:hidden">
        <Logo />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <div className="flex gap-1 sm:gap-2">
            <Link href="/membre" onClick={() => setMobileOuvert(false)}
              className={`${boutonAction} bg-marine hover:bg-marine-clair`}>
              {t("devenezMembre")}
            </Link>
            <Link href="/dons" onClick={() => setMobileOuvert(false)}
              className={`${boutonAction} bg-urgence hover:bg-urgence/90`}>
              {t("dons")}
            </Link>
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
        <div className="relative mx-auto flex max-w-7xl items-center justify-end gap-0 px-1 text-xs font-medium min-[380px]:gap-1 min-[380px]:px-2 min-[420px]:text-sm sm:px-4">
          {menusBleus.map(({ cle, href, liens }) => {
            const survol = "survol-" + cle;
            const ouvert = sectionOuverte === cle || sectionOuverte === survol;
            const direct = cle === INFORMATIONS.cle;
            return (
              <div key={cle} ref={ouvert ? zoneOuverte : null}
                className="flex sm:relative"
                onPointerEnter={e => {
                  if (e.pointerType === "mouse" && !ouvert) setSectionOuverte(survol);
                }}
                onPointerLeave={e => {
                  if (e.pointerType === "mouse" && !e.currentTarget.contains(document.activeElement)) {
                    setSectionOuverte(valeur => valeur === survol || valeur === cle ? null : valeur);
                  }
                }}>
                <div className={raccourci + (ouvert ? " bg-white/15" : "")}>
                  {direct && (
                    <Link href={href} className="flex h-full items-center"
                      onClick={() => { setSectionOuverte(null); setMobileOuvert(false); }}>
                      {t(cle)}
                    </Link>
                  )}
                  <button ref={ouvert ? boutonOuvert : null} type="button"
                    className={direct ? "flex h-full w-5 items-center justify-center sm:w-6" : "flex h-full items-center gap-1"}
                    aria-label={t(cle)} aria-expanded={ouvert} aria-controls={"liens-" + cle}
                    onClick={() => {
                      setMobileOuvert(false);
                      setSectionOuverte(sectionOuverte === cle ? null : cle);
                    }}>
                    {!direct && t(cle)}
                    <IconChevronDown className="size-4" aria-hidden />
                  </button>
                </div>
                <div id={"liens-" + cle} hidden={!ouvert}
                  className="absolute right-2 top-full z-10 max-h-[calc(100dvh-124px)] w-64 max-w-[calc(100vw-1rem)] overflow-y-auto rounded-lg border border-border bg-surface p-2 text-sm text-foreground shadow-lg sm:right-auto sm:left-0">
                  {liens.map(lien => (
                    <Link key={lien.cle} href={lien.href}
                      className="block rounded-md px-3 py-2 hover:bg-surface-2 focus-visible:bg-surface-2"
                      onClick={() => { setSectionOuverte(null); setMobileOuvert(false); }}>
                      {t(lien.cle)}
                    </Link>
                  ))}
                </div>
              </div>
            );
          })}
          {RACCOURCIS.map(lien => (
            <LienMenu key={lien.cle} href={lien.href} className={raccourci}>
              {t(lien.cle)}
            </LienMenu>
          ))}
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
              onMouseLeave={() => setSectionOuverte(cle => cle === section.cle ? null : cle)}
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
            {MENU.filter((s) => s.liens.length > 0).map((section) => {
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
