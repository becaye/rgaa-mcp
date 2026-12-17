// Accès au référentiel RGAA 4.1.2 (données officielles DISIC, Licence Ouverte 2.0)
import { readFileSync } from 'node:fs';

const load = (f) => JSON.parse(readFileSync(new URL(`../data/${f}`, import.meta.url), 'utf8'));
const rawCriteres = load('criteres.json');
const rawGlossaire = load('glossaire.json');

// Retire la syntaxe des liens markdown : [texte](#ancre) -> texte
const clean = (v) =>
  Array.isArray(v) ? v.map(clean)
  : typeof v === 'string' ? v.replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, clean(x)]))
  : v;

// Pour la recherche : minuscules, sans accents
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const flat = (v) => (Array.isArray(v) ? v.map(flat).join(' ') : typeof v === 'object' && v ? Object.values(v).map(flat).join(' ') : String(v ?? ''));

// "9.1.1.1 / 1.1.1 Non-text Content (A)" -> { sc: "1.1.1", libelle: "...", niveau: "A" }
const parseWcag = (ref) => {
  const m = ref.match(/\/\s*([\d.]+)\s+(.*?)\s*\((A+)\)/);
  return m ? { sc: m[1], libelle: m[2], niveau: m[3], en301549: ref.split('/')[0].trim() } : { brut: ref };
};

export const criteres = rawCriteres.topics.flatMap((t) =>
  t.criteria.map(({ criterium: c }) => {
    const refs = Object.assign({}, ...c.references);
    const critere = {
      id: `${t.number}.${c.number}`,
      thematique: t.topic,
      titre: clean(c.title),
      tests: clean(c.tests),
      casParticuliers: clean(c.particularCases) ?? null,
      noteTechnique: clean(c.technicalNote) ?? null,
      wcag: (refs.wcag ?? []).map(parseWcag),
      techniques: refs.techniques ?? [],
    };
    critere._index = norm(`${critere.titre} ${flat(critere.tests)} ${critere.thematique}`);
    return critere;
  })
);

const sansIndex = ({ _index, ...c }) => c;

export function getCritere(id) {
  const c = criteres.find((x) => x.id === id.trim());
  return c ? sansIndex(c) : null;
}

export function searchCriteres(texte, max = 8) {
  const mots = norm(texte).split(/\W+/).filter((m) => m.length > 2);
  return criteres
    .map((c) => ({ c, score: mots.reduce((s, m) => s + (c._index.includes(m) ? 1 : 0) + (norm(c.titre).includes(m) ? 2 : 0), 0) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, max)
    .map(({ c }) => ({ id: c.id, thematique: c.thematique, titre: c.titre }));
}

export const glossaire = rawGlossaire.glossary.flatMap((s) => s.dl.map((e) => ({ terme: clean(e.dt), definition: clean(e.dd) })));

export function getGlossaire(terme) {
  const t = norm(terme);
  return glossaire.filter((e) => norm(e.terme).includes(t));
}

export function critereParWcag(sc) {
  return criteres.filter((c) => c.wcag.some((w) => w.sc === sc)).map((c) => c.id);
}
