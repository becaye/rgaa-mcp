# Changelog

Toutes les évolutions notables de ce projet sont consignées ici.

Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et le projet respecte le [versionnage sémantique](https://semver.org/lang/fr/).

## [Non publié]

## [0.1.0] - 2026-12-17

### Ajouté

- Serveur MCP du référentiel RGAA 4.1.2, en lecture seule, via le transport stdio.
- Outil `get_critere` : critère complet à partir de son numéro.
- Outil `search_criteres` : critères candidats à partir de mots-clés en français.
- Outil `get_glossaire` : définitions du glossaire RGAA.
- Outil `criteres_par_wcag` : critères RGAA liés à un critère de succès WCAG.
- Données officielles du dépôt DISIC/RGAA (v4.1, erratas 4.1.2 intégrés).
- Test de fumée de bout en bout (`npm test`) et script `npm run inspect`.

[Non publié]: https://github.com/becaye/rgaa-mcp/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/becaye/rgaa-mcp/releases/tag/v0.1.0
