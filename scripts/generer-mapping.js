// Génère ou met à jour data/mapping-axe-rgaa.json à partir des règles de la version d'axe-core installée.
//
// - Règle taguée RGAA par axe (« RGAA-x.y.z ») : on reprend ses tests, source « axe ».
// - Règle sans tag RGAA : on applique la proposition de PROPOSITIONS ci-dessous, source « proposition ».
// - Entrée marquée « relu »: true : décision humaine, conservée telle quelle (seuls « aide » et
//   « tags_axe » sont rafraîchis). Si les tags d'axe ont changé depuis, le script le signale.
//
// Usage : npm run mapping
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const axe = require('axe-core');
const FICHIER = new URL('../data/mapping-axe-rgaa.json', import.meta.url);

// Propositions pour les règles qu'axe ne rattache pas au RGAA. À trancher à la relecture.
// tests: [] + hors_rgaa: true = la règle ne correspond à aucun test du RGAA 4.1.2.
const hors = (note) => ({ tests: [], hors_rgaa: true, note });
const PROPOSITIONS = {
  'accesskeys': hors("Bonne pratique axe : aucun test RGAA ne porte sur l'unicité des accesskey."),
  'aria-allowed-role': { tests: ['7.1.1'], note: 'Bonne pratique axe : rôle inadapté à l\'élément. Rattachement au rôle du composant (7.1.1) à confirmer.' },
  'aria-braille-equivalent': { tests: ['7.1.1'], note: 'Propriété ARIA braille sans équivalent non braille : nom ou description du composant.' },
  'aria-dialog-name': { tests: ['7.1.1'], note: 'Modale sans nom accessible.' },
  'aria-roledescription': hors('Règle dépréciée par axe.'),
  'aria-text': hors('Bonne pratique axe, role="text" non standard.'),
  'aria-tooltip-name': { tests: ['7.1.1'], note: 'Infobulle ARIA sans nom accessible.' },
  'aria-treeitem-name': { tests: ['7.1.1'], note: "Élément d'arborescence ARIA sans nom accessible." },
  'audio-caption': hors('Règle dépréciée par axe. Pour un média audio seul, le RGAA demande une transcription (4.1), pas des sous-titres.'),
  'avoid-inline-spacing': { tests: ['10.12.1'], note: 'Espacements fixés en style inline avec !important, non redéfinissables.' },
  'color-contrast-enhanced': hors('Contraste renforcé, niveau AAA (WCAG 1.4.6) : hors RGAA.'),
  'duplicate-id-active': { tests: ['8.2.1'], note: 'Dépréciée par axe (WCAG 2.2 a retiré le 4.1.1), mais le RGAA 4.1.2 maintient la validité du code (8.2).' },
  'duplicate-id': { tests: ['8.2.1'], note: 'Dépréciée par axe (WCAG 2.2 a retiré le 4.1.1), mais le RGAA 4.1.2 maintient la validité du code (8.2).' },
  'empty-heading': { tests: ['9.1.2'], note: 'Titre vide : contenu du titre non pertinent.' },
  'empty-table-header': { tests: ['5.6.1', '5.6.2'], note: 'En-tête de tableau vide. Rattachement à confirmer selon le rôle réel de la cellule.' },
  'frame-tested': hors('Règle technique d\'axe : cadre non analysé.'),
  'heading-order': { tests: ['9.1.1'], note: 'Saut de niveau de titre : hiérarchie à évaluer. Un saut n\'est pas forcément une non-conformité.', statut: 'a_valider' },
  'hidden-content': hors("Règle technique d'axe : contenu caché non analysé."),
  'identical-links-same-purpose': hors('Niveau AAA (WCAG 2.4.9) : hors RGAA.'),
  'image-redundant-alt': hors("Bonne pratique axe. À examiner : l'image est peut-être décorative (1.2.1) ou son alternative non pertinente (1.3.1)."),
  'label-title-only': hors("Le RGAA accepte l'attribut title comme étiquette (11.1.1) ; l'étiquette visible relève de 11.1.3."),
  'landmark-banner-is-top-level': hors('Bonne pratique axe sur l\'imbrication des landmarks.'),
  'landmark-complementary-is-top-level': hors('Règle dépréciée par axe.'),
  'landmark-contentinfo-is-top-level': hors('Bonne pratique axe sur l\'imbrication des landmarks.'),
  'landmark-main-is-top-level': hors('Bonne pratique axe sur l\'imbrication des landmarks.'),
  'landmark-no-duplicate-banner': { tests: ['9.2.1'], note: 'Plusieurs zones d\'en-tête : structure du document à vérifier.', statut: 'a_valider' },
  'landmark-no-duplicate-contentinfo': { tests: ['9.2.1'], note: 'Plusieurs pieds de page : structure du document à vérifier.', statut: 'a_valider' },
  'landmark-no-duplicate-main': { tests: ['9.2.1'], note: '9.2.1 exige une balise <main> visible unique.' },
  'landmark-one-main': { tests: ['9.2.1'], note: '9.2.1 exige que le contenu principal soit structuré via <main>.' },
  'landmark-unique': hors('Bonne pratique axe : landmarks de même rôle sans nom distinct.'),
  'meta-refresh-no-exceptions': hors('Niveau AAA (WCAG 2.2.4, 3.2.5) : hors RGAA. Le cas A est couvert par meta-refresh (13.1.2).'),
  'meta-viewport-large': hors('Bonne pratique axe (zoom à 500 %). Le cas AA est couvert par meta-viewport (10.4.2).'),
  'page-has-heading-one': hors("Le RGAA n'exige pas de titre de niveau 1. La hiérarchie relève de 9.1.1."),
  'presentation-role-conflict': hors('Bonne pratique axe : élément présentationnel focalisable ou porteur d\'attributs ARIA globaux.'),
  'scope-attr-valid': { tests: ['5.7.2'], note: 'Attribut scope mal utilisé sur un en-tête.' },
  'summary-name': { tests: ['7.1.1'], note: 'Élément <summary> sans nom accessible.' },
  'tabindex': { tests: ['12.8.1'], note: 'tabindex positif : ordre de tabulation à vérifier.', statut: 'a_valider' },
  'target-size': hors('Taille des cibles (WCAG 2.2, 2.5.8) : absent du RGAA 4.1.2, fondé sur WCAG 2.1.'),
};

