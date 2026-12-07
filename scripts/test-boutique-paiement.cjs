const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function charger(fichier, mocks = {}, cache = {}) {
  const cible = path.resolve(__dirname, '..', fichier);
  if (cache[cible]) return cache[cible].exports;
  const module = { exports: {} }; cache[cible] = module;
  const code = ts.transpileModule(fs.readFileSync(cible, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true } }).outputText;
  const importer = nom => {
    if (nom === 'server-only') return {};
    if (nom in mocks) return mocks[nom];
    if (nom.startsWith('@/') || nom.startsWith('.')) {
      const p = nom.startsWith('@/') ? path.resolve(__dirname, '../src', nom.slice(2)) : path.resolve(path.dirname(cible), nom);
      return charger(path.relative(path.resolve(__dirname, '..'), p + '.ts'), mocks, cache);
    }
    return require(nom);
  };
  new Function('require', 'module', 'exports', code)(importer, module, module.exports);
  return module.exports;
}
module.exports = { charger };
if (require.main === module) (async () => {
  const { validerPanierBoutique: valider, totalPanierBoutique: total, EXPEDITION_BOUTIQUE_CENTS: frais, expeditionPanierBoutique: expedition } = charger('src/lib/boutique-panier.ts');
  const prixAttendus = { 'epinglette-sar-acrylique':800, 'autocollant-insigne-officiel-sar':800, 'insigne-sar-socle-acrylique':1400, 'ensemble-15-insignes-enfants':9800, 'insigne-enfants-chat':800 };
  for (const duo of ['raton-moufette','raton-opossum','moufette-opossum','mouette-pigeon']) prixAttendus['escouade-mal-aimes-'+duo]=1000;
  const mixte = valider(Object.keys(prixAttendus).map(id=>({id,quantite:1})));
  for (const l of mixte) assert.equal(l.prix_cents,prixAttendus[l.id]);
  assert.equal(total(mixte)+frais,17900);
  const catalogue=charger('src/lib/boutique-demo.ts').PRODUITS_DEMO;
  assert.equal(valider(catalogue.map(p=>({id:p.id,quantite:1}))).length,25);
  const article = { id: 'insigne-enfants-chat', quantite: 2 };
  assert.equal(total(valider([article, { id: 'ensemble-15-insignes-enfants', quantite: 1 }])) + frais, 11700);
  for (const invalide of [[], null, [article, article], [{ ...article, prix: 1 }], [{ ...article, quantite: 0 }], [{ ...article, quantite: 1.2 }], [{ ...article, quantite: 100 }], [{ id: 'chandail-noir-sar', quantite: 1 }]]) assert.throws(() => valider(invalide));
  const commande = { id: '123', mode: 'live', statut: 'ouverte', stripe_session_id: 'cs_live_verification', sous_total_cents: 800, expedition_cents: 300, lignes: [{ id: article.id, quantite: 1, prix_cents: 800 }] };
  const session = { id: commande.stripe_session_id, metadata: { type: 'boutique', commande_id: '123' }, livemode: true, payment_status: 'paid', currency: 'cad', amount_subtotal: 800, amount_total: 1265, total_details: { amount_tax: 165, amount_discount: 0 }, shipping_cost: { amount_subtotal: 300 }, automatic_tax: { status: 'complete' }, customer_details: { email: 'test@example.invalid' }, collected_information: { shipping_details: { name: 'Test', address: { country: 'CA', line1: '123 Test', postal_code: 'H1A1A1', city: 'Montreal', state: 'QC' } } }, line_items: { has_more: false, data: [{ quantity: 1, price: { unit_amount: 800, currency: 'cad', tax_behavior: 'exclusive', product: { metadata: { boutique_id: article.id } } } }] } };
  let ecritures = 0, panne = false, appelsCourriel = 0, panneCourriel = false;
  function chaine() {
    let modification;
    const q = { select: () => q, eq: () => q, single: async () => ({ data: commande }), update: v => { modification = v; return q; }, neq: async () => { if (panne) return { error: true }; Object.assign(commande, modification); ecritures++; return {}; } };
    return q;
  }
  const { confirmerCommandeBoutique: confirmer } = charger('src/lib/boutique-confirmation.ts', {
    './boutique-courriels': { envoyerAvisCommandeBoutique: async () => { appelsCourriel++; if (panneCourriel) throw new Error('courriels_a_reprendre'); } },
    './boutique-configuration': { configurationBoutique: () => ({ mode: 'live', stripe: { checkout: { sessions: { retrieve: async () => session, listLineItems: async () => session.line_items } } } }) },
    './supabase/admin': { creerClientAdmin: () => ({ from: chaine }) },
  });
  session.payment_status = 'unpaid'; await confirmer(session.id); assert.equal(ecritures, 0);
  assert.equal(appelsCourriel, 0);
  session.payment_status = 'paid'; session.amount_total = 800; await assert.rejects(() => confirmer(session.id));
  session.amount_total = 1265; session.collected_information.shipping_details.address.country = 'US'; await assert.rejects(() => confirmer(session.id));
  session.collected_information.shipping_details.address.country = 'CA'; panne = true; await assert.rejects(() => confirmer(session.id));
  panne = false; await confirmer(session.id); await confirmer(session.id); assert.equal(ecritures, 1); assert.equal(commande.statut, 'payee'); assert.equal(commande.expedition_cents, 300);
  assert.equal(appelsCourriel, 2);
  panneCourriel = true; await assert.rejects(() => confirmer(session.id)); assert.equal(commande.statut, 'payee'); assert.equal(ecritures, 1);
  panneCourriel = false; await confirmer(session.id); assert.equal(appelsCourriel, 4);
  const petit = 'autocollant-pare-chocs-faune-petit', grand = 'autocollant-pare-chocs-faune-grand';
  const cas = [
    [[{id:petit,quantite:1}],1200,200],
    [[{id:petit,quantite:3}],3600,200],
    [[{id:grand,quantite:1}],1500,300],
    [[{id:petit,quantite:1},{id:grand,quantite:1}],2700,300],
    [[{id:petit,quantite:1},{id:article.id,quantite:1}],2000,300],
    [[{id:article.id,quantite:1}],800,300],
  ];
  for(const [brut,sousTotal,envoi] of cas){
    const ls=valider(brut);assert.equal(total(ls),sousTotal);assert.equal(expedition(ls),envoi);
    Object.assign(commande,{statut:'ouverte',sous_total_cents:sousTotal,expedition_cents:envoi,lignes:ls});
    Object.assign(session,{amount_subtotal:sousTotal,amount_total:sousTotal+envoi+165,shipping_cost:{amount_subtotal:envoi}});
    session.line_items.data=ls.map(l=>({quantity:l.quantite,price:{unit_amount:l.prix_cents,currency:'cad',tax_behavior:'exclusive',product:{metadata:{boutique_id:l.id}}}}));
    await confirmer(session.id);assert.equal(commande.statut,'payee');assert.equal(commande.expedition_cents,envoi);
    commande.statut='ouverte';session.shipping_cost.amount_subtotal=envoi===200?300:200;
    await assert.rejects(()=>confirmer(session.id));session.shipping_cost.amount_subtotal=envoi;
  }
  // Un tarif déjà enregistré reste valable même si la règle actuelle est différente.
  commande.lignes=valider([{id:petit,quantite:1}]);commande.sous_total_cents=1200;commande.expedition_cents=300;commande.statut='ouverte';
  session.amount_subtotal=1200;session.amount_total=1665;session.shipping_cost.amount_subtotal=300;
  session.line_items.data=[{quantity:1,price:{unit_amount:1200,currency:'cad',tax_behavior:'exclusive',product:{metadata:{boutique_id:petit}}}}];
  await confirmer(session.id);assert.equal(commande.statut,'payee');
  console.log('OK: cinq combinaisons, quantité multiple, frais enregistrés immuables et frais Stripe erronés refusés.');
  const stripe = new (require('stripe-boutique'))('sk_test_local_fixture');
  const secret = 'whsec_local_fixture';
  let erreurWebhook = false;
  const { POST } = charger('src/app/api/boutique/webhook/route.ts', {
    '@/lib/boutique-configuration': { configurationBoutique: () => ({ mode: 'live', stripe, webhook: secret }) },
    '@/lib/boutique-confirmation': { confirmerCommandeBoutique: async () => { if (erreurWebhook) throw Error('database'); } },
    '@/lib/supabase/admin': { creerClientAdmin: () => ({ from: chaine }) },
  });
  const payload = JSON.stringify({ id: 'evt_local', livemode: true, type: 'checkout.session.async_payment_succeeded', data: { object: { id: session.id } } });
  const requete = signature => new Request('https://www.sar.quebec/api/boutique/webhook', { method: 'POST', headers: { 'stripe-signature': signature }, body: payload });
  assert.equal((await POST(requete('invalide'))).status, 400);
  const signature = stripe.webhooks.generateTestHeaderString({ payload, secret });
  assert.equal((await POST(requete(signature))).status, 200);
  erreurWebhook = true; assert.equal((await POST(requete(signature))).status, 500);
  console.log('OK: prix serveur, panier mixte, refus des produits fictifs et prix falsifiés, paiement différé, montant/adresse invalides, erreur de persistance, confirmation idempotente.');
  console.log('OK: signature invalide refusée, événement asynchrone signé accepté, panne renvoyée à Stripe pour nouvelle livraison.');
})().catch(e => { console.error(e); process.exit(1); });
