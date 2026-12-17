import type { Locale } from "@/i18n/routing";
import decembre from "./2026001.json";

type Communique = {
  id: string;
  date: string;
  contenu: Record<Locale, { titre: string; date: string; texte: string[] }>;
  fichiers: { nom: string; libelle: Record<Locale, string> }[];
};

const dossiers: Communique[] = [
  { id: "2026001", date: "2026-12-17", contenu: decembre, fichiers: [] },
];

export const communiques = dossiers.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
export function numero(id: string) {
  return id.slice(0, 4) + "-" + id.slice(4);
}
