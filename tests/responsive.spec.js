const h = require('./outils');
const { test, expect } = h;

test('@critique aucun débordement horizontal ni élément hors écran', async ({ page }) => {
  await h.ouvrir(page);
  for (const t of h.ONGLETS) {
    await h.onglet(page, t);
    const dehors = await page.evaluate(() => {
      // Ce qui défile horizontalement dans son propre cadre n'est pas un débordement.
      const contenu = e => { for (let p = e.parentElement; p && p !== document.body; p = p.parentElement) if (/auto|scroll|hidden/.test(getComputedStyle(p).overflowX)) return true; return false; };
      return [...document.querySelectorAll('body *')].filter(e => {
        const r = e.getBoundingClientRect();
        return r.width && r.height && (r.right > innerWidth + 1 || r.left < -1) && getComputedStyle(e).visibility !== 'hidden' && !contenu(e);
      }).slice(0, 5).map(e => `${e.tagName.toLowerCase()}${e.id ? '#' + e.id : ''} « ${e.textContent.trim().slice(0, 30)} »`);
    });
    expect(dehors, `onglet ${t}`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('@critique mise en page adaptée à l’écran', async ({ page }, info) => {
  await h.ouvrir(page);
  if (h.mobile(page)) {
    await expect(page.locator('#tabs')).toBeVisible();
    for (const [t, visible, cache] of [['parts', '#sel', '#fps'], ['perf', '#fps', '#sel'], ['configs', '#budget', '#sel'], ['check', '#al', '#fps']]) {
      await h.onglet(page, t);
      await expect(page.locator(visible)).toBeVisible();
      await expect(page.locator(cache)).toBeHidden();
    }
    await h.onglet(page, 'parts');
  } else {
    await expect(page.locator('#tabs')).toBeHidden();
    for (const s of ['#sel', '#fps', '#al', '#budget']) await expect(page.locator(s)).toBeVisible();
    const [gauche, droite] = await page.evaluate(() => [...document.querySelectorAll('main > div')].map(e => e.getBoundingClientRect().left));
    expect(droite).toBeGreaterThan(gauche + 200);
  }
  const canvas = await page.locator('#v canvas').boundingBox();
  expect(canvas.width).toBeGreaterThanOrEqual(300);
  expect(canvas.height).toBeGreaterThanOrEqual(200);
  const { width, height } = page.viewportSize();
  await info.attach(`écran ${width}x${height}`, { body: await page.screenshot(), contentType: 'image/png' });
});

test('la colonne 3D reste entièrement accessible', async ({ page }) => {
  await h.ouvrir(page);
  const col = await page.evaluate(() => {
    const e = document.querySelector('main > div'), s = getComputedStyle(e);
    return { hauteur: e.offsetHeight, ecran: innerHeight, collee: s.position === 'sticky', defile: /auto|scroll/.test(s.overflowY) };
  });
  expect(col.collee && col.hauteur > col.ecran && !col.defile, `colonne de ${col.hauteur}px figée sur un écran de ${col.ecran}px`).toBe(false);
});
