// Vérifie data/mapping-axe-rgaa.json contre le référentiel et la version d'axe-core installée.
// Code de sortie 1 en cas d'erreur (utilisable en CI).
//   npm run test:mapping
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { getCritere } from '../src/rgaa.js';

const axe = createRequire(import.meta.url)('axe-core');
const { axe: versionMapping, regles } = JSON.parse(readFileSync(new URL('../data/mapping-axe-rgaa.json', import.meta.url), 'utf8'));

const erreurs = [];
const avertissements = [];

// Chaque test cité existe dans le RGAA 4.1.2 (« 6.2.1 » : critère 6.2, test 1)
const testExiste = (t) => {
  const m = t.match(/^(\d+\.\d+)\.(\d+)$/);
  return Boolean(m && getCritere(m[1])?.tests?.[m[2]]);
};
for (const [id, r] of Object.entries(regles)) {
  for (const t of r.tests) if (!testExiste(t)) erreurs.push(`${id} : le test RGAA ${t} n'existe pas.`);
  if (!r.tests.length && !r.hors_rgaa) erreurs.push(`${id} : ni test RGAA ni « hors_rgaa » (règle à classer).`);
  if (r.tests.length && r.hors_rgaa) erreurs.push(`${id} : à la fois des tests et « hors_rgaa ».`);
}

// Le mapping suit la version d'axe installée : aucune règle oubliée, aucune règle fantôme
const reglesAxe = new Set(axe.getRules().map((r) => r.ruleId));
for (const id of reglesAxe) if (!regles[id]) erreurs.push(`${id} : règle axe absente du mapping (lance npm run mapping).`);
for (const id of Object.keys(regles)) if (!reglesAxe.has(id)) erreurs.push(`${id} : règle absente d'axe ${axe.version} (lance npm run mapping).`);
if (versionMapping !== axe.version) avertissements.push(`mapping généré pour axe ${versionMapping}, axe installé : ${axe.version}.`);

const liste = Object.values(regles);
const relues = liste.filter((r) => r.relu).length;
console.log(`Mapping axe ${versionMapping} : ${liste.length} règles, ${relues} relues (${Math.round((100 * relues) / liste.length)} %)`);
for (const a of avertissements) console.log(`AVERTISSEMENT ${a}`);
for (const e of erreurs) console.log(`KO ${e}`);
console.log(erreurs.length ? `\n${erreurs.length} erreur(s)` : 'Mapping cohérent avec le RGAA et axe');
process.exit(erreurs.length ? 1 : 0);
