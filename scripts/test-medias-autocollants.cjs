const assert=require('node:assert/strict');
const {chromium}=require(process.env.PLAYWRIGHT_MODULE || 'playwright');
(async()=>{
  const base=process.argv[2] || 'http://localhost:3003';
  const navigateur=await chromium.launch({executablePath:process.env.EDGE_EXECUTABLE,headless:true});
  try {
    const page=await navigateur.newPage(); const erreurs=[];
    page.on('pageerror',e=>erreurs.push(e.message));
    const enfants=['bernache','canard','castor','chat','chien','coyote','ecureuil','lapin','marmotte','mouette','moufette','opossum','pigeon','raton','renard'];
    const duos=['raton-moufette','raton-opossum','moufette-opossum','mouette-pigeon'];
    for(const id of [...enfants.map(a=>'insigne-enfants-'+a),...duos.map(a=>'escouade-mal-aimes-'+a)]) {
      await page.goto(`${base}/fr/boutique/produit/${id}`);
      assert.equal(await page.locator('[data-galerie-produit] button').count(),5,id);
      assert.equal(await page.locator('video').count(),0);
    }
    for(const largeur of [390,1280]) for(const langue of ['fr','en','es']) for(const id of ['insigne-enfants-renard','escouade-mal-aimes-raton-moufette']) {
      await page.setViewportSize({width:largeur,height:900});
      await page.goto(`${base}/${langue}/boutique/produit/${id}`);
      const galerie=page.locator('[data-galerie-produit]');const boutons=galerie.locator('button');
      for(let i=0;i<4;i++) {
        await boutons.nth(i).click();const image=galerie.locator('img').first();await image.evaluate(e=>e.decode());
        assert(!(await image.getAttribute('alt')).includes('boutiqueDemo.'));
        const boite=await galerie.locator('[data-visuel-produit]').first().boundingBox();assert(Math.abs(boite.width-boite.height)<1);
      }
      await boutons.nth(4).click();await page.waitForFunction(()=>document.querySelector('video')?.currentTime>0.3);
      const v=galerie.locator('video');const info=await v.evaluate(e=>({w:e.videoWidth,h:e.videoHeight,d:e.duration}));
      assert.equal(info.w,960);assert.equal(info.h,960);assert(info.d>9);
      await v.evaluate(e=>{e.pause();e.currentTime=e.duration-0.5;});
      await page.waitForFunction(()=>{const v=document.querySelector('video');return v&&!v.seeking&&v.readyState>=2});
      if(langue==='fr')await v.screenshot({path:`tmp/${id}-${largeur}.png`});
      await boutons.first().click();assert.equal(await galerie.locator('video').count(),0);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    }
    assert.deepEqual(erreurs,[]);console.log('OK : 19 fiches, photos et lecture au clic FR/EN/ES sur mobile et ordinateur.');
  } finally {await navigateur.close();}
})().catch(e=>{console.error(e);process.exit(1)});
