const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
 const base = process.argv[2] || 'http://localhost:3003';
 const id = 'insigne-sar-socle-acrylique';
 const browser = await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
 try {
  for (const locale of ['fr','en','es']) {
   const page = await browser.newPage();
   const t = require(`../messages/${locale}.json`).boutiqueDemo;
   await page.goto(`${base}/${locale}/boutique`);
   assert.equal(await page.locator(`main a[href$="/produit/${id}"]`).count(),1);
   const links = await page.locator('main nav a').allTextContents();
   assert.deepEqual(links.slice(0,3),[t.tous,t.categories.autocollants,t.categories.maison]);
   assert.equal(await page.locator('footer a[href$="/categorie/maison"]').count(),1);
   await page.goto(`${base}/${locale}/boutique/categorie/maison`);
   assert.equal(await page.locator('main a[href*="/produit/"]').count(),1);
   await page.locator(`main a[href$="/produit/${id}"]`).click();
   await page.waitForURL(`**/${locale}/boutique/produit/${id}`);
   await page.getByRole('heading',{level:1,name:t.produits[id].nom,exact:true}).waitFor();
   assert.equal(await page.locator('main').getByText(t.prixAConfirmer,{exact:true}).count(),1);
   assert.equal(await page.getByRole('button',{name:t.ajouter,exact:true}).count(),0);
   assert.equal(await page.locator('main select').count(),0);
   assert((await page.locator('main').innerText()).includes('76 × 102 mm'));
   assert(!(await page.locator('main').innerText()).includes(t.fictif));
   await page.locator('main img').first().evaluate(i=>i.decode());
   for (const width of [1280,390]) {
    await page.setViewportSize({width,height:900});
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(locale==='fr') await page.screenshot({path:`tmp/socle-${width}.png`});
   }
   await page.evaluate(id=>sessionStorage.setItem('sar-panier-boutique',JSON.stringify({[id]:1,'insigne-enfants-chat':1})),id);
   await page.goto(`${base}/${locale}/boutique/panier`);
   await page.locator('main dd').filter({hasText:/11[,.]00/}).waitFor();
   assert.equal(await page.locator('main li').count(),1);
   assert(!await page.evaluate(id=>id in JSON.parse(sessionStorage.getItem('sar-panier-boutique')),id));
   await page.close();
  }
  console.log('OK: Maison/Home/Hogar, fiche et image, prix à confirmer sans achat, dimensions, mobile, panier nettoyé et autocollants préservés.');
 } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exit(1)});
