const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const animaux = 'bernache canard castor chat chien coyote ecureuil lapin marmotte mouette moufette opossum pigeon raton renard'.split(' ');
(async () => {
  const base = process.argv[2] || 'http://localhost:3003';
  const navigateur = await chromium.launch({ executablePath: process.env.EDGE_EXECUTABLE, headless: true });
  try {
    const page = await navigateur.newPage();
    const erreurs = [];
    const paiements = [];
    page.on('pageerror', e => erreurs.push(e.message));
    page.on('request', r => { if (/stripe\.com|checkout\.stripe/.test(r.url())) paiements.push(r.url()); });
    for (const langue of ['fr', 'en', 'es']) {
      await page.goto(`${base}/${langue}/boutique/categorie/autocollants`);
      assert.equal(await page.locator('main h2').count(), 17);
      assert.match(await page.locator('main a[href$="/produit/ensemble-15-insignes-enfants"]').innerText(), /98[,.]00/);
      for (const animal of animaux) {
        assert.match(await page.locator(`main a[href$="/produit/insigne-enfants-${animal}"]`).innerText(), /8[,.]00/);
      }
      await page.locator('main a[href$="/produit/ensemble-15-insignes-enfants"]').click();
      await page.getByRole('heading', { level: 1, name: /15/ }).waitFor();
      assert.equal(await page.locator('main img').count(), 15);
      assert.equal(await page.locator('main ul li').count(), 7);
      assert.match(await page.locator('main ul').innerText(), /10 cm/);
      assert.match(await page.locator('main').innerText(), /98[,.]00/);
      assert.equal(await page.locator('main select').count(), 1);
      for (const image of await page.locator('main img').all()) {
        await image.scrollIntoViewIfNeeded();
        await image.evaluate(i => i.decode());
      }
      for (const animal of animaux) {
        const reponse = await page.goto(`${base}/${langue}/boutique/produit/insigne-enfants-${animal}`);
        assert.equal(reponse.status(), 200);
        await page.locator('main h1').waitFor();
        assert.equal(await page.locator('main ul li').count(), 7);
        assert.match(await page.locator('main ul').innerText(), /10 cm/);
        assert.match(await page.locator('main ul').innerText(), /UV/);
        assert.match(await page.locator('main').innerText(), /8[,.]00/);
        assert.doesNotMatch(await page.locator('main').innerText(), /Prix à confirmer|Price to be confirmed|Precio por confirmar/);
        assert.equal(await page.locator('main select').count(), 1);
        await page.locator('main button').first().click();
        await page.locator('main [role="status"]').filter({hasText: /.+/}).waitFor();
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
    await page.getByRole('button', {name:'Ajouter au panier', exact:true}).click();
    await page.getByRole('link', {name:'Panier (1)', exact:true}).waitFor();
    await page.locator('main').getByRole('link', {name:'Autocollants', exact:true}).click();
    await page.locator('main a[href$="/produit/insigne-enfants-renard"]').click();
    await page.getByRole('heading', {level:1, name:'Autocollant insigne · Renard'}).waitFor();
    await page.getByLabel('Quantité', {exact:true}).selectOption('2');
    await page.getByRole('button', {name:'Ajouter au panier', exact:true}).click();
    await page.getByRole('link', {name:'Panier (3)', exact:true}).click();
    await page.getByRole('heading', {name:'Panier de démonstration', exact:true}).waitFor();
    assert.match(await page.locator('main').innerText(), /114[,.]00/);
    await page.getByLabel('Quantité de Autocollant insigne · Renard', {exact:true}).fill('3');
    await page.getByText(/122[,.]00/).waitFor();
    await page.locator('main li').filter({hasText:'Autocollant insigne · Renard'}).getByRole('button', {name:'Retirer'}).click();
    await page.getByRole('link', {name:'Panier (1)', exact:true}).waitFor();
    await page.getByRole('link', {name:'Passer à la caisse simulée'}).click();
    await page.getByRole('heading', {name:'Caisse de démonstration', exact:true}).waitFor();
    assert.match(await page.locator('main').innerText(), /98[,.]00/);
    assert.equal(await page.locator('main form, main input').count(), 0);
    await page.getByRole('button', {name:'Terminer la simulation · Aucun paiement'}).click();
    await page.getByRole('heading', {name:'Simulation terminée'}).waitFor();
    assert.equal(paiements.length, 0);
    assert.deepEqual(erreurs, []);
    console.log('OK: 15 insignes à 8 CAD, ensemble à 98 CAD, FR/EN/ES, ajouts, total 114 puis 122 CAD, retrait et caisse simulée à 98 CAD. Aucun appel Stripe.');
  } finally { await navigateur.close(); }
})().catch(e => {console.error(e);process.exitCode=1;});
