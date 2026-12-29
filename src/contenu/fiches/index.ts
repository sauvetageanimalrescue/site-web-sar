import type { Locale } from "@/i18n/routing";
import type { CatalogueFiches, TexteFiche } from "./types";
import { FICHES_FR } from "./fr";
import { FICHES_EN } from "./en";
import { FICHES_ES } from "./es";

import sauvagineFr from "./bernaches-canards-oies-fr.json";
import signalerFr from "./signaler-un-animal-en-detresse-fr.json";
import glaceFr from "./animal-sur-la-glace-fr.json";
import bernachesFr from "./bernaches-en-hiver-fr.json";
import neigeFr from "./animal-dans-la-neige-fr.json";
import froidFr from "./pelage-et-froid-fr.json";
import sauvagineEn from "./bernaches-canards-oies-en.json";
import signalerEn from "./signaler-un-animal-en-detresse-en.json";
import glaceEn from "./animal-sur-la-glace-en.json";
import bernachesEn from "./bernaches-en-hiver-en.json";
import neigeEn from "./animal-dans-la-neige-en.json";
import froidEn from "./pelage-et-froid-en.json";
import sauvagineEs from "./bernaches-canards-oies-es.json";
import signalerEs from "./signaler-un-animal-en-detresse-es.json";
import glaceEs from "./animal-sur-la-glace-es.json";
import bernachesEs from "./bernaches-en-hiver-es.json";
import neigeEs from "./animal-dans-la-neige-es.json";
import froidEs from "./pelage-et-froid-es.json";
import routeFr from "./animal-autoroute-fr.json";
import piscineFr from "./animal-dans-une-piscine-fr.json";
import routeEn from "./animal-autoroute-en.json";
import piscineEn from "./animal-dans-une-piscine-en.json";
import routeEs from "./animal-autoroute-es.json";
import piscineEs from "./animal-dans-une-piscine-es.json";

function editoriale({ titre, resume, sections }: typeof froidFr | typeof piscineFr): TexteFiche {
  return {
    titre, resume, editorial: sections, question: titre, reponse: resume,
    intro: [], faire: [], eviter: [], appeler: [],
  };
}

const CATALOGUES: Record<Locale, CatalogueFiches> = {
  fr: { ...FICHES_FR, "signaler-un-animal-en-detresse": editoriale(signalerFr), "animal-dans-la-neige": editoriale(neigeFr), "animal-sur-la-glace": editoriale(glaceFr), "bernaches-en-hiver": editoriale(bernachesFr), "bernaches-canards-oies": editoriale(sauvagineFr), "animal-autoroute": editoriale(routeFr), "pelage-et-froid": editoriale(froidFr), "animal-dans-une-piscine": editoriale(piscineFr) },
  en: { ...FICHES_EN, "signaler-un-animal-en-detresse": editoriale(signalerEn), "animal-dans-la-neige": editoriale(neigeEn), "animal-sur-la-glace": editoriale(glaceEn), "bernaches-en-hiver": editoriale(bernachesEn), "bernaches-canards-oies": editoriale(sauvagineEn), "animal-autoroute": editoriale(routeEn), "pelage-et-froid": editoriale(froidEn), "animal-dans-une-piscine": editoriale(piscineEn) },
  es: { ...FICHES_ES, "signaler-un-animal-en-detresse": editoriale(signalerEs), "animal-dans-la-neige": editoriale(neigeEs), "animal-sur-la-glace": editoriale(glaceEs), "bernaches-en-hiver": editoriale(bernachesEs), "bernaches-canards-oies": editoriale(sauvagineEs), "animal-autoroute": editoriale(routeEs), "pelage-et-froid": editoriale(froidEs), "animal-dans-une-piscine": editoriale(piscineEs) },
};

export { FICHES, trouverFiche } from "./registre";
export type { Fiche, TexteFiche, CategorieFiche, Urgence } from "./types";

// Repli sur le français quand une fiche n'est pas encore traduite: mieux vaut
// une page lisible dans une autre langue qu'une erreur 404, et le repli reste
// visible dans le code plutôt que caché derrière une traduction automatique.
export function texteFiche(slug: string, locale: Locale): TexteFiche | null {
  return CATALOGUES[locale][slug]?? FICHES_FR[slug]?? null;
}

export function ficheEstTraduite(slug: string, locale: Locale): boolean {
  return Boolean(CATALOGUES[locale][slug]);
}
