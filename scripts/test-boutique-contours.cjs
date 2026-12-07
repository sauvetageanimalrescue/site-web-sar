const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),sharp=require('sharp');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
const rapport=require('../docs/contours-insignes-verification.json');
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{
 const base=process.argv[2]||'http://localhost:3003';
 const b=await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
 try{
 const p=await b.newPage({viewport:{width:1300,height:950}});
 await p.goto(base+'/fr/boutique/categorie/autocollants');
 for(const r of rapport){
  const id=r.source.startsWith('insignes/')?'insigne-enfants-'+r.source.split('/')[1].replace('.png',''):'autocollant-insigne-officiel-sar';
  const img=p.locator(`main a[href$="/produit/${id}"] img`).first();
  await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());
  const url=await img.evaluate(i=>i.currentSrc);assert(url.includes(encodeURIComponent(r.destination)),id);
  const res=await fetch(base+'/images/boutique-demo/'+r.destination);assert(res.ok);
  assert.equal(sha(Buffer.from(await res.arrayBuffer())),r.deriveSha256,'Actif servi différent: '+id);
  const optimise=await fetch(url);assert(optimise.ok);
  const{data,info}=await sharp(Buffer.from(await optimise.arrayBuffer())).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  let jaune=0;for(let i=0;i<data.length;i+=info.channels)if(data[i+3]>240&&Math.abs(data[i]-228)<12&&Math.abs(data[i+1]-190)<12&&Math.abs(data[i+2]-18)<12)jaune++;
  assert(jaune>500,'Jaune corrigé absent de l’image optimisée: '+id);
  await p.goto(base+'/fr/boutique/produit/'+id);
  const fiche=p.locator('main [data-visuel-produit] img').first();await fiche.evaluate(i=>i.decode());assert((await fiche.evaluate(i=>i.currentSrc)).includes(encodeURIComponent(r.destination)));
  await p.goto(base+'/fr/boutique/categorie/autocollants');
 }
 for(const fichier of ['ensemble-insignes-pile.png','visuels/ensemble-insignes-pile.png']){
  const res=await fetch(base+'/images/boutique-demo/'+fichier);assert(res.ok);assert.equal(sha(Buffer.from(await res.arrayBuffer())),sha(fs.readFileSync('public/images/boutique-demo/'+fichier)));
 }
 await p.goto(base+'/fr/boutique/categorie/enfants');await p.locator('main [data-visuel-produit]').first().scrollIntoViewIfNeeded();await p.locator('main img').evaluateAll(es=>Promise.all(es.slice(0,3).map(i=>i.decode())));await p.screenshot({path:'tmp/contours-catalogue-apres.png'});
 for(const width of [1280,390]){await p.setViewportSize({width,height:900});await p.goto(base+'/fr/boutique/produit/autocollant-insigne-officiel-sar');const v=p.locator('main [data-visuel-produit]').first();await v.locator('img').evaluate(i=>i.decode());assert.equal(await v.evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(243, 243, 243)');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));await v.screenshot({path:`tmp/contours-officiel-${width}.png`});}
 console.log('OK: 16 actifs servis conformes aux empreintes; jaune vérifié dans les images optimisées; catalogue et 16 fiches utilisent les dérivés; pile inchangée; fond gris et mobile conservés.');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)});
