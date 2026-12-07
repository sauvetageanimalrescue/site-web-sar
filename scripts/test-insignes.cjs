const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const animaux = 'bernache canard castor chat chien coyote ecureuil lapin marmotte mouette moufette opossum pigeon raton renard'.split(' ');
(async () => {
  const base = process.argv[2] || 'http://localhost:3003';
  const navigateur = await chromium.launch({ executablePath: process.env.EDGE_EXECUTABLE, headless: true });
  try {
    const page = await navigateur.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    for (const langue of ['fr', 'en', 'es']) {
      await page.goto(`${base}/${langue}/boutique/categorie/autocollants`);
      assert.equal(await page.locator('main h2').count(), 17);
      await page.locator('main a[href$="/produit/ensemble-15-insignes-enfants"]').click();
      await page.getByRole('heading', { level: 1, name: /15/ }).waitFor();
      assert.equal(await page.locator('main img').count(), 15);
      assert.match(await page.locator('main').innerText(), /Prix à confirmer|Price to be confirmed|Precio por confirmar/);
      assert.equal(await page.locator('main button, main select, main input').count(), 0);
      for (const image of await page.locator('main img').all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(i => i.decode());
      }
      for (const animal of animaux) {
        const reponse = await page.goto(`${base}/${langue}/boutique/produit/insigne-enfants-${animal}`);
        assert.equal(reponse.status(), 200);
        await page.locator('main h1').waitFor();
        assert.match(await page.locator('main').innerText(), /Prix à confirmer|Price to be confirmed|Precio por confirmar/);
        assert.equal(await page.locator('main button, main select, main input').count(), 0);
        const img = page.locator('main img').first();
        await img.scrollIntoViewIfNeeded();
        await page.waitForFunction(() => { const i = document.querySelector('main img'); return i && i.complete && i.naturalWidth > 0; });
        assert.match(await img.getAttribute('src'), new RegExp(animal));
        assert.match(await page.locator('meta[name="robots"]').getAttribute('content'), /noindex/);
      }
    }
    await page.setViewportSize({width:390,height:844});
    await page.goto(`${base}/fr/boutique/produit/ensemble-15-insignes-enfants`);
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(i => i.decode());
    }
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.screenshot({path:'tmp/boutique-demo/insigne-mobile.png',fullPage:true});
    assert.deepEqual(erreurs, []);
    console.log('OK: 15 fiches et images, FR/EN/ES, prix en attente, aucun contrôle d’achat, noindex, mobile.');
  } finally { await navigateur.close(); }
})().catch(e => {console.error(e);process.exitCode=1;});
