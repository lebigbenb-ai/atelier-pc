const h = require('./outils');
const { test, expect } = h;
const preset = async (page, i) => { await h.onglet(page, 'parts'); await page.locator('#pre button').nth(i).click(); };

test('@critique ouverture du site', async ({ page }) => {
  await h.ouvrir(page);
  await expect(page).toHaveTitle(/Atelier PC/);
  await expect(page.locator('#sel .p')).toHaveCount(16);
  await expect(page.locator('#v canvas')).toHaveCount(1);
  await expect(page.locator('#err')).toHaveCount(0);
  expect(h.montant(await page.locator('#bar b').textContent())).toBeGreaterThan(0);
});

test('@critique sélection des composants et mémorisation', async ({ page }) => {
  await h.ouvrir(page);
  const choix = { cpu: 'Ryzen 7 9800X3D', mb: 'X870 ATX', gpu: 'RTX 5080', ram: '32 Go DDR5' };
  for (const [k, n] of Object.entries(choix)) await h.choisir(page, k, n);
  await page.reload();
  await expect(page.locator('#bar b')).toBeVisible();
  for (const [k, n] of Object.entries(choix)) await expect(page.locator(`#n_${k}`)).toHaveText(n);
});

test('@critique le prix total est la somme des lignes', async ({ page }) => {
  await h.ouvrir(page);
  await h.verifierTotaux(page);
  await preset(page, 0);
  await h.verifierTotaux(page);
  const avant = await h.lignes(page);
  const total = h.montant(await page.locator('#bar b').textContent());
  await h.choisir(page, 'gpu', 'RTX 5090');
  const apres = await h.lignes(page);
  expect(h.montant(await page.locator('#bar b').textContent())).toBe(total - avant.gpu + apres.gpu);
  await h.verifierTotaux(page);
});

test('@critique prix saisi, prix vendeur le moins cher et historique', async ({ page }) => {
  await h.ouvrir(page);
  await h.choisir(page, 'gpu', 'RTX 5070');
  await page.locator('#d_gpu details summary').click();
  await page.locator('#x_gpu').fill('500');
  await expect(page.locator('#s_gpu')).toContainText('✎');
  expect((await h.lignes(page)).gpu).toBe(500);
  const vendeurs = page.locator('#l_gpu .sh input');
  await vendeurs.nth(0).fill('480');
  await vendeurs.nth(1).click(); // passer directement au champ suivant, comme un utilisateur
  await page.keyboard.type('450');
  await page.keyboard.press('Tab');
  await expect.poll(async () => (await h.lignes(page)).gpu).toBe(450);
  await expect(page.locator('#l_gpu .sh.best input')).toHaveValue('450');
  await expect(page.locator('#l_gpu')).toContainText('Historique noté');
  await expect(page.locator('#l_gpu')).toContainText('LaBonneConfig');
  await h.verifierTotaux(page);
});

test('@critique configurations prêtes compatibles', async ({ page }) => {
  await h.ouvrir(page);
  await expect(page.locator('#pre button')).toHaveCount(4);
  for (let i = 0; i < 4; i++) {
    await preset(page, i);
    expect(await page.evaluate(() => check().map(x => x.msg)), `configuration ${i + 1}`).toEqual([]);
    await h.verifierTotaux(page);
  }
});

test('@critique configuration selon le budget', async ({ page }) => {
  await h.ouvrir(page);
  for (const budget of [1000, 1500, 3000]) {
    await h.onglet(page, 'configs');
    await page.locator('#budget').fill(String(budget));
    await page.locator('#auto').click();
    await expect(page.locator('#automsg')).toContainText('Config créée');
    const annonce = h.montant((await page.locator('#automsg').textContent()).split(':')[1]);
    const tour = h.somme(await h.lignes(page), h.TOUR);
    expect(tour, `budget ${budget}`).toBe(annonce);
    expect(tour).toBeLessThanOrEqual(budget);
    expect(await page.evaluate(() => check().length)).toBe(0);
  }
  await page.locator('#budget').fill('200');
  await page.locator('#auto').click();
  await expect(page.locator('#automsg')).toContainText('Aucune');
});

