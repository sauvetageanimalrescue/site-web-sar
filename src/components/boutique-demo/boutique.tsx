"use client";

import { createContext, useContext, useState, useRef, useEffect, type ReactNode } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { Section } from "@/components/ui";
import { ANIMAUX_INSIGNES, CATEGORIES_DEMO, PRODUITS_DEMO, produitsApparentes } from "@/lib/boutique-demo";

type Panier = Record<string, number>;
const Contexte = createContext<{ panier: Panier; charge: boolean; modifier: (id: string, quantite: number) => void; vider: () => void } | null>(null);
const FORMAT_BOUTON = "inline-flex min-h-11 sm:min-h-9 items-center justify-center rounded-md border px-2.5 py-1.5 text-sm leading-5 font-semibold text-center transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ciel";
const BOUTON = `${FORMAT_BOUTON} border-transparent bg-ciel text-white hover:bg-marine disabled:opacity-50`;
const LIEN = `${FORMAT_BOUTON} border-border text-marine hover:bg-surface-2`;

export function ContexteBoutiqueDemo({ children, persister = false }: { children: ReactNode; persister?: boolean }) {
  // La caisse conserve le panier dans cet onglet, sans données personnelles.
  const [panier, setPanier] = useState<Panier>({});
  const [charge, setCharge] = useState(false);
  useEffect(() => {
    if (persister) {
      try {
        const ancien = JSON.parse(sessionStorage.getItem("sar-panier-boutique") ?? "{}");
        const propre: Panier = {};
        for (const p of PRODUITS_DEMO) if (p.enVente && p.prix !== null && Number.isInteger(ancien?.[p.id]) && ancien[p.id] > 0 && ancien[p.id] <= 99) propre[p.id] = ancien[p.id];
        setPanier(propre);
      } catch { /* Le panier reste utilisable si le stockage est désactivé. */ }
    }
    setCharge(true);
  }, [persister]);
  useEffect(() => {
    if (persister && charge) {
      try { sessionStorage.setItem("sar-panier-boutique", JSON.stringify(panier)); } catch { /* Stockage facultatif. */ }
    }
  }, [panier, persister, charge]);
  function modifier(id: string, quantite: number) {
    if (!PRODUITS_DEMO.some(p => p.id === id && p.enVente && p.prix !== null)) return;
    setPanier(ancien => ({ ...ancien, [id]: Math.max(0, Math.min(99, Math.trunc(quantite) || 0)) }));
  }
  return <Contexte.Provider value={{ panier, charge, modifier, vider: () => setPanier({}) }}>{children}</Contexte.Provider>;
}

