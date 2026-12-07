// Retouche déterministe autorisée: seul l'aplat doré extérieur est remplacé.
// Une sélection connexe évite de recolorer un éventuel détail intérieur de même couleur.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const sharp = require('sharp');
const racine = path.resolve(__dirname, '..');
const dossier = path.join(racine, 'public/images/boutique-demo');
const animaux = ['bernache','canard','castor','chat','chien','coyote','ecureuil','lapin','marmotte','mouette','moufette','opossum','pigeon','raton','renard'];
const ancien = [190,164,17], nouveau = [228,190,18];
const empreinte = b => crypto.createHash('sha256').update(b).digest('hex');
(async () => {
  const cadrages = JSON.parse(fs.readFileSync(path.join(racine, 'src/lib/boutique-visuels.json'), 'utf8'));
  const rapport = [];
  const fichiers = [...animaux.map(a => [`insignes/${a}.png`, `visuels/insignes-jaune/${a}.png`]), ['autocollant-insigne-officiel-sar.png', 'visuels/insignes-jaune/officiel.png']];
  for (const [source, destination] of fichiers) {
    const original = fs.readFileSync(path.join(dossier, source));
    const { data, info } = await sharp(original).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.equal(info.channels, 4);
    const taille = info.width * info.height;
    const selection = new Uint8Array(taille), file = new Uint32Array(taille);
    const dore = p => data[p*4] === ancien[0] && data[p*4+1] === ancien[1] && data[p*4+2] === ancien[2] && data[p*4+3] > 0;
    let debut = 0, fin = 0, graine = -1;
    for (let p = 0; p < taille; p++) if (dore(p)) { graine = p; break; }
    assert(graine >= 0);
    selection[graine] = 1; file[fin++] = graine;
    const ajouter = p => { if (!selection[p] && dore(p)) { selection[p] = 1; file[fin++] = p; } };
    while (debut < fin) {
      const p = file[debut++], x = p % info.width;
      if (x > 0) ajouter(p-1);
      if (x < info.width-1) ajouter(p+1);
      if (p >= info.width) ajouter(p-info.width);
      if (p < taille-info.width) ajouter(p+info.width);
    }
    assert(fin > 500000 && fin < 1500000, `${source}: sélection inattendue ${fin}`);
    const resultat = Buffer.from(data);
    for (let p = 0; p < taille; p++) if (selection[p]) {
      resultat[p*4] = nouveau[0]; resultat[p*4+1] = nouveau[1]; resultat[p*4+2] = nouveau[2];
    }
    const cible = path.join(dossier, destination);
    fs.mkdirSync(path.dirname(cible), { recursive: true });
    await sharp(resultat, { raw: { width: info.width, height: info.height, channels: 4 } }).png().toFile(cible);
    const controle = await sharp(cible).raw().toBuffer();
    let modifications = 0;
    for (let p = 0; p < taille; p++) {
      assert.equal(controle[p*4+3], data[p*4+3], 'Transparence modifiée');
      for (let c = 0; c < 3; c++) assert.equal(controle[p*4+c], selection[p] ? nouveau[c] : data[p*4+c], 'Pixel hors contour modifié');
      if (selection[p]) modifications++;
    }
    assert(original.equals(fs.readFileSync(path.join(dossier, source))), 'Original modifié');
    cadrages[source].source = destination;
    rapport.push({ source, destination, ancien: '#BEA411', nouveau: '#E4BE12', pixelsModifies: modifications, pixelsHorsSelectionModifies: 0, alphaModifie: 0, originalSha256: empreinte(original), deriveSha256: empreinte(fs.readFileSync(cible)) });
    console.log(`${source}: ${modifications} pixels dorés; dessin et alpha identiques.`);
  }
  fs.writeFileSync(path.join(racine, 'src/lib/boutique-visuels.json'), JSON.stringify(cadrages, null, 2)+'\n');
  fs.mkdirSync(path.join(racine, 'docs'), { recursive: true });
  fs.writeFileSync(path.join(racine, 'docs/contours-insignes-verification.json'), JSON.stringify(rapport, null, 2)+'\n');
})().catch(e => { console.error(e); process.exit(1); });
