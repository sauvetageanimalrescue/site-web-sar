// Copies recadrées des photos originales et vidéos sans piste audio.
const sharp = require('sharp');
const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');
const sources = process.env.SOURCES_MEDIAS || 'C:/Users/eduss/Downloads';
const dossier = path.resolve('public/images/boutique-demo/exemples');
const ffmpeg = process.env.FFMPEG || path.resolve('tmp/media-tools/node_modules/ffmpeg-static/ffmpeg.exe');
const photos = [
  ['0128', 'enfants-main', 0, 550, 2268],
  ['0131', 'enfants-lave-vaisselle', 0, 1450, 3213],
  ['0133', 'enfants-cuisine', 0, 850, 2268],
  ['0134', 'mal-aimes-main', 0, 750, 2268],
  ['0136', 'mal-aimes-voiture', 500, 1600, 3000],
  ['0138', 'mal-aimes-detail', 200, 850, 2600],
];
(async()=>{
  fs.mkdirSync(dossier,{recursive:true});
  for(const [numero,nom,left,top,taille] of photos) await sharp(path.join(sources,`IMG_${numero}.JPG`)).rotate().extract({left,top,width:taille,height:taille}).resize(1200,1200).webp({quality:88}).toFile(path.join(dossier,`${nom}.webp`));
  for(const [numero,nom,y] of [['0129','enfants',360],['0135','mal-aimes',420]]) {
    const sortie=path.join(dossier,`${nom}-sans-son.mp4`);
    execFileSync(ffmpeg,['-y','-v','error','-i',path.join(sources,`IMG_${numero}.MOV`),'-map','0:v:0','-an','-map_metadata','-1','-vf',`crop=1080:1080:0:${y},scale=960:960`,'-c:v','libx264','-preset','medium','-crf','23','-pix_fmt','yuv420p','-movflags','+faststart',sortie],{stdio:'inherit'});
    execFileSync(ffmpeg,['-y','-v','error','-ss',nom==='enfants'?'7':'8','-i',sortie,'-frames:v','1',path.join(dossier,`${nom}-video.webp`)],{stdio:'inherit'});
  }
})().catch(e=>{console.error(e);process.exit(1)});
