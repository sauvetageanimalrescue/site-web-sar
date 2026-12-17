"use client";

import Image from "next/image";
import { useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";

type Media = {
  type: "photo" | "video";
  legende: string;
  original: string;
  vignette: string;
  apercu: string;
};

export function GaleriePresse({ fichiers }: { fichiers: Media[] }) {
  const t = useTranslations("medias");
  const idLegende = useId();
  const fenetre = useRef<HTMLDialogElement>(null);
  const [selection, choisir] = useState<Media | null>(null);

  return <>
    <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3">
      {fichiers.map(f => (
        <li key={f.original}>
          <button type="button" aria-haspopup="dialog"
            aria-label={t(f.type === "video" ? "lireVideo" : "agrandir", { legende: f.legende })}
            className="group block w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ciel"
            onClick={() => {
              choisir(f);
              fenetre.current?.showModal();
            }}>
            <span className="relative block aspect-square overflow-hidden rounded-lg bg-marine">
              <Image src={f.vignette} alt="" fill sizes="(max-width: 640px) 45vw, 208px"
                className="object-cover transition-transform group-hover:scale-105" />
              {f.type === "video" && <span aria-hidden className="absolute inset-0 grid place-items-center">
                <span className="grid size-11 place-items-center rounded-full bg-marine/90 text-white">▶</span>
              </span>}
            </span>
            <span className="mt-2 block text-sm leading-snug text-marine">{f.legende}</span>
          </button>
        </li>
      ))}
    </ul>
    <dialog ref={fenetre} aria-labelledby={idLegende}
      className="fixed inset-0 m-auto max-h-[95dvh] w-[95vw] max-w-5xl rounded-xl bg-marine text-white backdrop:bg-black/80"
      onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}
      onClose={() => choisir(null)}>
      <div className="p-4">
        <div className="mb-3 flex justify-end">
          <button type="button" className="rounded-md px-3 py-2 font-semibold hover:underline"
            onClick={() => fenetre.current?.close()}>{t("fermer")} ×</button>
        </div>
        {selection && <>
          {selection.type === "video" ? (
            <video controls playsInline autoPlay src={selection.apercu} aria-label={selection.legende}
              className="mx-auto max-h-[60dvh] w-full object-contain" />
          ) : (
            <div className="relative h-[60dvh]">
              <Image src={selection.apercu} fill sizes="(max-width: 1024px) 95vw, 1024px"
                className="object-contain" alt={selection.legende} />
            </div>
          )}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <p id={idLegende} className="flex-auto sm:flex-1">{selection.legende}</p>
            <a href={selection.original} download className="rounded-md bg-lime px-5 py-3 font-semibold text-marine">
              {t(selection.type === "video" ? "telechargerVideo" : "telechargerPhoto")}
            </a>
          </div>
        </>}
      </div>
    </dialog>
  </>;
}
