const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{const base=process.argv[2]||'http://localhost:3003';const duos=['raton-moufette','raton-opossum','moufette-opossum','mouette-pigeon'];const b=await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
 try {const p=await b.newPage();for(const lang of ['fr','en','es']){const t=require(`../messages/${lang}.json`).boutiqueDemo;
  await p.goto(`${base}/${lang}/boutique/categorie/autocollants`);
  assert.equal(await p.locator('main a[href*="/produit/"]').count(),20);
  for(const [index,duo] of duos.entries()){const id=`escouade-mal-aimes-${duo}`;
   await p.goto(`${base}/${lang}/boutique/produit/${id}`);
   await p.getByRole('heading',{level:1,name:t.produits[id].nom,exact:true}).waitFor();
   assert.equal(await p.getByRole('button',{name:t.ajouter,exact:true}).count(),0);
   assert.equal(await p.locator('main select').count(),0);
   assert.equal(await p.locator('main').getByText(t.dimensionsMalAimes,{exact:true}).count(),1);
   assert(!/95 mm|estimée|estimated|estimado|échantillon|sample|muestra/.test(await p.locator('main').innerText()));
   for(const feature of t.caracteristiquesInsignes)assert.equal(await p.locator('main').getByText(feature,{exact:true}).count(),1);
   const img=p.locator('main img').first();assert(decodeURIComponent(await img.getAttribute('src')).includes(`mal-aimes/0${index+1}.png`));await img.evaluate(i=>i.decode());
   const related=p.locator('section[aria-labelledby="produits-apparentes"]');assert.equal(await related.locator('a').count(),3);
   assert.equal(await related.locator(`a[href$="/${id}"]`).count(),0);
   assert.equal(await related.getByText(t.prixAConfirmer,{exact:true}).count(),3);
   for(const width of [1280,390]){await p.setViewportSize({width,height:900});assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));if(lang==='fr'&&index===0)await p.screenshot({path:`tmp/mal-aimes-${width}.png`});}
  }
  await p.evaluate(duos=>sessionStorage.setItem('sar-panier-boutique',JSON.stringify(Object.fromEntries([...duos.map(d=>[`escouade-mal-aimes-${d}`,1]),['insigne-enfants-chat',1]]))),duos);
  await p.goto(`${base}/${lang}/boutique/panier`);await p.locator('main dd').filter({hasText:/11[,.]00/}).waitFor();assert.equal(await p.locator('main li').count(),1);
 }
 console.log('OK: 4 fiches FR/EN/ES, dimensions confirmées 120 × 96 mm, aucune mention estimation, caractéristiques, aucun achat, suggestions et panier préservé, mobile/ordinateur.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
