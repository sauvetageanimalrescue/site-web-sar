// Mettre à false pour retirer la démonstration: menu désactivé et routes en 404.
export const BOUTIQUE_DEMO_ACTIVE = true;
export const CATEGORIES_DEMO = ["autocollants", "maison"] as const;
export const ANIMAUX_INSIGNES = ["bernache", "canard", "castor", "chat", "chien", "coyote", "ecureuil", "lapin", "marmotte", "mouette", "moufette", "opossum", "pigeon", "raton", "renard"] as const;
export const DUOS_MAL_AIMES = ["raton-moufette", "raton-opossum", "moufette-opossum", "mouette-pigeon"] as const;
type Produit = { id: string; categorie: string; prix: number | null; images: readonly string[]; ensemble?: boolean; insigne?: boolean; malaimes?: boolean };
export const PRODUITS_DEMO: readonly Produit[] = [
  { id: "ensemble-15-insignes-enfants", categorie: "autocollants", prix: 98, images: ["ensemble-insignes-pile.png", ...ANIMAUX_INSIGNES.map(animal => `insignes/${animal}.png`)], ensemble: true, insigne: true },
  ...ANIMAUX_INSIGNES.map(animal => ({ id: `insigne-enfants-${animal}`, categorie: "autocollants", prix: 8, images: [`insignes/${animal}.png`], insigne: true })),
  { id: "insigne-sar-socle-acrylique", categorie: "maison", prix: null, images: ["insigne-sar-socle-acrylique.png"] },
  ...DUOS_MAL_AIMES.map((duo, i) => ({ id: `escouade-mal-aimes-${duo}`, categorie: "autocollants", prix: null, images: [`mal-aimes/0${i + 1}.png`], malaimes: true })),
] as const;

// Groupes de découverte: oiseaux, compagnons/canidés, petits mammifères et faune urbaine.
const GROUPES_INSIGNES: readonly (readonly string[])[] = [
  ["bernache", "canard", "mouette", "pigeon"],
  ["chat", "chien", "coyote", "renard"],
  ["castor", "ecureuil", "lapin", "marmotte"],
  ["moufette", "opossum", "raton"],
];
export function produitsApparentes(id: string) {
  if (id.startsWith("escouade-mal-aimes-")) return PRODUITS_DEMO.filter(p => p.malaimes && p.id !== id);
  const animal = id.replace("insigne-enfants-", "");
  const proches = id === "ensemble-15-insignes-enfants" ? ["chat", "renard", "bernache"] : GROUPES_INSIGNES.find(g => g.includes(animal)) ?? [];
  return [...new Set([...proches, ...ANIMAUX_INSIGNES])]
    .map(a => PRODUITS_DEMO.find(p => p.id === `insigne-enfants-${a}`))
    .filter((p): p is Produit => Boolean(p && p.id !== id && !p.ensemble))
    .slice(0, 3);
}