export function BoutiqueDemo({ route, mode = "simulation" }: { route: string; mode?: "simulation" | "test" | "live" }) {
  const t = useTranslations("boutiqueDemo");
  const locale = useLocale();
  const router = useRouter();
  const contexte = useContext(Contexte);
  if (!contexte) throw new Error("Contexte de démonstration absent");
  const { panier, modifier, vider } = contexte;
  const [quantite, setQuantite] = useState(1);
  const [vue, setVue] = useState(0);
  const [ajoute, setAjoute] = useState(false);
  const [termine, setTermine] = useState(false);
  const [attentePaiement, setAttentePaiement] = useState(false);
  const [erreurPaiement, setErreurPaiement] = useState(false);
  const tentative = useRef({ panier: "", demande: "" });
  const paiementActif = mode !== "simulation";
  const libelle = (cle: string) => t(paiementActif ? `paiement.${cle}` : cle);
  const produit = PRODUITS_DEMO.find(p => route === `produit/${p.id}`);
  const categorie = route.startsWith("categorie/") ? route.split("/")[1] : "";
  const lignes = PRODUITS_DEMO.filter((p): p is typeof p & { prix: number } => p.prix !== null && panier[p.id] > 0);
  const nombre = lignes.reduce((s, p) => s + panier[p.id], 0);
  const total = lignes.reduce((s, p) => s + panier[p.id] * p.prix, 0);
  const prix = (valeur: number | null) => valeur === null ? t("prixAConfirmer") : new Intl.NumberFormat(locale, { style: "currency", currency: "CAD", currencyDisplay: "code" }).format(valeur);
  const caisse = route === "caisse";
  const commande = caisse || route === "panier";
  const titre = produit ? t(`produits.${produit.id}.nom`) : commande ? libelle(caisse ? "caisse" : "panier") : t(categorie ? `categories.${categorie}` : "tous");
  const contientIndisponible = lignes.some(p => !p.enVente);

  async function payer() {
    if (attentePaiement || contientIndisponible || !lignes.length) return;
    setAttentePaiement(true);
    setErreurPaiement(false);
    const articles = lignes.map(p => ({ id: p.id, quantite: panier[p.id] }));
    const contenu = JSON.stringify(articles);
    if (tentative.current.panier !== contenu) tentative.current = { panier: contenu, demande: crypto.randomUUID() };
    try {
      const reponse = await fetch("/api/boutique/checkout", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ demande: tentative.current.demande, langue: locale, lignes: articles }) });
      const resultat = await reponse.json();
      if (resultat.erreur === "commande_expiree" || resultat.erreur === "commande_incompatible") tentative.current = { panier: "", demande: "" };
      if (!reponse.ok || typeof resultat.url !== "string") throw new Error("paiement");
      const destination = new URL(resultat.url);
      if (destination.protocol !== "https:" || destination.hostname !== "checkout.stripe.com") throw new Error("destination");
      window.location.assign(destination.href);
    } catch { setErreurPaiement(true); setAttentePaiement(false); }
  }

  return <Section largeur="pleine">
    <nav aria-label={t("navigation")} className="mb-6 flex flex-wrap items-center gap-2">
      <Link href="/boutique" className={LIEN}>{t("tous")}</Link>
      {CATEGORIES_DEMO.map(c => <Link key={c} href={`/boutique/categorie/${c}`} aria-current={categorie === c ? "page" : undefined} className={LIEN}>{t(`categories.${c}`)}</Link>)}
      <Link href="/boutique/panier" className={BOUTON}>{t("panierNombre", { nombre })}</Link>
    </nav>
    {mode === "test" && <p className="mb-4 font-bold">{t("paiement.modeTest")}</p>}

    {produit ? <div className="grid items-start gap-8 md:grid-cols-2">
      <div>
        {produit.imagePetite ? <div className="flex aspect-square items-center justify-center"><Image src={`/images/boutique-demo/${produit.images[0]}`} alt={titre} width={188} height={203} priority className="h-auto w-[188px] max-w-full" sizes="188px" /></div> : <Image src={`/images/boutique-demo/${produit.images[vue]}`} alt={produit.ensemble && vue > 0 ? t(`produits.insigne-enfants-${ANIMAUX_INSIGNES[vue - 1]}.nom`) : titre} width={800} height={800} priority className="aspect-square w-full rounded-lg object-contain" sizes="(max-width: 768px) 100vw, 50vw" />}
        {produit.images.length > 1 && <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">{produit.images.map((f, i) => <button key={f} type="button" onClick={() => setVue(i)} aria-label={i === 0 ? t("apercuEnsemble") : t(`produits.insigne-enfants-${ANIMAUX_INSIGNES[i - 1]}.nom`)} aria-pressed={vue === i} className={`overflow-hidden rounded-md border-2 ${vue === i ? "border-ciel" : "border-transparent"}`}><Image src={`/images/boutique-demo/${f}`} alt="" width={96} height={96} className="aspect-square w-full object-contain" /></button>)}</div>}
      </div>
      <div className="space-y-5">
        <p className="text-sm font-semibold text-muted">{t(produit.malaimes ? "collectionMalAimes" : produit.insigne ? "collection" : `categories.${produit.categorie}`)}</p>
        <h1 className="font-[family-name:var(--font-titre)] text-3xl font-bold text-marine sm:text-4xl">{titre}</h1>
        <p className="text-2xl font-semibold">{prix(produit.prix)}</p>
        <p className="paragraphe">{t(`produits.${produit.id}.description`)}</p>
        {produit.ensemble && <div>
          <h2 className="mb-3 text-lg font-semibold text-marine">{t("modelesInclus")}</h2>
          <ul className="list-disc space-y-1 pl-5">{ANIMAUX_INSIGNES.map(animal => <li key={animal}><Link href={`/boutique/produit/insigne-enfants-${animal}`} className="text-ciel underline">{t(`animaux.${animal}`)}</Link></li>)}</ul>
        </div>}
        {(produit.insigne || produit.malaimes) && <div>
          <h2 className="mb-3 text-lg font-semibold text-marine">{t("caracteristiquesTitre")}</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>{t(produit.malaimes ? "dimensionsMalAimes" : produit.ensemble ? "hauteurEnsemble" : "hauteurInsigne")}</li>
            {(t.raw("caracteristiquesInsignes") as string[]).map(texte => <li key={texte}>{texte}</li>)}
          </ul>
        </div>}
        <p className="text-sm text-muted">{produit.prix === null ? t("achatIndisponible") : libelle("insigneAvis")}</p>
        {produit.enVente && produit.prix !== null && <>
        <label className="flex items-center gap-3">{t("quantite")}<select aria-label={t("quantite")} value={quantite} onChange={e => { setQuantite(Number(e.target.value)); setAjoute(false); }} className="rounded-md border border-border bg-white p-3">{[1,2,3,4,5].map(n => <option key={n} value={n}>{n}</option>)}</select></label>
        <div className="flex flex-wrap gap-3">
          <button type="button" className={BOUTON} onClick={() => { modifier(produit.id, (panier[produit.id] || 0) + quantite); setAjoute(true); }}>{t("ajouter")}</button>
          <button type="button" className={LIEN} onClick={() => { modifier(produit.id, (panier[produit.id] || 0) + quantite); router.push("/boutique/caisse"); }}>{libelle("allerCaisse")}</button>
        </div>
        <p role="status" className="text-marine">{ajoute ? libelle("ajoute") : ""}</p></>}
      </div>
    </div> : commande ? <div className="max-w-2xl">
      <h1 className="mb-6 font-[family-name:var(--font-titre)] text-3xl font-bold text-marine">{titre}</h1>
      {termine ? <div role="status" className="space-y-4"><h2 className="text-xl font-semibold">{t("termine")}</h2><p className="paragraphe">{t("aucuneCommande")}</p><Link href="/boutique" className={BOUTON}>{t("continuer")}</Link></div> : <>
        {!lignes.length ? <p>{libelle("vide")}</p> : <>
          <ul className="divide-y divide-border">{lignes.map(p => <li key={p.id} className="flex flex-wrap items-center justify-between gap-4 py-5">
            <div className="flex min-w-0 items-center gap-3"><Image src={`/images/boutique-demo/${p.images[0]}`} alt="" width={48} height={56} sizes="48px" loading="eager" className="h-14 w-12 shrink-0 rounded object-contain" /><div className="min-w-0"><Link href={`/boutique/produit/${p.id}`} className="font-semibold text-marine underline">{t(`produits.${p.id}.nom`)}</Link><p className="mt-1">{panier[p.id]} × {prix(p.prix)} = {prix(panier[p.id] * p.prix)}</p></div></div>
            {!caisse && <div className="flex items-center gap-3"><label className="text-sm">{t("quantite")}<input aria-label={t("quantiteProduit", { nom: t(`produits.${p.id}.nom`) })} type="number" min={0} max={99} value={panier[p.id]} onChange={e => modifier(p.id, Number(e.target.value))} className="ml-2 w-20 rounded-md border border-border p-2" /></label><button type="button" className="text-sm text-ciel underline" onClick={() => modifier(p.id, 0)}>{t("retirer")}</button></div>}
          </li>)}</ul>
          {paiementActif ? <>
            <dl className="mt-6 grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 gap-y-3 text-base">
              <dt>{t("paiement.total")}</dt>
              <dd className="text-right whitespace-nowrap tabular-nums">{prix(total)}</dd>
              <dt>{t("paiement.expedition")}</dt>
              <dd className="text-right whitespace-nowrap tabular-nums">{prix(3)}</dd>
              <dt className="border-t border-border pt-3 font-bold">{t("paiement.avantTaxes")}</dt>
              <dd className="border-t border-border pt-3 text-right font-bold whitespace-nowrap tabular-nums">{prix(total + 3)}</dd>
            </dl>
            <p className="mt-2 mb-5 text-xs leading-relaxed text-muted">{t("paiement.noteTaxes")}</p>
            {contientIndisponible && <p role="alert" className="mb-4 text-red-700">{t("paiement.exemplesRefuses")}</p>}
            {erreurPaiement && <p role="alert" className="mb-4 text-red-700">{t("paiement.erreur")}</p>}
            <div className="flex flex-wrap items-center gap-2">
              <button type="button" className={BOUTON} disabled={contientIndisponible || attentePaiement} onClick={payer}>{t(attentePaiement ? "paiement.attente" : "paiement.payer")}</button>
              <Link href="/boutique" className={LIEN}>{t("continuer")}</Link>
            </div>
          </> : <>
            <p className="my-6 text-xl font-semibold">{libelle("total")}: {prix(total)}</p>
            <p className="mb-5 text-sm text-muted">{t("simulation")}</p>
            <div className="flex flex-wrap gap-3">{caisse ? <><button type="button" className={BOUTON} onClick={() => { vider(); setTermine(true); }}>{t("simuler")}</button><Link href="/boutique/panier" className={LIEN}>{t("panier")}</Link></> : <><Link href="/boutique/caisse" className={BOUTON}>{t("allerCaisse")}</Link><button type="button" className={LIEN} onClick={vider}>{t("vider")}</button></>}</div>
          </>}
        </>}
        {(!paiementActif || !lignes.length) && <Link href="/boutique" className={`${LIEN} mt-6`}>{t("continuer")}</Link>}
      </>}
    </div> : <>
      <h1 className="mb-7 font-[family-name:var(--font-titre)] text-3xl font-bold text-marine sm:text-4xl">{titre}</h1>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {PRODUITS_DEMO.filter(p => !categorie || p.categorie === categorie).map(p => <Link key={p.id} href={`/boutique/produit/${p.id}`} className="group overflow-hidden rounded-lg border border-border bg-white">
          {p.imagePetite ? <div className="flex aspect-square items-center justify-center"><Image src={`/images/boutique-demo/${p.images[0]}`} alt={t(`produits.${p.id}.nom`)} width={188} height={203} className="h-auto w-[188px] max-w-full" sizes="188px" /></div> : <Image src={`/images/boutique-demo/${p.images[0]}`} alt={t(`produits.${p.id}.nom`)} width={800} height={800} className="aspect-square w-full object-contain" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />}
          <div className="space-y-2 p-5"><p className="text-sm text-muted">{t(p.malaimes ? "collectionMalAimes" : p.insigne ? "collection" : `categories.${p.categorie}`)}</p><h2 className="text-xl font-semibold text-marine group-hover:underline">{t(`produits.${p.id}.nom`)}</h2><p>{prix(p.prix)}</p><p className="text-xs text-muted">{p.prix === null ? t("achatIndisponible") : libelle("insigneAvis")}</p></div>
        </Link>)}
      </div>
    </>}
    {(produit?.insigne || produit?.malaimes) && <section aria-labelledby="produits-apparentes" className="mt-12 border-t border-border pt-8">
      <h2 id="produits-apparentes" className="mb-6 text-xl font-semibold text-marine">{t("produitsApparentes")}</h2>
      <div className="grid gap-4 sm:grid-cols-3">{produitsApparentes(produit.id).map(p => <Link key={p.id} href={`/boutique/produit/${p.id}`} className="flex items-center gap-4 rounded-lg border border-border bg-white p-3 hover:border-ciel sm:block">
        <Image src={`/images/boutique-demo/${p.images[0]}`} alt="" width={240} height={240} className="h-24 w-20 shrink-0 object-contain sm:h-44 sm:w-full" sizes="(max-width: 640px) 80px, 240px" />
        <div className="space-y-1 sm:mt-3"><h3 className="font-semibold text-marine">{t(`produits.${p.id}.nom`)}</h3><p>{prix(p.prix)}</p></div>
      </Link>)}</div>
    </section>}
  </Section>;
}

export function ViderPanierConfirme() {
  const contexte = useContext(Contexte);
  const fait = useRef(false);
  useEffect(() => { if (!fait.current && contexte?.charge) { fait.current = true; contexte.vider(); } }, [contexte]);
  return null;
}
