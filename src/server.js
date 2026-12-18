// Serveur MCP RGAA : référentiel seul (lecture), transport stdio. Version : voir package.json
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod/v4';
import { readFileSync } from 'node:fs';
import { getCritere, searchCriteres, getGlossaire, critereParWcag } from './rgaa.js';

const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

const json = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const erreur = (msg) => ({ content: [{ type: 'text', text: msg }], isError: true });

serveStdio(() => {
  const server = new McpServer({ name: 'rgaa', version });

  server.registerTool('get_critere', {
    title: 'Critère RGAA',
    description:
      "Renvoie un critère du RGAA 4.1.2 : intitulé, tests numérotés, cas particuliers, notes techniques, " +
      "références WCAG 2.1 / EN 301 549. À appeler AVANT de citer un critère ou un test dans un constat d'audit.",
    inputSchema: { id: z.string().describe('Numéro du critère, ex. "1.1" ou "11.10"') },
  }, async ({ id }) => {
    const c = getCritere(id);
    return c ? json(c) : erreur(`Critère "${id}" introuvable. Utilise search_criteres pour le retrouver.`);
  });

  server.registerTool('search_criteres', {
    title: 'Rechercher des critères RGAA',
    description:
      "Recherche par mots-clés dans le RGAA 4.1.2 (intitulés, tests, cas particuliers, notes techniques). " +
      "Accepte le vocabulaire RGAA comme le jargon d'audit ou de dev, en français ou en anglais (ex. h1, placeholder, " +
      "aria-hidden, skip link, tabindex, lecteur d'écran) : envoie les mots du constat tels quels, sans les traduire. " +
      "Renvoie les critères candidats (id, thématique, titre), du plus au moins pertinent. À utiliser pour rattacher " +
      "un constat au bon critère, puis vérifier avec get_critere avant de le citer.",
    inputSchema: {
      texte: z.string().describe('Mots-clés, ex. "contraste texte" ou "intitulé de lien"'),
      max: z.number().int().min(1).max(20).optional().describe('Nombre max de résultats (défaut 8)'),
    },
  }, async ({ texte, max }) => json(searchCriteres(texte, max)));

  server.registerTool('get_glossaire', {
    title: 'Glossaire RGAA',
    description: "Renvoie la ou les définitions du glossaire RGAA dont le terme contient le texte donné (ex. \"porteuse d'information\").",
    inputSchema: { terme: z.string() },
  }, async ({ terme }) => {
    const r = getGlossaire(terme);
    return r.length ? json(r) : erreur(`Aucune entrée de glossaire pour "${terme}".`);
  });

  server.registerTool('criteres_par_wcag', {
    title: 'Critères RGAA liés à un critère WCAG',
    description: 'Renvoie les critères RGAA qui référencent un critère de succès WCAG (ex. "1.4.3").',
    inputSchema: { sc: z.string().describe('Critère de succès WCAG, ex. "1.4.3"') },
  }, async ({ sc }) => {
    const ids = critereParWcag(sc.trim());
    return ids.length
      ? json(ids)
      : erreur(`Aucun critère RGAA ne référence le critère de succès WCAG "${sc}". Vérifie le numéro (ex. "1.4.3").`);
  });

  return server;
});
