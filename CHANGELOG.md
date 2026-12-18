# Changelog

Toutes les évolutions notables de ce projet sont consignées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/).

## [Non publié]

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

[Non publié]: https://github.com/becaye/rgaa-mcp/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/becaye/rgaa-mcp/compare/v0.1.0...v0.2.0
[0.1.0]: https://github.com/becaye/rgaa-mcp/releases/tag/v0.1.0
