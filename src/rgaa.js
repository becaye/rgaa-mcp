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
// "Lecteur d'écran" -> "lecteur d ecran" : mots normalisés séparés par une espace
const tokens = (s) => norm(s).split(/\W+/).filter(Boolean).join(' ');
// Racine d'un mot normalisé (racinisation légère du français) : retire le pluriel,
// le féminin et quelques suffixes de dérivation, pour que « titres » rejoigne « titre »,
// « décorative » rejoigne « décoration », etc.
const SUFFIXES = ['issement', 'ations', 'ation', 'ements', 'ement', 'atives', 'ative', 'atifs', 'atif', 'ives', 'ive', 'ifs', 'if', 'euses', 'euse', 'eurs', 'eur', 'ees', 'ee', 'es', 'e', 's', 'x'];
const racine = (mot) => {
  for (const suf of SUFFIXES) if (mot.endsWith(suf) && mot.length - suf.length >= 3) return mot.slice(0, -suf.length);
  return mot;
};
// Mots vides : trop fréquents pour départager les critères (« des » donnerait à 4.3,
// « des sous-titres », un bonus d'intitulé sur la requête « hiérarchie des titres »)
const MOTS_VIDES = new Set(['les', 'des', 'une', 'aux', 'par', 'pour', 'dans', 'sur', 'avec', 'est', 'sont', 'chaque', 'qui', 'que', 'ces', 'cette']);
// Texte -> " racine racine ... " (espaces aux bords pour chercher en début de mot)
const racines = (s) => ` ${norm(s).split(/\W+/).filter(Boolean).map(racine).join(' ')} `;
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
    critere._index = racines(`${critere.titre} ${flat(critere.tests)} ${critere.thematique}`);
    critere._titre = racines(critere.titre);
    // Cas particuliers et notes techniques : indexés à part, avec un poids plus faible
    critere._annexe = racines(`${flat(critere.casParticuliers)} ${flat(critere.noteTechnique)}`);
    return critere;
  })
);

const sansIndex = ({ _index, _titre, _annexe, ...c }) => c;

// Lexique : jargon d'audit ou de dev -> vocabulaire du RGAA (data/synonymes.json)
const lexique = load('synonymes.json').map(({ termes, rgaa }) => ({ termes: termes.map((t) => ` ${tokens(t)} `), rgaa }));

// Poids des cas particuliers et notes techniques, par rapport aux tests
const POIDS_ANNEXE = 0.5;
// Nombre d'occurrences de `mot` dans `texte`
const occurrences = (texte, mot) => texte.split(mot).length - 1;

export function getCritere(id) {
  const c = criteres.find((x) => x.id === id.trim());
  return c ? sansIndex(c) : null;
}

export function searchCriteres(texte, max = 8) {
  // Ajoute à la requête le vocabulaire RGAA des termes du lexique qu'elle contient (mots entiers)
  const requete = ` ${tokens(texte)} `;
  const ajouts = lexique.filter((e) => e.termes.some((t) => requete.includes(t))).map((e) => e.rgaa);
  const mots = norm([texte, ...ajouts].join(' ')).split(/\W+/).filter((m) => m.length > 2 && !MOTS_VIDES.has(m));
  // Comparaison par racine, en début de mot (« lang » trouve « langue »)
  const cles = mots.map((m) => ` ${racine(m)}`);
  // Score par racine : occurrences dans l'intitulé, les tests et la thématique (plafonnées
  // à 3, pour ne pas favoriser les critères longs) ; à défaut, occurrences dans les cas
  // particuliers et notes techniques, au poids POIDS_ANNEXE (en repli seulement : les
  // additionner ferait remonter les critères à longues notes sur des mots courants
  // comme « titre » ou « champ ») ; + 2 si la racine figure dans l'intitulé
  const score = (c, m) =>
    (Math.min(occurrences(c._index, m), 3) || POIDS_ANNEXE * Math.min(occurrences(c._annexe, m), 3)) +
    (c._titre.includes(m) ? 2 : 0);
  return criteres
    .map((c) => ({ c, score: cles.reduce((s, m) => s + score(c, m), 0) }))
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
