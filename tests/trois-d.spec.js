const h = require('./outils');
const { test, expect } = h;
const monte = page => page.waitForFunction(() => asm === null, null, { timeout: 90_000 });
const image = page => page.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

test('@critique moteur 3D chargé et pièces réellement dessinées', async ({ page }) => {
  await h.ouvrir(page);
  const etat = await page.evaluate(() => {
    const gl = ren.getContext(), l = gl.drawingBufferWidth, H = gl.drawingBufferHeight;
    const lire = () => { ren.render(scene, cam); const px = new Uint8Array(l * H * 4); gl.readPixels(0, 0, l, H, gl.RGBA, gl.UNSIGNED_BYTE, px); return px; };
    const avec = lire(); grp.visible = false; const sans = lire(); grp.visible = true;
    let diff = 0, n = 0;
    for (let i = 0; i < avec.length; i += 4 * 37) { n++; if (Math.abs(avec[i] - sans[i]) + Math.abs(avec[i + 1] - sans[i + 1]) + Math.abs(avec[i + 2] - sans[i + 2]) > 30) diff++; }
    return { perdu: gl.isContextLost(), erreur: gl.getError(), part: diff / n };
  });
  expect(etat.perdu).toBe(false);
  expect(etat.erreur, 'erreur WebGL').toBe(0);
  expect(etat.part, 'part de l’image occupée par le PC').toBeGreaterThan(0.08);
});

test('@critique tous les composants sont présents en 3D', async ({ page }) => {
  await h.ouvrir(page);
  const compte = await page.evaluate(() => ['box', 'mb', 'cpu', 'cool', 'ram', 'gpu', 'ssd', 'psu', 'fan'].map(k => {
    let n = 0; parts.filter(p => p.userData.k === k).forEach(p => p.traverse(o => o.isMesh && n++)); return [k, n];
  }));
  for (const [k, n] of compte) expect(n, `pièce 3D « ${k} »`).toBeGreaterThan(0);
  await page.locator('#setup').click();
  await expect.poll(() => page.evaluate(() => ['scr', 'kb', 'mouse'].every(k => parts.some(p => p.userData.k === k)))).toBe(true);
});

test('@critique rotation et zoom', async ({ page }) => {
  await h.ouvrir(page);
  const depart = await page.evaluate(() => cam.position.toArray());
  const z = await page.locator('#v canvas').boundingBox();
  const x = z.x + z.width / 2, y = z.y + z.height / 2;
  await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + 120, y, { steps: 8 }); await page.mouse.up();
  await expect.poll(() => page.evaluate(a => cam.position.distanceTo(new THREE.Vector3(...a)), depart)).toBeGreaterThan(0.5);
  const distance = () => page.evaluate(() => cam.position.distanceTo(ctr.target));
  const d0 = await distance();
  await page.locator('#zp').click();
  await expect.poll(distance).toBeLessThan(d0 - 0.5);
  const d1 = await distance();
  await page.mouse.move(x, y); await page.mouse.wheel(0, 600);
  await expect.poll(distance).toBeGreaterThan(d1 + 0.2);
});

test('ventilateurs animés', async ({ page }) => {
  await h.ouvrir(page, { animations: true });
  await monte(page);
  expect(await page.evaluate(() => fans.length)).toBeGreaterThanOrEqual(4);
  const angle = () => page.evaluate(() => fans[0].rotation.z);
  const a0 = await angle();
  await expect.poll(angle).not.toBe(a0);
});

test('@critique animations de montage et de démontage', async ({ page }) => {
  await h.ouvrir(page, { animations: true });
  await monte(page);
  const caches = () => page.evaluate(() => parts.filter(p => !p.visible).length);
  await page.locator('#dem').click();
  await expect.poll(caches, { timeout: 90_000 }).toBeGreaterThan(4);
  await page.locator('#mo').click();
  await monte(page);
  expect(await caches()).toBe(0);
});

test('vue éclatée', async ({ page }) => {
  await h.ouvrir(page);
  const ecart = () => page.evaluate(() => ex);
  await page.locator('#ex').click();
  await expect.poll(ecart, { timeout: 90_000 }).toBeGreaterThan(0.9);
  expect(await page.evaluate(() => parts.some(p => p.position.length() > 1))).toBe(true);
  await page.locator('#ex').click();
  await expect.poll(ecart, { timeout: 90_000 }).toBeLessThan(0.1);
});

test('flux d’air : particules en mouvement et débit affiché', async ({ page }) => {
  await h.ouvrir(page);
  await page.locator('#air').click();
  await expect(page.locator('#airinfo')).toContainText('CFM');
  const point = () => page.evaluate(() => air && Array.from(air.geometry.attributes.position.array.slice(0, 3)));
  await image(page);
  const p0 = await point();
  expect(p0).toBeTruthy();
  await expect.poll(point).not.toEqual(p0);
  await page.locator('#air').click();
  await expect.poll(() => page.evaluate(() => air)).toBeNull();
});

test('vues, vitre, éclairage RGB et plein écran', async ({ page }) => {
  await h.ouvrir(page);
  await page.locator('#view').selectOption('11.5,0,0.01');
  await expect.poll(() => page.evaluate(() => cam.position.x)).toBeGreaterThan(11);
  const mailles = () => page.evaluate(() => { let n = 0; grp.traverse(o => o.isMesh && n++); return n; });
  const avecVitre = await mailles();
  await page.locator('#gl').click();
  await expect.poll(mailles).toBeLessThan(avecVitre);
  await page.locator('#fx').selectOption('fixe');
  await page.locator('#rgb').fill('#ff0000');
  await expect.poll(() => page.evaluate(() => leds.length > 0 && leds[0].color.getHexString())).toBe('ff0000');
  await page.locator('#v button').click();
  await expect(page.locator('#v')).toHaveCSS('position', 'fixed');
  await page.keyboard.press('Escape');
  await expect(page.locator('#v')).not.toHaveCSS('position', 'fixed');
});

test('toucher une pièce en 3D affiche son nom', async ({ page }) => {
  await h.ouvrir(page);
  await page.locator('#view').selectOption('0,0,11.5');
  await image(page);
  const pt = await page.evaluate(() => {
    const p = parts.find(p => p.userData.k === 'gpu');
    cam.updateMatrixWorld();
    const c = new THREE.Box3().setFromObject(p).getCenter(new THREE.Vector3()).project(cam);
    const r = ren.domElement.getBoundingClientRect();
    return { x: r.left + (c.x + 1) / 2 * r.width, y: r.top + (1 - c.y) / 2 * r.height };
  });
  await page.mouse.click(pt.x, pt.y);
  await expect(page.locator('#v')).toContainText('Carte graphique : RTX 5070');
});

test('changer la qualité ne reconstruit pas la 3D', async ({ page }) => {
  await h.ouvrir(page);
  const id = await page.evaluate(() => grp.uuid);
  await h.onglet(page, 'perf');
  await page.locator('#ql').selectOption('0.75');
  await page.locator('#ray').check();
  expect(await page.evaluate(() => grp.uuid)).toBe(id);
});
