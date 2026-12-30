const h = require('./outils');
const { test, expect } = h;

// Scénarios d'incompatibilité : chacun doit être signalé puis corrigé automatiquement.
const CAS = [
  ['socket du processeur', { cpu: 'Core i5-14600K' }, /n’accepte pas ce processeur/],
  ['type de mémoire', { ram: '32 Go DDR4' }, /demande de la DDR5/],
  ['carte graphique trop longue', { box: 'Compact mATX noir', gpu: 'RTX 4090' }, /trop longue/],
  ['ventirad trop haut', { box: 'Compact mATX noir', cool: 'Ventirad double tour' }, /Ventirad trop haut/],
  ['radiateur trop grand', { box: 'Compact mATX noir', cool: 'Watercooling 360 mm' }, /radiateur/],
  ['refroidissement insuffisant', { cpu: 'Core i9-14900K', mb: 'Z790 ATX', cool: 'Ventirad compact' }, /trop juste/],
  ['alimentation trop faible', { gpu: 'RTX 5080', psu: '450 W' }, /trop faible/],
  ['câbles de la carte graphique', { gpu: 'RTX 5090', psu: '550 W' }, /câbles/],
  ['emplacements M.2', { cpu: 'Ryzen 5 5600', mb: 'A520 mATX', ram: '16 Go DDR4', ssd: 'Deux SSD' }, /emplacement M\.2/, { ssd: [{ n: 'Deux SSD', q: 2 }] }],
  ['NH-D15 avec mémoire haute', { box: 'Corsair 4000D Airflow', cool: 'Noctua NH-D15', ram: 'G.Skill Trident Z5 Neo RGB 32 Go DDR5-6000' }, /NH-D15/],
  ['carte mère ATX dans un petit boîtier', { box: 'Compact mATX noir', mb: 'B850 ATX' }, /ATX ne rentre pas/],
];

for (const [titre, choix, message, perso] of CAS) {
  test(`@critique détecte et corrige : ${titre}`, async ({ page }) => {
    if (perso) await page.addInitScript(p => localStorage.setItem('extra', p), JSON.stringify(perso));
    await h.ouvrir(page);
    await h.regler(page, choix);
    await h.onglet(page, 'check');
    await expect(page.locator('#al .bad').filter({ hasText: message }).first()).toBeVisible();
    await page.locator('#al').getByRole('button', { name: /Tout corriger/ }).click();
    await expect(page.locator('#al .bad')).toHaveCount(0);
  });
}

test('@critique le moteur de compatibilité respecte la spécification (500 configurations)', async ({ page }) => {
  await h.ouvrir(page);
  const ecarts = await page.evaluate(() => {
    let graine = 42; const alea = n => (graine = graine * 16807 % 2147483647) % n;
    const M2 = { A520: 1, A620: 1, H610: 1, B850: 3, X870: 3, Z590: 3, Z690: 3, X670E: 4, X870E: 4, Z790: 4, Z890: 4 };
    const M2_MODELE = { 'MSI MAG B650 Tomahawk WiFi': 3, 'ASUS TUF Gaming B650-Plus WiFi': 3 };
    const ecarts = [];
    for (let n = 0; n < 500; n++) {
      const c = {};
      for (const k of ['cpu', 'mb', 'ram', 'gpu', 'cool', 'ssd', 'psu', 'box']) { S[k] = alea(P[k][1].length); c[k] = P[k][1][S[k]]; }
      const { cpu, mb, ram, gpu, cool, ssd, psu, box } = c;
      // Règles de référence, écrites indépendamment du code du site.
      const rad = cool.rad ?? (cool.h < 60 ? 240 : 0), place = box.rad ?? (box.f > 1 ? 360 : 240);
      const hautDeGamme = /^RTX (40|50)[789]0/.test(gpu.n);
      const cables = hautDeGamme ? (gpu.w > 400 ? 4 : gpu.w >= 300 ? 3 : 2) : gpu.w <= 75 ? 0 : gpu.w <= 180 ? 1 : gpu.w <= 300 ? 2 : 3;
      const hauteur = cool.h + (cool.n === 'Noctua NH-D15' && ram.mm > 32 ? ram.mm - 32 : 0);
      const attendu = cpu.s !== mb.s || ram.r !== mb.r || mb.f > box.f || gpu.l > box.l || cool.w < cpu.w || hauteur > box.h || rad > place
        || psu.v < Math.ceil((cpu.w + gpu.w + 100) * 1.25) || !((hautDeGamme && psu.hp === 1) || psu.p8 >= cables)
        || ssd.q > (M2_MODELE[mb.n] ?? M2[mb.n.split(' ')[0]] ?? 2);
      if (attendu !== check().length > 0) ecarts.push({ config: Object.values(c).map(o => o.n), attendu, messages: check().map(x => x.msg) });
    }
    return ecarts.slice(0, 5);
  });
  expect(ecarts).toEqual([]);
});

test('@critique la correction automatique répare toute configuration', async ({ page }) => {
  await h.ouvrir(page);
  const echecs = await page.evaluate(() => {
    let graine = 7; const alea = n => (graine = graine * 16807 % 2147483647) % n;
    const echecs = [];
    for (let n = 0; n < 300; n++) {
      const depart = [];
      for (const k of ['cpu', 'mb', 'ram', 'gpu', 'cool', 'ssd', 'psu', 'box']) { S[k] = alea(P[k][1].length); depart.push(P[k][1][S[k]].n); }
      for (let i = 0; i < 8; i++) { const x = check().find(x => x.i >= 0); if (!x) break; S[x.k] = x.i; } // même algorithme que le bouton
      if (check().length) echecs.push({ depart, reste: check().map(x => x.msg) });
    }
    return echecs.slice(0, 5);
  });
  expect(echecs).toEqual([]);
});

test('@critique chaque pièce a un prix et les prix relevés sont utilisés', async ({ page }) => {
  await h.ouvrir(page);
  const problemes = await page.evaluate(() => {
    const out = [];
    for (const k in P) {
      if (PR[k].length !== P[k][1].length) out.push(`${k} : ${PR[k].length} prix pour ${P[k][1].length} pièces`);
      P[k][1].forEach((o, i) => { const v = cost(k, i); if (!Number.isFinite(v) || v < 0) out.push(`${o.n} : ${v}`); });
    }
    for (const [nom, src] of Object.entries(PRICE_SRC.items)) {
      for (const k of ['cpu', 'gpu']) { const i = P[k][1].findIndex(o => o.n === nom); if (i >= 0 && cost(k, i) !== src.h.at(-1)[1]) out.push(`prix relevé ignoré : ${nom}`); }
      if (!src.url.startsWith('https://')) out.push(`source sans lien : ${nom}`);
    }
    return out;
  });
  expect(problemes).toEqual([]);
});
