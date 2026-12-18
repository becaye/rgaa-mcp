// Banc d'essai de search_criteres : pour chaque requête de test/requetes.json,
// vérifie qu'un des critères attendus sort dans les N premiers résultats.
// Usage : npm run test:recherche            (N = 3)
//         npm run test:recherche -- --top 5
//         npm run test:recherche -- --min 80 (code de sortie 1 sous 80 % de réussite)
import { readFileSync } from 'node:fs';
import { searchCriteres } from '../src/rgaa.js';

const arg = (nom, defaut) => {
  const i = process.argv.indexOf(`--${nom}`);
  return i > -1 ? Number(process.argv[i + 1]) : defaut;
};
const top = arg('top', 3);
const min = arg('min', 0);

const requetes = JSON.parse(readFileSync(new URL('./requetes.json', import.meta.url), 'utf8'));
const parType = {};
let reussies = 0;

for (const { requete, attendus, type = 'autre' } of requetes) {
  const ids = searchCriteres(requete, 20).map((c) => c.id);
  const rang = ids.findIndex((id) => attendus.includes(id)) + 1; // 0 = absent
  const ok = rang > 0 && rang <= top;
  reussies += ok;
  (parType[type] ??= { ok: 0, total: 0 }).total++;
  parType[type].ok += ok;
  console.log(
    `${ok ? 'OK ' : 'KO '} ${requete.padEnd(34)} attendu ${attendus.join(', ').padEnd(11)}` +
    ` ${rang ? `rang ${rang}` : 'absent'}  →  ${ids.slice(0, top).join(', ') || '(aucun résultat)'}`
  );
}

const pct = (ok, total) => Math.round((100 * ok) / total);
console.log(`\nRéussite (top ${top}) : ${reussies}/${requetes.length} (${pct(reussies, requetes.length)} %)`);
for (const [type, { ok, total }] of Object.entries(parType)) console.log(`  ${type.padEnd(8)} ${ok}/${total} (${pct(ok, total)} %)`);

if (pct(reussies, requetes.length) < min) process.exit(1);
