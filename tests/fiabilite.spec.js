const h = require('./outils');
const { test, expect } = h;

test('@critique aucune erreur ni ressource manquante pendant un parcours', async ({ page }) => {
  await h.ouvrir(page, { animations: true });
  for (const t of h.ONGLETS) await h.onglet(page, t);
  await page.locator('#setup').click();
  await page.locator('#air').click();
  await page.locator('#ex').click();
  await page.waitForLoadState('networkidle');
});

test('l’icône du site est définie (évite une erreur 404 sur /favicon.ico)', async ({ page }) => {
  await h.ouvrir(page);
  await expect(page.locator('link[rel="icon"]')).toHaveCount(1);
});

test('@critique chaque bouton a une action', async ({ page }) => {
  await page.addInitScript(() => {
    const ajouter = EventTarget.prototype.addEventListener;
    EventTarget.prototype.addEventListener = function (type, ...r) { if (type === 'click') this.__clic = true; return ajouter.call(this, type, ...r); };
  });
  await h.ouvrir(page);
  // Afficher aussi les boutons créés à la demande (corrections, résultats, sauvegardes, propositions).
  await h.regler(page, { mb: 'B550 mATX' });
  await h.onglet(page, 'parts'); await page.locator('#d_gpu input[type=search]').fill('50');
  await h.onglet(page, 'configs'); await page.locator('#save').click();
  await h.onglet(page, 'perf'); await page.locator('#ubtn').click();
  const muets = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => !b.onclick && !b.__clic).map(b => b.id || b.textContent.trim()));
  expect(muets, 'boutons sans action').toEqual([]);
  expect(await page.locator('button').count()).toBeGreaterThan(40);
});

test('cliquer sur tous les boutons ne provoque aucune erreur', async ({ page }) => {
  await page.addInitScript(() => { window.print = () => {}; navigator.share = async () => {}; });
  await h.ouvrir(page);
  page.on('dialog', d => d.dismiss());
  const n = await page.locator('button').count();
  for (let i = 0; i < n; i++) await page.evaluate(i => document.querySelectorAll('button')[i]?.click(), i);
  await expect(page.locator('#err')).toHaveCount(0);
});

test('@critique aucune valeur invalide affichée', async ({ page }) => {
  await h.ouvrir(page);
  for (let i = 0; i < 4; i++) {
    await h.onglet(page, 'parts');
    await page.locator('#pre button').nth(i).click();
    for (const t of h.ONGLETS) {
      await h.onglet(page, t);
      expect(await page.locator('body').innerText(), `configuration ${i + 1}, onglet ${t}`).not.toMatch(/undefined|NaN|\[object|\bnull\b/);
    }
  }
});

test('liens externes sécurisés', async ({ page }) => {
  await h.ouvrir(page);
  const mauvais = await page.evaluate(() => [...document.querySelectorAll('a[href]')].filter(a => {
    const u = new URL(a.href);
    return u.origin !== location.origin && (u.protocol !== 'https:' || (a.target === '_blank' && !/noopener|noreferrer/.test(a.rel)));
  }).map(a => a.href));
  expect(mauvais).toEqual([]);
});
