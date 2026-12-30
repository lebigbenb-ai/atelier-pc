// Rapport final à partir des résultats réels de Playwright. Code de sortie 1 = déploiement bloqué.
const fs = require('fs');
const path = require('path');
const fichier = 'test-results/results.json';
if (!fs.existsSync(fichier)) { console.error('Aucun résultat : les tests ne se sont pas exécutés.'); process.exit(1); }
const data = JSON.parse(fs.readFileSync(fichier, 'utf8'));
const tests = [];
const parcourir = s => {
  for (const spec of s.specs || []) for (const t of spec.tests) tests.push({ titre: spec.title, projet: t.projectName, statut: t.status, critique: spec.title.includes('@critique'), essais: t.results });
  (s.suites || []).forEach(parcourir);
};
data.suites.forEach(parcourir);
const nb = s => tests.filter(t => t.statut === s).length;
const ok = nb('expected'), ko = nb('unexpected'), instables = nb('flaky'), ignores = nb('skipped');
const executes = ok + ko + instables;
const score = executes ? Math.round((ok + instables / 2) / executes * 1000) / 10 : 0;
const critiques = tests.filter(t => t.critique && t.statut === 'unexpected').length;
const generales = (data.errors || []).map(e => e.message);
const propre = s => String(s || '').replace(/\u001b\[[0-9;]*m/g, '').split('\n').filter(Boolean).slice(0, 3).join(' ').replace(/\|/g, '\\|').slice(0, 300);
const captures = t => [...new Set(t.essais.flatMap(e => e.attachments || []).filter(a => a.contentType === 'image/png' && a.path).map(a => path.relative(process.cwd(), a.path)))];
const problemes = tests.filter(t => t.statut === 'unexpected' || t.statut === 'flaky');
const bloque = critiques > 0 || generales.length > 0 || !tests.length;

let md = `# Rapport des tests ATELIER PC\n\n| Tests | Réussis | Échecs | Instables | Ignorés | Score de fiabilité |\n|---|---|---|---|---|---|\n| ${tests.length} | ${ok} | ${ko} | ${instables} | ${ignores} | **${score} %** |\n\n`;
md += `Score = (réussis + ½ instables) ÷ tests exécutés. ${bloque ? `**${critiques} échec(s) critique(s) : déploiement bloqué.**` : 'Aucun échec critique.'}\n\n## Bugs détectés\n\n`;
const liste = generales.map(e => `- ❌ Erreur générale : ${propre(e)}`).concat(problemes.map(t =>
  `- ${t.statut === 'flaky' ? '⚠️ instable' : t.critique ? '❌ critique' : '❌'} [${t.projet}] ${t.titre} — ${propre(t.essais.map(e => e.error?.message).find(Boolean))}${captures(t).map(c => `\n  - capture : \`${c}\``).join('')}`));
md += liste.length ? liste.join('\n') : 'Aucun.';
md += `\n\n## Non testable automatiquement\n\n- Qualité visuelle « réaliste » de la 3D : jugement humain.\n- Fluidité sur un vrai téléphone : les tests utilisent un rendu logiciel.\n- Safari / iPhone réel (moteur WebKit non testé).\n- Disponibilité des sites marchands (ils bloquent les robots).\n- Exactitude des prix et des FPS : dépend des sources.\n- Fenêtre de partage et boîte d’impression du téléphone : remplacées pendant les tests.\n\n## Détail\n\n| Résultat | Écran | Test |\n|---|---|---|\n`;
md += tests.map(t => `| ${{ expected: '✅', unexpected: '❌', flaky: '⚠️', skipped: '⏭️' }[t.statut]} | ${t.projet} | ${t.titre} |`).join('\n') + '\n';
fs.writeFileSync('RAPPORT.md', md);
if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, md);
console.log(md.split('## Non testable')[0]);
process.exit(bloque ? 1 : 0);
