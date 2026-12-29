// Arborescence du site. Les libellés sont des clés du namespace « nav » ;
// l'en-tête et le pied de page lisent tous les deux cette structure pour ne
// jamais diverger.

// href absent : le lien n'existe pas encore (page à venir), il s'affiche
// dans le menu mais ne mène nulle part.
import { BOUTIQUE_DEMO_ACTIVE, CATEGORIES_DEMO, CLE_MENU_CATEGORIE, categoriesBoutiqueTriees } from "@/lib/boutique-demo";

export type LienMenu = { cle: string; href?: string };
// Une section porte soit une liste de liens, qui devient un menu déroulant,
// soit une adresse, et elle est alors un lien direct dans la barre.
export type SectionMenu = { cle: string; liens: LienMenu[]; href?: string };

export const MENU: SectionMenu[] = [
  {
    cle: "organisation",
    liens: [
      { cle: "mission", href: "/mission" },
      { cle: "direction", href: "/direction" },
      { cle: "equipe", href: "/equipe" },
      { cle: "declarationPrimaute", href: "/declaration-de-primaute" },
      { cle: "territoire", href: "/territoire" },
      { cle: "statistiques", href: "/statistiques" },
      { cle: "missionsInternationales", href: "/missions-internationales" },
      { cle: "missionsNationales", href: "/missions-nationales" },
      { cle: "distinctions", href: "/distinctions" },
      { cle: "memoriam", href: "/in-memoriam" },
      { cle: "faq", href: "/foire-aux-questions" },
      { cle: "localisateurRefuges", href: "/localisateur-refuges" },
    ],
  },
  {
    cle: "contribuer",
    liens: [
      { cle: "membre", href: "/membre" },
      { cle: "dons", href: "/dons" },
      { cle: "loterie", href: "/loterie" },
      { cle: "partenariat", href: "/partenariat" },
      { cle: "stages", href: "/stages" },
      { cle: "recrutement", href: "/recrutement" },
    ],
  },
  {
    cle: "services",
    liens: [
      { cle: "secoursAnimalier", href: "/services/secours-animalier" },
      { cle: "sauvetageTechnique", href: "/services/sauvetage-technique" },
      { cle: "capture", href: "/services/capture" },
      { cle: "inspection", href: "/services/inspection" },
      { cle: "sinistres", href: "/services/sinistres" },
    ],
  },
  {
    // Les milieux desservis : pas encore de fiche par milieu, donc aucun
    // href pour l'instant. La section s'affiche déjà pour qu'Eric voie
    // l'ordre et la liste complète pendant qu'on écrit le reste.
    cle: "solutions",
    liens: [
      { cle: "municipalites" },
      { cle: "securitePublique" },
      { cle: "centrales311911" },
      { cle: "defenseNationale" },
      { cle: "servicesAnimaliers" },
      { cle: "hopitauxResidences" },
      { cle: "ecolesUniversites" },
      { cle: "transportCommun" },
      { cle: "aeroports" },
      { cle: "installationsPortuaires" },
      { cle: "entreprisesUsines" },
      { cle: "centresCommerciaux" },
      { cle: "parcsAttraction" },
      { cle: "toursCellulaires" },
      { cle: "telecommunications" },
      { cle: "cimetieres" },
    ],
  },
  {
    cle: "formations",
    liens: [
      // Ces formations sont conservées dans le site, mais ne sont pas
      // annoncées tant que leurs prochaines sessions ne sont pas prêtes.
      { cle: "isa" },
      { cle: "psa", href: "/formations/premiers-secours-animal" },
      { cle: "servicesUrgence" },
      { cle: "atelierPrimaire" },
      { cle: "atelierSecondaire" },
      { cle: "organiserFormation", href: "/formations/organiser-une-formation" },
    ],
  },
  ...(BOUTIQUE_DEMO_ACTIVE ? [{ cle: "boutique", liens: [
    { cle: "boutiqueTous", href: "/boutique" },
    ...CATEGORIES_DEMO.map(c => ({ cle: CLE_MENU_CATEGORIE[c], href: `/boutique/categorie/${c}` })),
  ] }] : []),
];

// Seule la boutique est alphabétique; les autres sections gardent leur ordre éditorial.
export function menuLocalise(langue: string, traduire: (cle: string) => string): SectionMenu[] {
  return MENU.map(section => section.cle !== "boutique" ? section : { ...section, liens: [
    { cle: "boutiqueTous", href: "/boutique" },
    ...categoriesBoutiqueTriees(langue, c => traduire(CLE_MENU_CATEGORIE[c])).map(c => ({ cle: CLE_MENU_CATEGORIE[c], href: `/boutique/categorie/${c}` })),
  ] });
}

// Liens de premier niveau, hors menus déroulants.
export const LIENS_DIRECTS: LienMenu[] = [
  ...(!BOUTIQUE_DEMO_ACTIVE ? [{ cle: "boutique" }] : []),
];

export const INFORMATIONS = {
  cle: "fiches",
  href: "/informations",
  liens: [
    { cle: "ficheSignaler", href: "/informations/signaler-un-animal-en-detresse" },
    { cle: "animalNeige", href: "/informations/animal-dans-la-neige" },
    { cle: "animalGlace", href: "/informations/animal-sur-la-glace" },
    { cle: "bernachesHiver", href: "/informations/bernaches-en-hiver" },
    { cle: "sauvagine", href: "/informations/bernaches-canards-oies" },
    { cle: "pelageFroid", href: "/informations/pelage-et-froid" },
    { cle: "animalPiscine", href: "/informations/animal-dans-une-piscine" },
    { cle: "animalAutoroute", href: "/informations/animal-autoroute" },
  ],
} satisfies SectionMenu;

export const MEDIAS = {
  cle: "medias",
  href: "/medias",
  liens: [
    { cle: "communiques", href: "/communiques-de-presse" },
    { cle: "revue", href: "/revue-de-presse" },
    { cle: "serie", href: "/serie-televisee" },
  ],
} satisfies SectionMenu;

export const RACCOURCIS: LienMenu[] = [
  { cle: "contact", href: "/contact" },
  { cle: "connexionIntervenant", href: "https://sar-intranet.com" },
];
