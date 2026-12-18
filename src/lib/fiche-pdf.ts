import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { TexteFiche } from "@/contenu/fiches";

type Libelles = Record<"fiche" | "faire" | "eviter" | "appeler" | "sources" | "telephone", string>;

export async function genererFiche(f: TexteFiche, langue: string, t: Libelles) {
  const doc = await PDFDocument.create();
  doc.setTitle(f.titre);
  doc.setLanguage(langue);
  doc.setAuthor("Sauvetage Animal Rescue");
  const normal = await doc.embedFont(StandardFonts.Helvetica);
  const gras = await doc.embedFont(StandardFonts.HelveticaBold);
  const marine = rgb(0.04, 0.16, 0.25);
  const bleu = rgb(0.06, 0.36, 0.52);
  const nouvellePage = () => {
    const feuille = doc.addPage([612, 792]);
    feuille.drawText("SAUVETAGE ANIMAL RESCUE", { x: 44, y: 748, font: gras, size: 11, color: marine });
    feuille.drawText(t.fiche + "   /   " + langue.toUpperCase(), { x: 417, y: 748, font: normal, size: 10, color: bleu });
    feuille.drawLine({ start: { x: 44, y: 735 }, end: { x: 568, y: 735 }, thickness: 2, color: bleu });
    return feuille;
  };
  let page = nouvellePage();
  let y = 709;

  function bloc(texte: string, taille = 11, titre = false) {
    const police = titre ? gras : normal;
    const lignes: string[] = [];
    let ligne = "";
    for (const mot of texte.replace(/[‑−]/g, "-").split(/\s+/)) {
      const suite = ligne ? ligne + " " + mot : mot;
      if (police.widthOfTextAtSize(suite, taille) <= 523) {
        ligne = suite;
        continue;
      }
      if (ligne) lignes.push(ligne);
      ligne = "";
      for (const lettre of mot) {
        if (police.widthOfTextAtSize(ligne + lettre, taille) > 523) {
          lignes.push(ligne);
          ligne = "";
        }
        ligne += lettre;
      }
    }
    if (ligne) lignes.push(ligne);
    const pas = taille * 1.35;
    if (titre && y < 709) y -= 6;
    if (y - (lignes.length - 1) * pas < (titre ? 99 : 56) && lignes.length * pas < 626) {
      page = nouvellePage();
      y = 709;
    }
    for (const valeur of lignes) {
      if (y < 56) {
        page = nouvellePage();
        y = 709;
      }
      page.drawText(valeur, { x: 44, y, font: police, size: taille, color: titre && taille < 20 ? bleu : marine });
      y -= pas;
    }
    y -= 6;
  }

  function liste(titre: string, lignes: string[]) {
    if (!lignes.length) return;
    bloc(titre, 15, true);
    for (const ligne of lignes) bloc("•  " + ligne);
  }

  bloc(f.titre, 22, true);
  bloc(f.resume, 12);
  for (const texte of f.intro) bloc(texte);
  liste(t.faire, f.faire);
  liste(t.eviter, f.eviter);
  if (f.contact) {
    bloc(f.contact.titre, 15, true);
    if (f.contact.texte) bloc(f.contact.texte);
    for (const ligne of f.contact.lignes) bloc(ligne);
    for (const action of f.contact.actions) bloc(action.libelle);
  }
  for (const section of f.sections ?? []) {
    bloc(section.titre, 15, true);
    for (const texte of section.texte) bloc(texte);
  }
  if (!f.sources) {
    bloc(f.question, 15, true);
    bloc(f.reponse);
  }
  if (!f.contact) liste(t.appeler, f.appeler);
  if (f.sources?.length) {
    bloc(t.sources, 15, true);
    for (const source of f.sources) bloc(source.libelle + "   " + source.href, 9);
  }
  doc.getPages().forEach((feuille, index) => {
    feuille.drawText("sar.quebec    /    " + t.telephone, { x: 44, y: 29, size: 10, font: normal, color: marine });
    feuille.drawText(`${index + 1} / ${doc.getPageCount()}`, { x: 530, y: 29, size: 10, font: gras, color: marine });
  });
  return doc.save();
}
