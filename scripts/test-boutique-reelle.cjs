const assert = require('node:assert/strict');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async () => {
 const base = process.argv[2] || 'http://localhost:3003';
 const browser = await chromium.launch({ executablePath: process.env.EDGE_EXECUTABLE, headless: true });
 try {
  for (const locale of ['fr', 'en', 'es']) {
   const context = await browser.newContext(); const page = await context.newPage();
   const t = require(`../messages/${locale}.json`).boutiqueDemo;
   await page.goto(`${base}/${locale}/boutique/produit/ensemble-15-insignes-enfants`);
   await page.getByRole('button', { name: t.ajouter, exact: true }).click();
   await page.goto(`${base}/${locale}/boutique/produit/insigne-enfants-chat`);
   await page.getByRole('button', { name: t.ajouter, exact: true }).click();
   await page.goto(`${base}/${locale}/boutique/panier`);
   await page.getByRole('heading', { name: t.paiement.panier, exact: true }).waitFor();
   await page.getByText(/109[,.]00/).waitFor();
   assert.match(await page.locator('main').innerText(), /3[,.]00/);
   let corps;
   await page.route('**/api/boutique/checkout', route => { corps = route.request().postDataJSON(); return route.fulfill({ status: 503, contentType: 'application/json', body: '{"erreur":"indisponible"}' }); });
   await page.getByRole('button', { name: t.paiement.payer, exact: true }).click();
   await page.getByRole('alert').filter({hasText:t.paiement.erreur}).waitFor();
   assert.equal(corps.langue, locale); assert.equal(corps.lignes.length, 2);
   assert(corps.lignes.every(l => Object.keys(l).sort().join() === 'id,quantite'));
   await page.goto(`${base}/${locale}/boutique/produit/chandail-noir-sar`);
   await page.getByRole('button', { name: t.ajouter, exact: true }).click();
   await page.goto(`${base}/${locale}/boutique/panier`);
   await page.getByRole('alert').filter({hasText:t.paiement.exemplesRefuses}).waitFor();
   assert(await page.getByRole('button', { name: t.paiement.payer, exact: true }).isDisabled());
   await page.setViewportSize({width:390,height:844});
   assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
   await context.close();
  }
  console.log('OK: FR/EN/ES, panier conservé, ensemble + insigne + livraison = 109 CAD avant taxes, erreur récupérable, produit fictif bloqué, mobile. Aucun paiement envoyé.');
 } finally { await browser.close(); }
})().catch(e => { console.error(e); process.exit(1); });
