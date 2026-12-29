import sys, pathlib
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parents[1]
errs, r = [], {}
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
    g = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    E = g.evaluate
    g.on('pageerror', lambda e: errs.append(str(e)[:150]))
    g.goto((root / 'index.html').as_uri())
    g.wait_for_timeout(5000)
    E("void(window.at=(k,n)=>pick(k,P[k][1].findIndex(o=>o.n===n)))")
    r['3d'] = E('!!ren')
    r['largeur'] = E('document.documentElement.scrollWidth<=390')
    ok = True
    for i in range(4):
        g.locator('#pre button').nth(i).click()
        ok = ok and E('check().length') == 0
    r['configs_pretes'] = ok
    r['ssd_m2'] = E("(at('mb','A620 mATX'),at('ssd','SSD 2 To'),!check().some(x=>x.msg.includes('M.2')))")
    E("(at('cpu','Core i9-14900K'),at('psu','450 W'))")
    g.locator('[data-t=check]').click()
    g.locator('#al>button').click()
    r['correction_auto'] = E('check().length') == 0
    g.locator('[data-t=configs]').click()
    g.fill('#budget', '1500')
    g.click('#auto')
    r['budget'] = E("$('automsg').textContent.includes('créée')")
    g.click('#save')
    r['sauvegarde'] = g.locator('#saves .sv').count() == 1
    g.locator('[data-t=perf]').click()
    before = E('grp.uuid')
    g.select_option('#ql', '0.75')
    g.check('#ray')
    r['3d_pas_reconstruite'] = E('grp.uuid') == before
    r['fps'] = g.locator('#fps .g').count() > 10
    r['onglets'] = g.locator('#sel').is_hidden()
    g.click('#setup')
    g.wait_for_timeout(500)
    r['setup'] = E("parts.some(p=>p.userData.k==='scr')")
    g.locator('[data-t=parts]').click()
    q = g.locator('#d_gpu input[type=search]')
    q.click()
    q.type('4070')
    g.locator('#d_gpu .res button').first.click()
    r['recherche'] = '4070' in E("get('gpu').n")
    E("at('gpu','RTX 5070')")
    r['prix_releve'] = E("cost('gpu',P.gpu[1].findIndex(o=>o.n==='RTX 5070'))===PRICE_SRC.items['RTX 5070'].h.at(-1)[1]")
    r['historique_prix'] = E("$('l_gpu').textContent.includes('LaBonneConfig')")
    print('ms par réglage:', E("(()=>{const t=performance.now();draw();return Math.round(performance.now()-t)})()"))
    b.close()
r['sans_erreur'] = not errs
print(r, errs[:3])
sys.exit(0 if all(v is True for v in r.values()) else 1)
