"use client";

import { useEffect, useState } from "react";
import { IconSun, IconMoon } from "@tabler/icons-react";
import { useTranslations } from "next-intl";

export function OptionsPied() {
  const p = useTranslations("pied");
  const [total, fixerTotal] = useState<number | null>(null);

  useEffect(() => {
    function synchroniser(e: StorageEvent) {
      if (e.key === "sar-theme") document.documentElement.dataset.theme = e.newValue ?? "clair";
    }
    let requete: AbortController | undefined;
    async function actualiser() {
      requete?.abort();
      if (document.hidden) return;
      const controle = new AbortController();
      requete = controle;
      try {
        const r = await fetch("/api/presence", {
          method: "POST", headers: { "X-SAR-Presence": "1" },
          signal: AbortSignal.any([controle.signal, AbortSignal.timeout(10000)]),
        });
        const nombre = r.ok ? (await r.json()).total : null;
        if (!controle.signal.aborted) fixerTotal(Number.isSafeInteger(nombre) ? nombre : null);
      } catch {
        if (!controle.signal.aborted) fixerTotal(null);
      }
    }
    actualiser();
    const minuterie = window.setInterval(actualiser, 25000);
    document.addEventListener("visibilitychange", actualiser);
    window.addEventListener("storage", synchroniser);
    return () => {
      requete?.abort();
      clearInterval(minuterie);
      document.removeEventListener("visibilitychange", actualiser);
      window.removeEventListener("storage", synchroniser);
    };
  }, []);

  function basculer() {
    const racine = document.documentElement;
    const theme = racine.dataset.theme === "sombre" ? "clair" : "sombre";
    racine.dataset.theme = theme;
    try { localStorage.setItem("sar-theme", theme); } catch { /* Stockage désactivé. */ }
  }

  return (
    <div className="mt-5 space-y-4 text-sm">
      <button type="button" onClick={basculer}
        className="rounded-md bg-white/10 px-3 py-2 font-medium transition-colors hover:bg-white/15">
        <span className="vers-sombre flex items-center gap-2"><IconMoon size={18} aria-hidden />{p("sombre")}</span>
        <span className="vers-clair flex items-center gap-2"><IconSun size={18} aria-hidden />{p("clair")}</span>
      </button>
      {total !== null && (
        <p className="flex items-center gap-2 tabular-nums" title={p("periode")}>
          <span className="size-2 shrink-0 rounded-full bg-green-400" aria-hidden />
          {p("enLigne", { total })}
        </p>
      )}
    </div>
  );
}
