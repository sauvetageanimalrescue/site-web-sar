import type { Locale } from "@/i18n/routing";
import decembre from "./2026001.json";

type Communique = {
  id: string;
  date: string;
  contenu: Record<Locale, { titre: string; date: string; texte: string[] }>;
  fichiers: {
    type: "photo" | "video";
    enTete?: "portrait" | "paysage";
    nom: string;
    vignette: string;
    apercu?: string;
    legende: Record<Locale, string>;
  }[];
};

// Sans choix explicite, la première photo du dossier sert de fond dans les trois langues.
export function photoEnTete(fichiers: Communique["fichiers"]) {
  const photos = fichiers.filter(f => f.type === "photo");
  return photos.find(f => f.enTete) ?? photos[0];
}

const dossiers: Communique[] = [
  {
    id: "2026001",
    date: "2026-12-17",
    contenu: decembre,
    fichiers: [
      {
        type: "video",
        nom: "bernache-blessee.mp4",
        vignette: "bernache-blessee.webp",
        legende: {
          fr: "Une bernache du Canada blessée ne peut pas suivre son groupe en migration vers le sud.",
          en: "An injured Canada goose cannot follow its flock as it migrates south.",
          es: "Un ganso de Canadá herido no puede seguir a su bandada en la migración hacia el sur.",
        },
      },
      {
        type: "photo",
        nom: "bernache-signalement.jpeg",
        enTete: "portrait",
        vignette: "bernache-signalement.webp",
        legende: {
          fr: "Des citoyens ont envoyé cette photo à notre équipe pour signaler une bernache du Canada blessée.",
          en: "Residents sent our team this photo to report an injured Canada goose.",
          es: "Unos vecinos enviaron esta foto a nuestro equipo para avisarnos de que había un ganso de Canadá herido.",
        },
      },
      {
        type: "photo",
        nom: "ecureuil-piscine.jpeg",
        vignette: "ecureuil-piscine.webp",
        legende: {
          fr: "Un écureuil s’est réfugié sur un objet flottant dans une piscine en attendant les secours.",
          en: "A squirrel took refuge on a floating object in a swimming pool while awaiting rescue.",
          es: "Una ardilla se refugió en un objeto que flotaba en una piscina mientras esperaba el rescate.",
        },
      },
      {
        type: "photo",
        nom: "capture-ecole.jpeg",
        vignette: "capture-ecole.webp",
        legende: {
          fr: "Une intervenante de Sauvetage Animal Rescue capture au filet une chauve-souris sur le mur de briques d’une école primaire.",
          en: "A Sauvetage Animal Rescue responder uses a net to catch a bat on the brick wall of an elementary school.",
          es: "Una rescatista de Sauvetage Animal Rescue captura con una red a un murciélago en la pared de ladrillo de una escuela primaria.",
        },
      },
      {
        type: "photo",
        nom: "chauve-souris.jpeg",
        vignette: "chauve-souris.webp",
        legende: {
          fr: "La chauve-souris déploie ses ailes après sa capture à l’école primaire.",
          en: "The bat spreads its wings after being caught at the elementary school.",
          es: "El murciélago despliega las alas tras su captura en la escuela primaria.",
        },
      },
      {
        type: "video",
        nom: "ecureuil-foyer.mp4",
        vignette: "ecureuil-foyer.webp",
        legende: {
          fr: "Un écureuil est descendu dans un foyer par une cheminée dont le chapeau laissait passer les animaux. Ces appels sont fréquents aux premiers froids.",
          en: "A squirrel got past the chimney cap and climbed down into a fireplace. We often get calls like this when cold weather sets in.",
          es: "Una ardilla pasó por el sombrerete de la chimenea y bajó hasta el hogar. Recibimos muchas llamadas de este tipo cuando empieza el frío.",
        },
      },
      {
        type: "video",
        nom: "lapin-cloture.mp4",
        vignette: "lapin-cloture.webp",
        legende: {
          fr: "Un lapin à queue blanche s’est coincé dans une clôture. Ces lapins restent actifs en décembre.",
          en: "An eastern cottontail got stuck in a fence. These rabbits remain active in December.",
          es: "Un conejo de cola blanca quedó atrapado en una cerca. Estos conejos siguen activos en diciembre.",
        },
      },
      {
        type: "video",
        nom: "capture-bernache.mp4",
        vignette: "capture-bernache.webp",
        legende: {
          fr: "Une intervenante capture une bernache blessée au bord de l’eau. L’oiseau a ensuite été transporté au refuge Lobadanaki.",
          en: "A responder catches an injured Canada goose at the water’s edge. The bird was then taken to Refuge Lobadanaki.",
          es: "Una rescatista captura a un ganso de Canadá herido a la orilla del agua. Después, el ave fue trasladada al refugio Lobadanaki.",
        },
      },
      {
        type: "video",
        nom: "raton-repos.mp4",
        vignette: "raton-repos.webp",
        legende: {
          fr: "Un raton laveur dort en boule dans les feuilles en plein jour. Aux premiers froids, ce comportement suscite de nombreux appels.",
          en: "A raccoon sleeps curled up in the leaves in broad daylight. This behaviour prompts many calls when cold weather sets in.",
          es: "Un mapache duerme acurrucado entre las hojas en pleno día. Cuando empieza el frío, este comportamiento genera muchas llamadas.",
        },
      },
    ],
  },
];

export const communiques = dossiers.sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
export function numero(id: string) {
  return id.slice(0, 4) + "-" + id.slice(4);
}
