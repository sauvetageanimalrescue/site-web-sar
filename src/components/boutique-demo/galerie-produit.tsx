"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ANIMAUX_INSIGNES, PRODUITS_DEMO } from "@/lib/boutique-demo";
import { VisuelProduit } from "./visuel-produit";

export function GalerieProduit({ produit }: { produit: typeof PRODUITS_DEMO[number] }) {
  const t = useTranslations("boutiqueDemo");
  const [vue, setVue] = useState(0);
  const titre = t(`produits.${produit.id}.nom`);
  const medias = [
    ...produit.images.map((fichier, i) => ({ fichier, video: "", libelle: fichier.startsWith("exemples/")
      ? t(`galerie.${fichier.slice(9, -5)}`)
      : produit.ensemble
      ? (i === 0 ? t("apercuEnsemble") : t(`produits.insigne-enfants-${ANIMAUX_INSIGNES[i - 1]}.nom`))
      : t("galerie.photo", { nom: titre, numero: i + 1 }) })),
    ...(produit.videos ?? []).map(v => ({ fichier: v.affiche, video: v.fichier, libelle: t(`galerie.${v.libelle}`) })),
  ];
  const media = medias[vue] ?? medias[0];
  return <div data-galerie-produit>
    {media.video ? <video key={media.video} data-video-produit controls playsInline muted autoPlay preload="none"
      poster={`/images/boutique-demo/${media.fichier}`} aria-label={media.libelle}
      className="aspect-square w-full rounded-lg bg-[#f3f3f3] object-contain" width={960} height={960}>
      <source src={`/images/boutique-demo/${media.video}`} type="video/mp4" />
      <a href={`/images/boutique-demo/${media.video}`}>{t("galerie.ouvrirVideo")}</a>
    </video> : <VisuelProduit fichier={media.fichier} alt={media.libelle} priority sizes="(max-width: 768px) 100vw, 50vw" />}
    {medias.length > 1 && <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
      {medias.map((m, i) => <button key={m.fichier} type="button" onClick={() => setVue(i)}
        aria-label={m.libelle} aria-pressed={vue === i}
        className={`relative overflow-hidden rounded-md border-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ciel ${vue === i ? "border-ciel" : "border-transparent"}`}>
        <VisuelProduit fichier={m.fichier} alt="" sizes="(max-width: 640px) 25vw, 96px" />
        {m.video && <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center"><span className="flex h-9 w-9 items-center justify-center rounded-full bg-marine/90 text-white">▶</span></span>}
      </button>)}
    </div>}
  </div>;
}
