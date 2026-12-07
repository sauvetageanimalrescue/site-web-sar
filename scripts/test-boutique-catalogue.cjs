const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
 const base = process.argv[2] || 'http://localhost:3003';
 const browser = await chromium.launch({ executablePath: process.env.EDGE_EXECUTABLE, headless: true });
 try {
  const page = await browser.newPage();
  for (const locale of ['fr', 'en', 'es']) {
   const t = require(`../messages/${locale}.json`).boutiqueDemo;
   await page.goto(`${base}/${locale}/boutique`);
   assert.equal(await page.locator('main a[href*="/produit/"]').count(), 25);
   assert.equal(await page.locator('a[href*="categorie/chandails"], a[href*="categorie/sacs"]').count(), 0);
   for (const category of ['chandails', 'sacs']) {
    await page.goto(`${base}/${locale}/boutique/categorie/${category}`);
    assert.equal(new URL(page.url()).pathname, `/${locale}/boutique`);
   }
   for (const old of ['autocollants-sar', 'chandail-noir-sar', 'sac-en-toile-sar']) {
    const response = await page.request.get(`${base}/${locale}/boutique/produit/${old}`);
    assert.equal(response.status(), 404);
   }
   await page.goto(`${base}/${locale}/boutique/produit/ensemble-15-insignes-enfants`);
   assert.equal(await page.locator('main button[aria-pressed]').count(), 16);
   assert((await page.locator('main img').first().getAttribute('src')).includes('ensemble-insignes-pile.png'));
   for (const [animal, name] of Object.entries(t.animaux)) {
    assert.equal(await page.locator('main li').getByRole('link', {name, exact:true}).count(), 1);
    await page.getByRole('button', {name:t.produits[`insigne-enfants-${animal}`].nom, exact:true}).click();
    assert(decodeURIComponent(await page.locator('main img').first().getAttribute('src')).includes(`insignes/${animal}.png`));
   }
   await page.getByRole('button', {name:t.apercuEnsemble, exact:true}).click();
   const related = page.locator('section[aria-labelledby="produits-apparentes"]');
   assert.equal(await related.locator('a').count(), 3);
   assert.equal(await related.getByRole('heading', {name:t.produitsApparentes}).count(), 1);
   await page.setViewportSize({width:390,height:844});
   assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
   if(locale === 'fr') await page.screenshot({path:'tmp/boutique-demo/ensemble-final.png',fullPage:true});
   for (const animal of Object.keys(t.animaux)) {
    await page.goto(`${base}/${locale}/boutique/produit/insigne-enfants-${animal}`);
    const hrefs = await related.locator('a').evaluateAll(es=>es.map(e=>e.getAttribute('href')));
    assert.equal(new Set(hrefs).size,3);
    assert(hrefs.every(h=>h.includes('/insigne-enfants-')&&!h.endsWith(`-${animal}`)));
    if(animal==='bernache') assert.deepEqual(hrefs.map(h=>h.split('-').at(-1)),['canard','mouette','pigeon']);
   }
  }
  console.log('OK: 25 produits, galerie complète, listes FR/EN/ES, trois suggestions sur chaque fiche insigne enfant, anciennes routes retirées et catégories redirigées, mobile.');
 } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exit(1)});
