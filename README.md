# RGAA MCP

[![Dernière version publiée](https://img.shields.io/github/v/release/becaye/rgaa-mcp?label=version)](https://github.com/becaye/rgaa-mcp/releases/latest)

Serveur MCP du référentiel **RGAA 4.1.2** : il sert les critères, les tests, les cas particuliers, les notes techniques, le glossaire et les correspondances WCAG / EN 301 549 aux assistants compatibles MCP.

**v0.1 : référentiel seul, en lecture, via le transport stdio.** L'inspection de pages (Playwright + axe) arrivera dans une étape suivante.

## Outils

| Outil | Rôle |
|---|---|
| `get_critere` | Critère complet à partir de son numéro (`"3.2"`) |
| `search_criteres` | Critères candidats à partir de mots-clés en français |
| `get_glossaire` | Définitions du glossaire RGAA |
| `criteres_par_wcag` | Critères RGAA liés à un critère de succès WCAG (`"1.4.3"`) |

## Installation

Prérequis : Node.js 22 ou plus.

```bash
npm install
npm test          # test de fumée : lance le serveur et appelle chaque outil
npm run test:recherche   # banc d'essai de search_criteres (test/requetes.json)
npm run inspect   # ouvre MCP Inspector pour tester les outils à la main
```

## Brancher le serveur

### Claude Code
```bash
claude mcp add rgaa -- node /CHEMIN/ABSOLU/rgaa-mcp/src/server.js
```

### Claude Desktop
Ajoute cette entrée dans `~/Library/Application Support/Claude/claude_desktop_config.json`, puis redémarre l'application :
```json
{
  "mcpServers": {
    "rgaa": {
      "command": "node",
      "args": ["/CHEMIN/ABSOLU/rgaa-mcp/src/server.js"]
    }
  }
}
```

Si Claude Desktop ne trouve pas `node` (installation via nvm), mets le chemin complet que donne `which node`.

### Autre client MCP
Le serveur utilise le transport stdio : le client le lance lui-même avec `node`. La plupart des clients acceptent une configuration de ce type (le nom du fichier et l'emplacement varient selon le client) :
```json
{
  "mcpServers": {
    "rgaa": {
      "command": "node",
      "args": ["/CHEMIN/ABSOLU/rgaa-mcp/src/server.js"]
    }
  }
}
```

Pour les clients qui demandent une ligne de commande plutôt qu'un fichier, indique `node /CHEMIN/ABSOLU/rgaa-mcp/src/server.js`. Comme pour Claude Desktop, utilise le chemin complet de `node` si le client ne le trouve pas.

## Données

Les fichiers `data/criteres.json` et `data/glossaire.json` proviennent du dépôt officiel [DISIC/RGAA](https://github.com/DISIC/RGAA) (`v4.1/JSON`, dernier commit 404bbad du 6 février 2023, erratas 4.1.2 intégrés), sous [Licence Ouverte 2.0](https://github.com/DISIC/RGAA/blob/master/LICENSE.md).

Pour les mettre à jour, il suffit de remplacer les deux fichiers.

`data/synonymes.json` est propre au projet : c'est le lexique qui traduit le jargon d'audit ou de dev en vocabulaire RGAA pour `search_criteres`. Chaque entrée associe des `termes` (comparés en mots entiers, sans accents ni majuscules) à des mots du RGAA ajoutés à la requête. Après une modification, lance `npm run test:recherche` pour vérifier qu'aucune requête ne régresse.

## Structure

```
src/rgaa.js     chargement, nettoyage des liens markdown, recherche
src/server.js   déclaration des outils MCP
test/smoke.js   test de fumée de bout en bout
data/           référentiel officiel
```

## Versions

Le projet suit le [versionnage sémantique](https://semver.org/lang/fr/). L'historique est dans [CHANGELOG.md](CHANGELOG.md), et chaque version a son tag et sa [release GitHub](https://github.com/becaye/rgaa-mcp/releases).

Pour publier une nouvelle version :

1. Déplacer les entrées de « Non publié » dans `CHANGELOG.md` sous une nouvelle section datée, et mettre à jour les liens en bas du fichier.
2. Lancer `npm version patch` (correctif), `minor` (nouvelle fonctionnalité) ou `major` (changement incompatible) : cela met à jour `package.json`, crée le commit et le tag `vX.Y.Z`. Le serveur lit sa version dans `package.json`.
3. Pousser : `git push --follow-tags`.
4. Créer la release : `gh release create vX.Y.Z --title vX.Y.Z --notes "…"`, en reprenant la section du CHANGELOG.
