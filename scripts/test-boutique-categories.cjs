const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE||'playwright');
(async()=>{
 const base=process.argv[2]||'http://localhost:3003';
 const b=await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
 const categories=['autocollants','bureau','enfants','epinglettes','maison','voiture'];
 const id='insigne-sar-socle-acrylique';
 try{for(const lang of ['fr','en','es']){
  const j=require(`../messages/${lang}.json`),t=j.boutiqueDemo;
  const p=await b.newPage({viewport:{width:1280,height:900}});
  await p.goto(`${base}/${lang}/boutique`);
  assert.equal(await p.locator('main a[href*="/produit/"]').count(),25);
  assert.equal(await p.locator(`main a[href$="/produit/${id}"]`).count(),1);
  const ordonnees=[...categories].sort((a,b)=>t.categories[a].localeCompare(t.categories[b],lang,{sensitivity:'base'}));
  if(lang==='fr')assert.deepEqual(ordonnees,categories);
  const expected=[`/${lang}/boutique`,...ordonnees.map(c=>`/${lang}/boutique/categorie/${c}`)];
  assert.deepEqual(await p.locator('main nav a').evaluateAll(es=>es.slice(0,7).map(e=>e.getAttribute('href'))),expected);
  assert.equal(await p.locator('main nav a').last().getAttribute('href'),`/${lang}/boutique/panier`);
  assert.deepEqual(await p.locator('footer a[href*="/boutique"]').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),expected);
  await p.locator('header').getByRole('button',{name:j.nav.boutique,exact:true}).first().hover();
  assert.deepEqual(await p.locator('header a[href*="/boutique"]').evaluateAll(es=>es.map(e=>e.getAttribute('href'))),expected);
  await p.goto(`${base}/${lang}/boutique/categorie/enfants`);
  await p.getByRole('heading',{level:1,name:t.categories.enfants,exact:true}).waitFor();
  const enfants=await p.locator('main a[href*="/produit/"]').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
  assert.equal(enfants.length,16);assert.equal(new Set(enfants).size,16);
  assert(enfants.every(h=>h.includes('/insigne-enfants-')||h.endsWith('/ensemble-15-insignes-enfants')));
  await p.goto(`${base}/${lang}/boutique/categorie/autocollants`);
  const autocollants=await p.locator('main a[href*="/produit/"]').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
  assert.equal(autocollants.length,23);assert(enfants.every(h=>autocollants.includes(h)));
  for(const c of ['maison','bureau']){
   await p.goto(`${base}/${lang}/boutique/categorie/${c}`);
   await p.getByRole('heading',{level:1,name:t.categories[c],exact:true}).waitFor();
   assert.equal(await p.locator('main a[href*="/produit/"]').count(),1);
   await p.locator(`main a[href$="/produit/${id}"]`).click();
   await p.waitForURL(`**/${lang}/boutique/produit/${id}`);
   assert((await p.locator('main').innerText()).includes(`${t.categories.maison} · ${t.categories.bureau}`));
   await p.getByRole('button',{name:t.ajouter,exact:true}).click();
  }
  await p.goto(`${base}/${lang}/boutique/panier`);
  await p.locator('main dd').filter({hasText:/31[,.]00/}).waitFor();
  assert.equal(await p.locator('main li').count(),1);
  let body;await p.route('**/api/boutique/checkout',r=>{body=r.request().postDataJSON();return r.fulfill({status:503,contentType:'application/json',body:'{"erreur":"indisponible"}'});});
  await p.getByRole('button',{name:t.paiement.payer,exact:true}).click();await p.locator('main').getByRole('alert').waitFor();
  assert.deepEqual(body.lignes,[{id,quantite:2}]);
  await p.goto(`${base}/${lang}/boutique/categorie/voiture`);
  await p.getByRole('heading',{level:1,name:t.categories.voiture,exact:true}).waitFor();
  assert.equal(await p.locator('main a[href*="/produit/"]').count(),2);
  assert.equal(await p.locator('main').getByText(t.categorieVide,{exact:true}).count(),0);
  await p.setViewportSize({width:390,height:844});
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await p.locator('header').getByRole('button',{name:j.nav.menu,exact:true}).click();
  await p.locator('header button:visible').filter({hasText:j.nav.boutique}).first().click();
  const mobiles=p.locator('header a[href*="/boutique"]:visible');
  assert.deepEqual(await mobiles.evaluateAll(es=>es.map(e=>e.getAttribute('href'))),expected);
  if(lang==='fr')await p.screenshot({path:'tmp/categories-boutique-mobile.png'});
  await p.close();
 }console.log('OK FR/EN/ES: ordre alphabétique localisé identique dans menus ordinateur/mobile/pied et boutique; Enfants 16 articles aussi dans Autocollants; Panier distinct; Maison/Bureau fiche et panier uniques; aucun paiement.');}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
