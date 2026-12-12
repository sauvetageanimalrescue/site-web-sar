const assert = require('node:assert/strict');
const {chromium} = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
  const base=process.argv[2] || 'http://localhost:3003';
  const navigateur=await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
  try {
    const page=await navigateur.newPage();
    const erreurs=[];
    page.on('pageerror',e=>erreurs.push(e.message));
    for(const largeur of [1280,390]) for(const langue of ['fr','en','es']) {
      await page.setViewportSize({width:largeur,height:900});
      await page.goto(`${base}/${langue}/boutique/produit/insigne-sar-socle-acrylique`);
      const galerie=page.locator('[data-galerie-produit]');
      const boutons=galerie.locator('button');
      assert.equal(await boutons.count(),6);
      assert.equal(await galerie.locator('video').count(),0);
      for(let i=0;i<4;i++) {
        await boutons.nth(i).click();
        assert.equal(await boutons.nth(i).getAttribute('aria-pressed'),'true');
        const image=galerie.locator('img').first();
        await image.evaluate(e=>e.decode());
        const boite=await galerie.locator('[data-visuel-produit]').first().boundingBox();
        assert(Math.abs(boite.width-boite.height)<1);
        assert(!(await image.getAttribute('alt')).includes('boutiqueDemo.'));
        if(langue==='fr') await galerie.locator('[data-visuel-produit]').first().screenshot({path:`tmp/socle-${largeur}-photo-${i}.png`});
      }
      for(let i=4;i<6;i++) {
        await boutons.nth(i).click();
        const video=galerie.locator('video');
        assert.equal(await video.getAttribute('preload'),'none');
        assert.notEqual(await video.getAttribute('autoplay'),null);
        // Le clic sur la miniature doit suffire à démarrer la lecture.
        await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0.3);
        const info=await video.evaluate(v=>({w:v.videoWidth,h:v.videoHeight,d:v.duration,error:v.error?.message}));
        assert.equal(info.w,960);assert.equal(info.h,960);assert(info.d>10);assert(!info.error);
        await video.evaluate(v=>{v.pause();v.currentTime=v.duration-0.5;});
        await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.seeking&&v.readyState>=2});
        if(langue==='fr') await video.screenshot({path:`tmp/socle-${largeur}-video-${i}.png`});
      }
      await boutons.first().click();
      assert.equal(await galerie.locator('video').count(),0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    await page.goto(`${base}/fr/boutique/categorie/maison`);
    assert((await page.locator('main img').first().getAttribute('src')).includes('principal.webp'));
    await page.goto(`${base}/fr/boutique/produit/ensemble-15-insignes-enfants`);
    const ensemble=page.locator('[data-galerie-produit]');
    assert.equal(await ensemble.locator('button').count(),16);
    await ensemble.locator('button').nth(1).click();
    await ensemble.locator('img').first().evaluate(e=>e.decode());
    assert((await ensemble.locator('img').first().getAttribute('alt')).toLowerCase().includes('bernache'));
    assert.deepEqual(erreurs,[]);
    console.log('OK : 4 photos, 2 vidéos lisibles et navigables FR/EN/ES, carrés mobile/ordinateur, catalogue et galerie des 15 préservés. Aucun paiement.');
  } finally {await navigateur.close();}
})().catch(e=>{console.error(e);process.exit(1)});
