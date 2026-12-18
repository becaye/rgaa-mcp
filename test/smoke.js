// Test de fumée : lance le serveur en stdio, appelle chaque outil et vérifie les réponses.
// Code de sortie 1 si une vérification échoue (utilisable en CI).
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const client = new Client({ name: 'smoke-test', version: '1.0.0' });
await client.connect(new StdioClientTransport({ command: 'node', args: ['src/server.js'] }));

let echecs = 0;
const verifier = (ok, libelle, detail = '') => {
  console.log(`${ok ? 'OK ' : 'KO '} ${libelle}${!ok && detail ? `\n    ${detail}` : ''}`);
  if (!ok) echecs++;
};

const attendus = ['get_critere', 'search_criteres', 'get_glossaire', 'criteres_par_wcag'];
const { tools } = await client.listTools();
const noms = tools.map((t) => t.name);
verifier(attendus.every((n) => noms.includes(n)), `outils déclarés : ${noms.join(', ')}`);

// erreur : true si l'appel doit renvoyer isError ; controle : vérifie le contenu d'une réponse réussie
const cas = [
  { outil: 'get_critere', args: { id: '1.1' }, controle: (r) => r.id === '1.1' && Object.keys(r.tests).length > 0 },
  { outil: 'search_criteres', args: { texte: 'ordre de tabulation', max: 3 }, controle: (r) => r[0]?.id === '12.8' && r.length <= 3 },
  { outil: 'get_glossaire', args: { terme: 'lien' }, controle: (r) => r.length > 0 && r.every((e) => e.terme && e.definition) },
  { outil: 'criteres_par_wcag', args: { sc: '2.4.7' }, controle: (r) => r.includes('10.7') },
  { outil: 'criteres_par_wcag', args: { sc: '9.9.9' }, erreur: true },
  { outil: 'get_critere', args: { id: '99.9' }, erreur: true },
  { outil: 'get_glossaire', args: { terme: 'zzz-inexistant' }, erreur: true },
];

for (const { outil, args, erreur = false, controle } of cas) {
  const libelle = `${outil} ${JSON.stringify(args)} → ${erreur ? 'erreur' : 'résultat'}`;
  try {
    const r = await client.callTool({ name: outil, arguments: args });
    const texte = r.content?.[0]?.text ?? '';
    if (Boolean(r.isError) !== erreur) {
      verifier(false, libelle, `réponse inattendue : ${texte.slice(0, 200)}`);
    } else if (controle) {
      let ok = false;
      try { ok = controle(JSON.parse(texte)); } catch { /* JSON invalide : échec */ }
      verifier(ok, libelle, `contenu inattendu : ${texte.slice(0, 200)}`);
    } else {
      verifier(true, libelle);
    }
  } catch (e) {
    verifier(false, libelle, `appel en échec : ${e.message}`);
  }
}

await client.close();
console.log(echecs ? `\n${echecs} vérification(s) en échec` : '\nToutes les vérifications passent');
process.exit(echecs ? 1 : 0);
