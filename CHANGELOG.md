# Changelog

Toutes les évolutions notables de ce projet sont consignées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/).

## [Non publié]

### Ajouté

- Mapping axe-core → RGAA (`data/mapping-axe-rgaa.json`) pour axe-core 4.14.1 : 105 règles, dont 67 reprises des tags RGAA natifs d'axe et 38 rattachements proposés (ou marqués hors RGAA), toutes à relire (`relu: false`).
- Script `npm run mapping` : régénère le mapping depuis la version d'axe installée, conserve les entrées relues et signale les changements de tags d'axe et les nouvelles règles à classer.
- Test `npm run test:mapping` (et en CI) : chaque test RGAA cité existe, chaque règle d'axe est classée, aucune règle fantôme.
- Intégration continue GitHub Actions (`.github/workflows/ci.yml`) : `npm test` et `npm run test:recherche` sur chaque push vers `main` et chaque pull request, avec la version de Node de `.nvmrc`.

### Modifié

- Description de `search_criteres` : mentionne les cas particuliers et notes techniques indexés, et le jargon accepté (h1, aria-hidden, skip link…), pour que l'assistant envoie les mots du constat sans les traduire.
- Commentaire d'en-tête de `server.js` : ne fige plus de numéro de version.

## [0.3.0] - 2026-12-18

### Ajouté

- Banc d'essai : requêtes « captcha » (1.4, 1.5) et « aria-hidden » (10.8, 1.2).

### Modifié

- `search_criteres` compare les mots par leur racine (« titres » trouve « titre », « décorative » trouve « décoration ») et ignore les mots vides (« des », « les », « pour »…). « hiérarchie des titres » et « image décorative » placent désormais 9.1 et 1.2 en tête ; réussite du banc d'essai : 97 % → 100 %.
- `search_criteres` indexe aussi les cas particuliers et les notes techniques, avec un poids moitié moindre et seulement pour les mots absents des tests du critère : « décoration », « captcha » ou « aria-hidden » trouvent des critères qui n'en parlent que là, sans faire reculer ceux dont les tests correspondent.

## [0.2.0] - 2026-12-18

### Ajouté

- Banc d'essai de la recherche (`npm run test:recherche`) : 33 requêtes de référence dans `test/requetes.json`, réussite mesurée sur les 3 premiers résultats.
- Lexique de correspondances `data/synonymes.json` : `search_criteres` traduit le jargon d'audit et de dev (« h1 », « placeholder », « skip link », « aria-live »…) en vocabulaire RGAA. Réussite du banc d'essai : 73 % → 97 %.

### Modifié

- Le test de fumée vérifie chaque réponse (résultat ou erreur attendus, contenu clé) et sort avec le code 1 en cas d'écart, pour la CI.

### Corrigé

- `search_criteres` tient compte du nombre d'occurrences de chaque mot (plafonné à 3), ce qui réduit les égalités entre critères.
- `criteres_par_wcag` renvoie une erreur explicite quand aucun critère ne correspond.

## [0.1.0] - 2026-12-17

### Ajouté

- Serveur MCP du référentiel RGAA 4.1.2, en lecture seule, via le transport stdio.
- Outil `get_critere` : critère complet à partir de son numéro.
- Outil `search_criteres` : critères candidats à partir de mots-clés en français.
- Outil `get_glossaire` : définitions du glossaire RGAA.
- Outil `criteres_par_wcag` : critères RGAA liés à un critère de succès WCAG.
- Données officielles du dépôt DISIC/RGAA (v4.1, erratas 4.1.2 intégrés).
- Test de fumée de bout en bout (`npm test`) et script `npm run inspect`.

[Non publié]: https://github.com/becaye/rgaa-mcp/compare/v0.3.0...HEAD
[0.3.0]: https://github.com/becaye/rgaa-mcp/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/becaye/rgaa-mcp/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/becaye/rgaa-mcp/releases/tag/v0.1.0
