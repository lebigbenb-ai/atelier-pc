// Outils communs : surveillance des erreurs et actions « comme un utilisateur ».
const base = require('@playwright/test');
const { expect } = base;
const OPTIONNEL = /fonts\.(googleapis|gstatic)\.com/; // les polices ne sont pas critiques

const test = base.test.extend({
  // Tout test échoue si la page produit une erreur JavaScript, console ou une ressource manquante.
  anomalies: [async ({ page }, use, info) => {
    const liste = [];
    const noter = (texte, url = '') => OPTIONNEL.test(url) ? info.annotations.push({ type: 'avertissement', description: texte }) : liste.push(texte);
    page.on('pageerror', e => liste.push(`Erreur JavaScript : ${e.message}`));
    page.on('console', m => { if (m.type() === 'error') noter(`Console : ${m.text()}`, m.location().url); });
    page.on('requestfailed', r => { const c = r.failure()?.errorText || ''; if (!c.includes('ERR_ABORTED')) noter(`Ressource en échec : ${r.url()} (${c})`, r.url()); });
    page.on('response', r => { if (r.status() >= 400) noter(`Ressource manquante ${r.status()} : ${r.url()}`, r.url()); });
    await use(liste);
    expect.soft(liste, 'anomalies détectées pendant le test').toEqual([]);
  }, { auto: true }],
});

const TOUS = ['cpu', 'mb', 'gpu', 'ram', 'cool', 'ssd', 'psu', 'box', 'fan', 'os', 'scr', 'kb', 'mouse', 'hs', 'wifi', 'paste'];
const TOUR = ['cpu', 'mb', 'gpu', 'ram', 'cool', 'ssd', 'psu', 'box'];
const ACCESSOIRES = ['scr', 'kb', 'mouse', 'hs', 'wifi'];
const ONGLETS = ['parts', 'check', 'perf', 'configs'];

async function ouvrir(page, { animations = false, url = '/' } = {}) {
  await page.emulateMedia({ reducedMotion: animations ? 'no-preference' : 'reduce' });
  await page.goto(url);
  await expect(page.locator('#bar b')).toBeVisible();
  await page.waitForFunction(() => !ren || !!grp);
}
const mobile = page => page.viewportSize().width < 900;
async function onglet(page, nom) { if (mobile(page)) await page.locator(`#tabs [data-t="${nom}"]`).click(); }

// Choix d'une pièce comme un utilisateur : écrire, puis toucher le résultat.
async function choisir(page, cat, nom) {
  await onglet(page, 'parts');
  const bloc = page.locator(`#d_${cat}`);
  await bloc.locator('input[type=search]').fill(nom);
  await bloc.locator('.res button').filter({ has: page.locator(`span:text-is("${nom}")`) }).first().click();
  await expect(page.locator(`#n_${cat}`)).toHaveText(nom);
}

// Réglage direct de l'état pour préparer un scénario.
async function regler(page, choix) {
  await page.evaluate(choix => {
    for (const [k, nom] of Object.entries(choix)) {
      const i = P[k][1].findIndex(o => o.n === nom);
      if (i < 0) throw new Error(`pièce inconnue : ${nom}`);
      pick(k, i);
    }
  }, choix);
}

const montant = texte => Number(String(texte).split('€')[0].replace(/[^\d]/g, ''));
async function lignes(page) {
  const v = await page.evaluate(ks => ks.map(k => document.querySelector('#s_' + k).textContent), TOUS);
  return Object.fromEntries(TOUS.map((k, i) => [k, montant(v[i])]));
}
const somme = (l, cats) => cats.reduce((s, k) => s + l[k], 0);

// Les totaux affichés doivent être égaux à la somme des lignes affichées.
async function verifierTotaux(page) {
  const l = await lignes(page);
  const affiches = (await page.locator('#total .g b').allTextContents()).map(montant);
  const tout = somme(l, TOUS);
  expect(affiches, 'total, tour, accessoires').toEqual([tout, somme(l, TOUS.filter(k => !ACCESSOIRES.includes(k))), somme(l, ACCESSOIRES)]);
  expect(montant(await page.locator('#bar b').textContent()), 'barre du bas').toBe(tout);
}

module.exports = { test, expect, ouvrir, mobile, onglet, choisir, regler, montant, lignes, somme, verifierTotaux, TOUS, TOUR, ONGLETS };
