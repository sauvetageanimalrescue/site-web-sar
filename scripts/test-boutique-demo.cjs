// Test navigateur sans paiement, compte ou données personnelles.
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");

(async () => {
  const origine = process.argv[2] || "http://localhost:3003";
  const navigateur = await chromium.launch({ headless: true, executablePath: process.env.EDGE_EXECUTABLE });
  try {
    const page = await navigateur.newPage({ viewport: { width: 1440, height: 1000 } });
    const erreurs = [];
    const paiements = [];
    page.on("pageerror", e => erreurs.push(e.message));
    page.on("request", r => { if (/stripe\.com|checkout\.stripe/.test(r.url())) paiements.push(r.url()); });
    await page.goto(origine + "/fr/boutique");
    await page.getByRole("heading", { name: "Tous les produits", exact: true }).waitFor();
    assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    const adresseAvant = page.url();
    const boutonMenu = page.locator("header").getByRole("button", { name: "Boutique", exact: true }).first();
    await boutonMenu.click();
    await page.locator("header").getByRole("link", { name: "Autocollants", exact: true }).waitFor();
    assert.equal(page.url(), adresseAvant);
    await page.locator("header").getByRole("link", { name: "Autocollants", exact: true }).click();
    await page.getByRole("heading", { name: "Autocollants", exact: true }).waitFor();
    assert.equal(await page.locator('main h2').count(), 17);
    await page.locator("main").getByRole("link", { name: /Ensemble d’autocollants SAR/ }).click();
    await page.getByRole("heading", { name: "Ensemble d’autocollants SAR", exact: true }).waitFor();
    await page.getByLabel("Quantité", { exact: true }).selectOption("2");
    await page.getByRole("button", { name: "Ajouter au panier", exact: true }).click();
    await page.getByRole("link", { name: "Panier (2)", exact: true }).waitFor();
    await page.locator("main").getByRole("link", { name: "Tous les produits", exact: true }).click();
    await page.locator("main").getByRole("link", { name: /Sac en toile SAR/ }).click();
    await page.getByRole("button", { name: "Photo d’exemple de Sac en toile SAR, vue 2" }).click();
    assert.match(await page.locator("main img").first().getAttribute("src"), /sac-2/);
    await page.getByRole("button", { name: "Ajouter au panier", exact: true }).click();
    await page.getByRole("link", { name: "Panier (3)", exact: true }).click();
    await page.getByRole("heading", { name: "Panier de démonstration", exact: true }).waitFor();
    assert.match(await page.locator("main").innerText(), /41[,.]00/);
    await page.getByRole("link", { name: "Passer à la caisse simulée" }).click();
    await page.getByRole("heading", { name: "Caisse de démonstration", exact: true }).waitFor();
    assert.equal(await page.locator("main input, main form").count(), 0);
    await fs.mkdir("tmp/boutique-demo", { recursive: true });
    await page.screenshot({ path: "tmp/boutique-demo/caisse.png", fullPage: true });
    await page.getByRole("button", { name: "Terminer la simulation · Aucun paiement" }).click();
    await page.getByRole("heading", { name: "Simulation terminée" }).waitFor();
    await page.getByRole("link", { name: "Panier (0)", exact: true }).waitFor();
    for (const langue of ["en", "es"]) {
      await page.goto(origine + "/" + langue + "/boutique");
      assert.equal(await page.locator("main h2").count(), 19);
      assert.match(await page.locator('meta[name="robots"]').getAttribute("content"), /noindex/);
    }
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(origine + "/fr/boutique");
    await page.locator("header").getByRole("button", { name: "Menu", exact: true }).click();
    await page.locator("header").getByRole("button", { name: "Boutique", exact: true }).filter({ visible: true }).first().click();
    await page.locator("header").getByRole("link", { name: "Sacs", exact: true }).click();
    await page.getByRole("heading", { name: "Sacs", exact: true }).waitFor();
    assert(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.screenshot({ path: "tmp/boutique-demo/mobile.png", fullPage: true });
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(origine + "/fr/boutique");
    for (const image of await page.locator('main img').all()) {
      await image.scrollIntoViewIfNeeded();
      await image.evaluate(i => i.decode());
    }
    await page.screenshot({ path: "tmp/boutique-demo/catalogue.png", fullPage: true });
    assert.equal(paiements.length, 0);
    assert.deepEqual(erreurs, []);
    console.log("OK: menu bureau/mobile, catégories, photos, ajout, total 41 CAD, caisse sans formulaire, confirmation, panier vidé, FR/EN/ES et noindex. Aucun appel Stripe.");
  } finally { await navigateur.close(); }
})().catch(e => { console.error(e); process.exitCode = 1; });
