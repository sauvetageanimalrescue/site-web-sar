"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { inscrireMedia } from "@/lib/inscription-medias";

const champs = [
  ["nom", "text", "name", 120],
  ["courriel", "email", "email", 254],
  ["telephone", "tel", "tel", 40],
  ["media", "text", "organization", 160],
] as const;

export function DiffusionMedias() {
  const t = useTranslations("medias");
  const [etat, action, attente] = useActionState(inscrireMedia, "");
  return (
    <div>
      <p className="mb-6 text-base leading-relaxed">{t("invitation")}</p>
      {etat !== "succes" && (
        <form action={action} className="grid gap-5 sm:grid-cols-2">
          <input type="text" name="site" hidden tabIndex={-1} autoComplete="off" />
          {champs.map(([nom, type, autoComplete, maxLength]) => (
            <label key={nom} className="min-w-0 font-semibold text-marine">
              {t(nom)}
              <input name={nom} type={type} autoComplete={autoComplete} maxLength={maxLength}
                required={nom !== "telephone"} pattern={nom === "telephone" ? "(?:[^0-9]*[0-9]){7,}[^0-9]*" : undefined}
                className="mt-2 block w-full rounded-md border border-marine/40 bg-white px-3 py-3 font-normal focus:outline-ciel" />
            </label>
          ))}
          <button disabled={attente} className="rounded-md bg-marine px-5 py-3 font-semibold text-white hover:bg-marine/90 disabled:opacity-60 sm:col-span-2 sm:justify-self-start">
            {attente ? t("attente") : t("inscrire")}
          </button>
        </form>
      )}
      <p role="status" className="mt-4 font-semibold">{etat && t(etat)}</p>
    </div>
  );
}
