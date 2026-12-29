"""Met à jour prices.js avec les prix relevés par LaBonneConfig (licence CC BY 4.0)."""
import csv, io, json, pathlib, urllib.request, datetime

URL = 'https://labonneconfig.fr/indice-prix-gpu-cpu.csv'
ALIAS = {'RX 9060 XT 16 Go': ['RX 9060 XT'], 'Core Ultra 7 265K / KF': ['Core Ultra 7 265K', 'Core Ultra 7 265KF'],
         'Core i5-14600K / KF': ['Core i5-14600K'], 'Core i5-14400 / 14400F': ['Core i5-14400F']}
req = urllib.request.Request(URL, headers={'User-Agent': 'atelier-pc (mise a jour quotidienne des prix)'})
text = urllib.request.urlopen(req, timeout=60).read().decode('utf-8-sig')
items = {}
for row in csv.DictReader(io.StringIO(text)):
    if row['type'] != 'plancher':
        continue
    name = row['libelle'] + (f" {row['memoire_go']} Go" if row['memoire_go'] else '')
    for n in ALIAS.get(name, [name]):
        it = items.setdefault(n, {'url': row['page'], 'h': []})
        it['h'].append([row['mois'], round(float(row['valeur']))])
for it in items.values():
    it['h'].sort()
assert len(items) >= 20, 'fichier inattendu'
body = json.dumps(items, ensure_ascii=False, separators=(',', ':'), sort_keys=True)
out = pathlib.Path(__file__).resolve().parents[1] / 'prices.js'
if not out.exists() or body not in out.read_text(encoding='utf-8'):
    out.write_text(f'const PRICE_SRC={{"date":"{datetime.date.today():%d/%m/%Y}","items":{body}}};\n', encoding='utf-8')
    print('prices.js mis à jour :', len(items), 'modèles')
else:
    print('aucun changement')
