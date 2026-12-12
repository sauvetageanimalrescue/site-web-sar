// Mettre à false pour retirer la démonstration: menu désactivé et routes en 404.
export const BOUTIQUE_DEMO_ACTIVE = true;
export const CATEGORIES_DEMO = ["autocollants", "bureau", "enfants", "epinglettes", "maison", "voiture"] as const;
export const CLE_MENU_CATEGORIE = { autocollants: "boutiqueAutocollants", bureau: "boutiqueBureau", enfants: "boutiqueEnfants", epinglettes: "boutiqueEpinglettes", maison: "boutiqueMaison", voiture: "boutiqueVoiture" } as const;
export function categoriesBoutiqueTriees(langue: string, libelle: (categorie: typeof CATEGORIES_DEMO[number]) => string) {
  const comparaison = new Intl.Collator(langue, { sensitivity: "base" });
  return [...CATEGORIES_DEMO].sort((a, b) => comparaison.compare(libelle(a), libelle(b)));
}
export const ANIMAUX_INSIGNES = ["bernache", "canard", "castor", "chat", "chien", "coyote", "ecureuil", "lapin", "marmotte", "mouette", "moufette", "opossum", "pigeon", "raton", "renard"] as const;
export const DUOS_MAL_AIMES = ["raton-moufette", "raton-opossum", "moufette-opossum", "mouette-pigeon"] as const;
const PHOTOS_ENFANTS = ["exemples/enfants-main.webp", "exemples/enfants-lave-vaisselle.webp", "exemples/enfants-cuisine.webp"];
const VIDEO_ENFANTS = [{ fichier: "exemples/enfants-sans-son.mp4", affiche: "exemples/enfants-video.webp", libelle: "videoEnfants" }];
const PHOTOS_MAL_AIMES = ["exemples/mal-aimes-main.webp", "exemples/mal-aimes-voiture.webp", "exemples/mal-aimes-detail.webp"];
const VIDEO_MAL_AIMES = [{ fichier: "exemples/mal-aimes-sans-son.mp4", affiche: "exemples/mal-aimes-video.webp", libelle: "videoMalAimes" }];

type Produit = { id: string; categories: readonly string[]; prix: number | null; images: readonly string[]; videos?: readonly { fichier: string; affiche: string; libelle: string }[]; enVente: boolean; ensemble?: boolean; insigne?: boolean; malaimes?: boolean };
export const PRODUITS_DEMO: readonly Produit[] = [
  { id: "ensemble-15-insignes-enfants", categories: ["autocollants", "enfants"], prix: 98, enVente: true, images: ["ensemble-insignes-pile.png", ...ANIMAUX_INSIGNES.map(animal => `insignes/${animal}.png`), ...PHOTOS_ENFANTS], videos: VIDEO_ENFANTS, ensemble: true, insigne: true },
  ...ANIMAUX_INSIGNES.map(animal => ({ id: `insigne-enfants-${animal}`, categories: ["autocollants", "enfants"], prix: 8, enVente: true, images: [`insignes/${animal}.png`, ...PHOTOS_ENFANTS], videos: VIDEO_ENFANTS, insigne: true })),
  { id: "insigne-sar-socle-acrylique", categories: ["maison", "bureau"], prix: 14, enVente: true, images: ["socle/principal.webp", "socle/profil.webp", "socle/face.webp", "socle/sapin.webp"], videos: [{ fichier: "socle/presentation-carree-sans-son.mp4", affiche: "socle/presentation-carree.webp", libelle: "presentation" }, { fichier: "socle/suspension-sans-son.mp4", affiche: "socle/suspension.webp", libelle: "suspension" }] },
  ...DUOS_MAL_AIMES.map((duo, i) => ({ id: `escouade-mal-aimes-${duo}`, categories: ["autocollants"], prix: 10, enVente: true, images: [`mal-aimes/0${i + 1}.png`, ...PHOTOS_MAL_AIMES], videos: VIDEO_MAL_AIMES, malaimes: true })),
  { id: "epinglette-sar-acrylique", categories: ["epinglettes"], prix: 8, enVente: true, images: ["epinglette-sar-acrylique.png"] },
  { id: "autocollant-insigne-officiel-sar", categories: ["autocollants"], prix: 8, enVente: true, images: ["autocollant-insigne-officiel-sar.png"] },
  { id: "autocollant-pare-chocs-faune-petit", categories: ["voiture", "autocollants"], prix: 12, enVente: true, images: ["pare-chocs-faune-petit.png"] },
  { id: "autocollant-pare-chocs-faune-grand", categories: ["voiture", "autocollants"], prix: 15, enVente: true, images: ["pare-chocs-faune-grand.png"] },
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
