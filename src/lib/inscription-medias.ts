"use server";

import { creerClientAdmin } from "@/lib/supabase/admin";
import { getLocale } from "next-intl/server";

export async function inscrireMedia(_: string, donnees: FormData): Promise<string> {
  const champ = (cle: string) => String(donnees.get(cle) ?? "").trim();
  if (champ("site")) return "succes";
  const nom = champ("nom");
  const courriel = champ("courriel").toLowerCase();
  const media = champ("media");
  const telephone = champ("telephone");
  if (!nom || nom.length > 120 || !media || media.length > 160 ||
      courriel.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(courriel) ||
      (telephone && (telephone.length > 40 || telephone.replace(/\D/g, "").length < 7))) {
    return "invalide";
  }
  try {
    const { error } = await creerClientAdmin().from("diffusion_medias").insert({
      nom, courriel, media, telephone: telephone || null, langue: await getLocale(),
    });
    // Une réinscription ne révèle ni ne modifie les coordonnées existantes.
    return !error || error.code === "23505" ? "succes" : "erreur";
  } catch {
    return "erreur";
  }
}
