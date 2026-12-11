// Fiches les plus regardées de la semaine : lu à chaque publication (publier.yml), avant la construction.
// Source : Cloudflare Web Analytics (vraies visites de navigateurs, pas les robots), pages /produit/… (quandacheter.com et /fr/)
// et /product/… (wanneerkopen.com), des 7 derniers jours complets plus aujourd'hui. Écrit data/populaires.json :
// { genere, depuis, jusqu, vues: { fin de l'adresse: nombre de pages vues } } ; la fin d'adresse (« -8806096361924 ») est commune
// aux trois sites (config/langues.mjs, slugDe), sinon l'adresse entière. Sans clé Cloudflare : rien n'est écrit, aucune pastille.
// Lu par src/lib/populaires.ts.
import fs from "node:fs/promises";
const { CLOUDFLARE_API_TOKEN: CF, CLOUDFLARE_ACCOUNT_ID: ACC } = process.env;
if (!CF || !ACC) { console.log("[populaires] CLOUDFLARE_API_TOKEN ou CLOUDFLARE_ACCOUNT_ID absent : pas de pastille « plus regardés »."); process.exit(0); }
const jour = (d) => new Date(Date.now() - d * 864e5).toISOString().slice(0, 10);
const depuis = jour(7), jusqu = jour(0);
const q = `query($acc: String!, $a: Date!, $b: Date!) { viewer { accounts(filter: { accountTag: $acc }) {
  be: rumPageloadEventsAdaptiveGroups(limit: 10000, filter: { date_geq: $a, date_leq: $b, requestPath_like: "%/produit/%" }) { count dimensions { requestHost requestPath } }
  nl: rumPageloadEventsAdaptiveGroups(limit: 10000, filter: { date_geq: $a, date_leq: $b, requestPath_like: "/product/%" }) { count dimensions { requestHost requestPath } }
} } }`;
try {
  const r = await fetch("https://api.cloudflare.com/client/v4/graphql", { method: "POST", headers: { Authorization: `Bearer ${CF}`, "Content-Type": "application/json" }, body: JSON.stringify({ query: q, variables: { acc: ACC, a: depuis, b: jusqu } }), signal: AbortSignal.timeout(30000) });
  const j = await r.json();
  if (!r.ok || j.errors?.length) throw new Error(`${r.status} ${JSON.stringify(j.errors ?? "").slice(0, 200)}`);
  const a = j.data?.viewer?.accounts?.[0] ?? {}, vues = {};
  for (const g of [...(a.be ?? []), ...(a.nl ?? [])]) {
    if (!/quandacheter\.com|wanneerkopen\.com/.test(g.dimensions.requestHost)) continue;
    const s = g.dimensions.requestPath.match(/\/(?:produit|product)\/([^/?#]+)/)?.[1]; if (!s) continue;
    const k = s.match(/-(s?\d{4,})$/)?.[1] ?? s;
    vues[k] = (vues[k] ?? 0) + g.count;
  }
  await fs.writeFile(new URL("../data/populaires.json", import.meta.url), JSON.stringify({ genere: new Date().toISOString(), depuis, jusqu, vues }));
  console.log(`[populaires] ${Object.keys(vues).length} fiches vues du ${depuis} au ${jusqu}, ${Object.values(vues).reduce((x, y) => x + y, 0)} pages vues.`);
} catch (e) { console.log(`[populaires] lecture impossible, pas de pastille cette fois : ${e.message}`); }
