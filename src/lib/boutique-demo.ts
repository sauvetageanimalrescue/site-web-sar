// Mettre à false pour retirer la démonstration: menu désactivé et routes en 404.
export const BOUTIQUE_DEMO_ACTIVE = true;
export const CATEGORIES_DEMO = ["autocollants", "chandails", "sacs"] as const;
export const ANIMAUX_INSIGNES = ["bernache", "canard", "castor", "chat", "chien", "coyote", "ecureuil", "lapin", "marmotte", "mouette", "moufette", "opossum", "pigeon", "raton", "renard"] as const;
type Produit = { id: string; categorie: string; prix: number | null; images: readonly string[]; ensemble?: boolean; insigne?: boolean };
export const PRODUITS_DEMO: readonly Produit[] = [
  { id: "ensemble-15-insignes-enfants", categorie: "autocollants", prix: 98, images: ANIMAUX_INSIGNES.map(animal => `insignes/${animal}.png`), ensemble: true, insigne: true },
  ...ANIMAUX_INSIGNES.map(animal => ({ id: `insigne-enfants-${animal}`, categorie: "autocollants", prix: 8, images: [`insignes/${animal}.png`], insigne: true })),
  { id: "autocollants-sar", categorie: "autocollants", prix: 8, images: ["autocollants.jpg"] },
  { id: "chandail-noir-sar", categorie: "chandails", prix: 32, images: ["chandail.jpg"] },
  { id: "sac-en-toile-sar", categorie: "sacs", prix: 25, images: ["sac-1.jpg", "sac-2.jpg", "sac-3.jpg"] },
] as const;