const tagsRgaa = (tags) => tags.filter((t) => /^RGAA-\d/.test(t)).map((t) => t.slice(5));
const memes = (a = [], b = []) => a.length === b.length && a.every((x, i) => x === b[i]);

const existant = existsSync(FICHIER) ? JSON.parse(readFileSync(FICHIER, 'utf8')) : { regles: {} };
const regles = {};
const alertes = [];

for (const r of axe.getRules().sort((a, b) => a.ruleId.localeCompare(b.ruleId))) {
  const id = r.ruleId;
  const tags_axe = tagsRgaa(r.tags);
  const ancien = existant.regles?.[id];
  const base = { aide: r.help, tags_axe };

  if (ancien?.relu) {
    if (!memes(ancien.tags_axe, tags_axe)) {
      alertes.push(`${id} : axe a changé ses tags RGAA (${ancien.tags_axe.join(', ') || 'aucun'} → ${tags_axe.join(', ') || 'aucun'}), relis cette entrée.`);
    }
    regles[id] = { ...ancien, ...base };
    continue;
  }

  if (tags_axe.length) {
    regles[id] = { ...base, tests: tags_axe, source: 'axe', relu: false };
  } else if (PROPOSITIONS[id]) {
    regles[id] = { ...base, ...PROPOSITIONS[id], source: 'proposition', relu: false };
  } else {
    regles[id] = { ...base, tests: [], source: 'a_classer', relu: false, note: 'Nouvelle règle axe sans tag RGAA : à classer.' };
    alertes.push(`${id} : nouvelle règle axe sans tag RGAA, à classer.`);
  }
}

for (const id of Object.keys(existant.regles ?? {})) {
  if (!regles[id]) alertes.push(`${id} : règle absente d'axe ${axe.version}, retirée du mapping.`);
}

writeFileSync(FICHIER, JSON.stringify({ axe: axe.version, rgaa: '4.1.2', regles }, null, 2) + '\n');

const liste = Object.values(regles);
const compte = (f) => liste.filter(f).length;
console.log(`Mapping écrit pour axe-core ${axe.version} : ${liste.length} règles`);
console.log(`  taguées RGAA par axe : ${compte((r) => r.source === 'axe')}`);
console.log(`  propositions         : ${compte((r) => r.source === 'proposition')}`);
console.log(`  à classer            : ${compte((r) => r.source === 'a_classer')}`);
console.log(`  relues               : ${compte((r) => r.relu)} / ${liste.length}`);
if (alertes.length) console.log(`\nÀ regarder :\n- ${alertes.join('\n- ')}`);
