// Recadrages explicites des prises de vue réelles, sans retouche du produit.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const dossier = path.resolve('public/images/boutique-demo/socle');
fs.mkdirSync(dossier, { recursive: true });
const sources = process.env.SOURCES_MEDIAS || 'C:/Users/eduss/Downloads';
const ffmpeg = process.env.FFMPEG || path.resolve('tmp/media-tools/node_modules/ffmpeg-static/ffmpeg.exe');
const photos = [
  ['0124', 'principal', 476, 1714, 2285],
  ['0122', 'profil', 35, 1285, 3142],
  ['0121', 'face', 35, 1380, 3142],
  ['0120', 'face-detail', 35, 1380, 3142],
  ['0125', 'sapin', 302, 1109, 1949],
];
(async () => {
  for (const [numero, nom, left, top, taille] of photos) {
    await sharp(path.join(sources, `IMG_${numero}.JPG`)).rotate()
      .extract({left, top, width:taille, height:taille}).resize(1200,1200)
      .webp({quality:88}).toFile(path.join(dossier, `${nom}.webp`));
  }
  for (const [numero, nom, filtre] of [
    ['0123','presentation','crop=1080:1600:0:160,pad=1600:1600:260:0:color=0xf3f3f3,scale=960:960'],
    ['0126','suspension','crop=900:900:120:570,scale=960:960'],
  ]) {
    const sortie=path.join(dossier, `${nom}.mp4`);
    execFileSync(ffmpeg,['-y','-v','error','-i',path.join(sources,`IMG_${numero}.MOV`),'-map','0:v:0','-map','0:a:0?','-map_metadata','-1','-vf',filtre,'-c:v','libx264','-preset','medium','-crf','23','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',sortie],{stdio:'inherit'});
    execFileSync(ffmpeg,['-y','-v','error','-i',sortie,'-frames:v','1',path.join(dossier,`${nom}.webp`)],{stdio:'inherit'});
  }
  console.log('Cinq photos et deux vidéos carrées créées; originaux préservés.');
})().catch(e=>{console.error(e);process.exit(1)});
