import type { Fiche } from "./types";

// Ordre d'affichage sur la page d'index. Les situations les plus fréquentes
// en premier: ce sont celles qui remplissent la ligne de signalement.
export const FICHES: Fiche[] = [
  {
    slug: "signaler-un-animal-en-detresse",
    categorie: "general",
    urgence: "moderee",
    image: "/images/fiche-signaler-un-animal-en-detresse.webp",
    especes: [],
  },
  {
    slug: "animal-dans-la-neige",
    categorie: "faune-urbaine",
    urgence: "moderee",
    image: "/images/fiche-animal-dans-la-neige.webp",
    especes: [],
  },
  {
    slug: "animal-sur-la-glace",
    categorie: "general",
    urgence: "moderee",
    image: "/images/fiche-animal-sur-la-glace.webp",
    especes: [],
  },
  {
    slug: "bernaches-en-hiver",
    categorie: "oiseaux",
    urgence: "faible",
    image: "/images/fiche-bernaches-en-hiver.webp",
    especes: [],
  },
  {
    slug: "bernaches-canards-oies",
    categorie: "oiseaux",
    urgence: "moderee",
    image: "/images/fiche-bernache-aile-tombante.webp",
    especes: [],
  },
  {
    slug: "pelage-et-froid",
    categorie: "general",
    urgence: "faible",
    image: "/images/fiche-pelage-et-froid.webp",
    especes: [],
  },
  {
    slug: "animal-dans-une-piscine",
    categorie: "faune-urbaine",
    urgence: "urgente",
    image: "/images/fiche-animal-dans-une-piscine.webp",
    especes: [],
  },
  {
    slug: "animal-autoroute",
    categorie: "general",
    urgence: "urgente",
    image: "/images/fiche-animal-autoroute.webp",
    especes: [],
  },
];

// Hors ligne en attendant la refonte. Seul FICHES alimente les pages publiques et le plan du site.
export const FICHES_A_REFAIRE: Fiche[] = [
  {
    slug: "chat-dans-un-arbre",
    categorie: "domestique",
    urgence: "moderee",
    image: "/images/hero-accueil.jpg",
    especes: ["11"],
  },
  {
    slug: "chatons-errants",
    categorie: "domestique",
    urgence: "moderee",
    image: "/images/recrutement.jpg",
    especes: ["11"],
  },
  {
    slug: "raton-laveur-dans-le-grenier",
    categorie: "faune-urbaine",
    urgence: "faible",
    image: "/images/territoire.jpg",
    especes: ["22"],
  },
  {
    slug: "oiseau-blesse",
    categorie: "oiseaux",
    urgence: "urgente",
    image: "/images/formations.jpg",
    especes: ["40", "49", "96"],
  },
  {
    slug: "canetons-dans-une-grille-degout",
    categorie: "oiseaux",
    urgence: "urgente",
    image: "/images/stages.jpg",
    especes: ["41", "42"],
  },
  {
    slug: "chauve-souris-dans-la-maison",
    categorie: "faune-urbaine",
    urgence: "urgente",
    image: "/images/services-urgence.png",
    especes: ["98"],
  },
];

export function trouverFiche(slug: string): Fiche | undefined {
  return FICHES.find((f) => f.slug === slug);
}