test('@critique sauvegarde, chargement, comparaison et suppression', async ({ page }) => {
  await h.ouvrir(page);
  const enregistrer = async nom => { await h.onglet(page, 'configs'); await page.locator('#nom').fill(nom); await page.locator('#save').click(); };
  await preset(page, 0); await enregistrer('Petite');
  await preset(page, 2); await enregistrer('Grosse');
  await expect(page.locator('#saves .sv')).toHaveCount(2);
  for (const c of await page.locator('#saves input[type=checkbox]').all()) await c.check();
  const tableau = page.locator('#cmp table');
  await expect(tableau).toContainText('Petite');
  await expect(tableau).toContainText('Grosse');
  await expect(tableau.locator('td.win').first()).toBeVisible();
  await page.locator('#saves .sv').filter({ hasText: 'Petite' }).getByRole('button', { name: 'Charger' }).click();
  await expect(page.locator('#n_gpu')).toHaveText('RX 7600');
  await page.reload();
  await expect(page.locator('#bar b')).toBeVisible();
  await h.onglet(page, 'configs');
  await expect(page.locator('#saves .sv')).toHaveCount(2);
  await page.locator('#saves .sv').first().getByRole('button', { name: 'Supprimer' }).click();
  await expect(page.locator('#saves .sv')).toHaveCount(1);
});

test('partage d’une configuration par lien', async ({ page }) => {
  await page.addInitScript(() => { navigator.share = async d => { window.__partage = d; }; });
  await h.ouvrir(page);
  await preset(page, 3);
  await h.onglet(page, 'configs');
  await page.locator('#share').click();
  const url = await page.evaluate(() => window.__partage?.url);
  expect(url).toContain('#');
  await page.evaluate(() => localStorage.clear());
  await page.goto('about:blank');
  await page.goto(url);
  await expect(page.locator('#n_gpu')).toHaveText('RTX 5090');
  await expect(page.locator('#n_cpu')).toHaveText('Ryzen 7 9800X3D');
  expect(new URL(page.url()).hash).toBe('');
});

test('export PDF de la configuration', async ({ page }) => {
  await page.addInitScript(() => { window.print = () => { window.__impressions = (window.__impressions || 0) + 1; }; });
  await h.ouvrir(page);
  await h.onglet(page, 'configs');
  await page.locator('#pdf').click();
  expect(await page.evaluate(() => window.__impressions)).toBe(1);
  await expect(page.locator('#print tr')).toHaveCount(16);
  const total = h.montant(await page.locator('#bar b').textContent());
  expect(h.montant((await page.locator('#print h2').textContent()).split(':')[1])).toBe(total);
  await page.emulateMedia({ media: 'print' });
  await expect(page.locator('#print')).toBeVisible();
  await expect(page.locator('header')).toBeHidden();
  expect((await page.pdf({ format: 'A4' })).length).toBeGreaterThan(5000);
});

test('comparateur de cartes graphiques et de processeurs', async ({ page }) => {
  await h.ouvrir(page);
  await h.onglet(page, 'perf');
  const jeux = await page.evaluate(() => G.length);
  await page.locator('#ca').selectOption({ label: 'RTX 5060' });
  await page.locator('#cb').selectOption({ label: 'RTX 5090' });
  const l = page.locator('#ctab tr');
  await expect(l).toHaveCount(jeux + 4);
  await expect(l.nth(0)).toContainText('RTX 5090');
  await expect(l.filter({ hasText: 'FPS moyens' }).locator('td').nth(2)).toHaveClass('win');
  await page.locator('#ck').selectOption('cpu');
  await expect(l.nth(0)).toContainText(/Ryzen|Core/);
});

test('amélioration automatique selon un budget', async ({ page }) => {
  await h.ouvrir(page);
  await h.onglet(page, 'perf');
  const fps = () => page.evaluate(() => avg(get('gpu'), get('cpu'), get('ram')));
  const avant = await fps();
  await page.locator('#ub').fill('1500');
  await page.locator('#ubtn').click();
  const propositions = page.locator('#ups button');
  await expect(propositions.first()).toBeVisible();
  for (const t of await propositions.allTextContents()) expect(h.montant(t.split('pour')[1])).toBeLessThanOrEqual(1500);
  await propositions.first().click();
  expect(await fps()).toBeGreaterThan(avant);
  expect(await page.evaluate(() => check().length)).toBe(0);
});

test('ajout et suppression d’une pièce personnalisée', async ({ page }) => {
  await h.ouvrir(page);
  page.on('dialog', d => d.accept('1'));
  await h.onglet(page, 'parts');
  const bloc = page.locator('#d_ssd');
  const champ = bloc.locator('input[type=search]');
  await champ.fill('Mon SSD test');
  await bloc.getByRole('button', { name: '+ Ajouter une autre pièce' }).click();
  await expect(page.locator('#n_ssd')).toHaveText('Mon SSD test');
  await expect(page.locator('#s_ssd')).toContainText('?');
  await champ.fill('Mon SSD test');
  await bloc.getByRole('button', { name: /Supprimer Mon SSD test/ }).click();
  await expect(page.locator('#n_ssd')).toHaveText('SSD 1 To');
  await h.verifierTotaux(page);
});
