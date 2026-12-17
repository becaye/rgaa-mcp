// Test de fumée : lance le serveur en stdio et appelle chaque outil
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'smoke-test', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['src/server.js'] }));

const { tools } = await client.listTools();
console.log('Outils :', tools.map((t) => t.name).join(', '));

for (const [name, args] of [
  ['get_critere', { id: '1.1' }],
  ['search_criteres', { texte: 'ordre de tabulation', max: 3 }],
  ['get_glossaire', { terme: 'lien' }],
  ['criteres_par_wcag', { sc: '2.4.7' }],
  ['get_critere', { id: '99.9' }],
]) {
  const r = await client.callTool({ name, arguments: args });
  console.log(`\n${name} ${JSON.stringify(args)}${r.isError ? ' [erreur attendue ?]' : ''}\n`, r.content[0].text.slice(0, 300));
}
await client.close();
