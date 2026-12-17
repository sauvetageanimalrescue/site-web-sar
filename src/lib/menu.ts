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
      { cle: "serie", href: "/serie-televisee" },
      { cle: "medias", href: "/medias" },
      { cle: "communiques", href: "/communiques-de-presse" },
      { cle: "revue", href: "/revue-de-presse" },
      { cle: "faq", href: "/foire-aux-questions" },
      { cle: "localisateurRefuges", href: "/localisateur-refuges" },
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
  {
    // La page regroupe les fiches sous forme de sujets consultables. Les
    // nouvelles fiches informatives et les fiches d'urgence y vivent au même
    // endroit, sans détour par un deuxième niveau de menu.
    cle: "fiches",
    href: "/informations",
    liens: [
      { cle: "animalAutoroute", href: "/informations/animal-autoroute" },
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

// Connexion : trois portes distinctes, parce que ce ne sont ni les mêmes
// personnes, ni les mêmes comptes, ni les mêmes bases de données. Les
// membres et les partenaires vivent dans le site public ; les intervenants
// dans le registre des missions, qui est une application séparée.
export const MENU_CONNEXION: SectionMenu = {
  cle: "connexion",
  liens: [
    // Les espaces membre et partenaire viendront quand leur authentification
    // sera en place ; inutile d'annoncer une porte qui ne s'ouvre pas.
    { cle: "connexionIntervenant", href: "https://sar-intranet.com" },
  ],
};
