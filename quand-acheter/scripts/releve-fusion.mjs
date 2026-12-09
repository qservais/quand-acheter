// Relevés faits la nuit par notre serveur OVH (serveur/releve.sh, branche donnees-releve) réunis aux données du site.
// node scripts/releve-fusion.mjs <copie de la branche>   → écrit dans data/, et dans $GITHUB_OUTPUT « <relevé>=1 » pour chaque relevé réussi
// (le workflow saute alors l'étape correspondante ; sinon GitHub la fait lui-même, comme avant).
// Rien n'est perdu d'un côté ou de l'autre : fiches (prix réunis par date), offres (la plus récente, sauf pour les vendeurs relus
// par le serveur, dont il a la liste à jour), courbes bol (réunies par date), noms néerlandais (ceux du site d'abord).
import fs from "node:fs/promises";
import path from "node:path";
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), DATA = path.join(RACINE, "data");
const json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };
const recent = (r) => r?.seenAt ?? r?.lastSeen ?? "";

// Fiche : la plus récemment relevée sert de base ; les points de prix des deux sont réunis (un par date, archive à part).
export function fiche(a, b) {
  if (!a) return b; if (!b) return a;
  const [n, v] = recent(b) > recent(a) ? [b, a] : [a, b], pts = new Map(), cle = (h) => `${h.d}|${h.a ? 1 : 0}`;
  for (const h of v.history ?? []) pts.set(cle(h), h);
  for (const h of n.history ?? []) pts.set(cle(h), h);
  const out = { ...n, history: [...pts.values()].sort((x, y) => x.d.localeCompare(y.d) || (y.a ? 1 : 0) - (x.a ? 1 : 0)) };
  for (const k of ["gtin", "image", "brand", "mpn"]) if (out[k] == null && v[k] != null) out[k] = v[k];
  if (v.firstSeen && (!out.firstSeen || v.firstSeen < out.firstSeen)) out.firstSeen = v.firstSeen;
  if ((v.lastSeen ?? "") > (out.lastSeen ?? "")) out.lastSeen = v.lastSeen;
  return out;
}
// Offres : pour un vendeur relu par le serveur, sa version fait foi (une offre disparue chez lui disparaît), sauf ajout du site après son passage.
export function offres(a, b, vendeurs, jour) {
  const out = { seen: { ...a.seen }, map: { ...a.map }, offers: {} };
  for (const k of vendeurs) { if (b.seen?.[k]) out.seen[k] = b.seen[k]; if (b.map?.[k]) out.map[k] = b.map[k]; }
  for (const id of new Set([...Object.keys(a.offers ?? {}), ...Object.keys(b.offers ?? {})])) {
    const x = a.offers?.[id] ?? {}, y = b.offers?.[id] ?? {}, l = {};
    for (const k of new Set([...Object.keys(x), ...Object.keys(y)])) {
      const o = vendeurs.has(k) ? (y[k] ?? (x[k]?.d > jour ? x[k] : undefined)) : ((y[k]?.d ?? "") > (x[k]?.d ?? "") ? y[k] : x[k] ?? y[k]);
      if (o) l[k] = o;
    }
    if (Object.keys(l).length) out.offers[id] = l;
  }
  return out;
}
// Courbes bol : points [date, prix] réunis, un par date.
export function courbes(a, b) {
  const out = { ...a };
  for (const [id, y] of Object.entries(b)) {
    const x = a[id]; if (!x) { out[id] = y; continue; }
    const m = new Map([...(x.h ?? []), ...(y.h ?? [])].map((p) => [p[0], p]));
    out[id] = { ...x, ...y, v: [x.v, y.v].filter(Boolean).sort().at(-1), h: [...m.values()].sort((p, q) => p[0].localeCompare(q[0])).slice(-200) };
  }
  return out;
}

async function main() {
  const DOSSIER = process.argv[2]; if (!DOSSIER) { console.error("usage : node scripts/releve-fusion.mjs <copie de la branche donnees-releve>"); process.exit(1); }
  const etat = await json(path.join(DOSSIER, "etat.json"), null);
  if (!etat) { console.log("[serveur] pas de relevé du serveur"); return; }
  const age = (Date.now() - Date.parse(etat.genere)) / 36e5;
  if (!(age < 20)) { console.log(`[serveur] relevé du ${etat.genere} trop ancien, ignoré : GitHub fait ces relevés lui-même`); return; }
  const jour = etat.genere.slice(0, 10), vendeurs = new Set(etat.scripts?.offres === "ok" ? etat.vendeurs ?? [] : []), n = { fiches: 0, neuves: 0, autres: [] };
  const SRC = path.join(DOSSIER, "data");
  // Relevés retirés (Steam, 9 décembre 2026) : un dépôt du serveur plus ancien ne les remet pas dans le site.
  const RETIRE = (f) => f.startsWith("steam-") || f === "steam.json";
  for (const f of await fs.readdir(path.join(SRC, "products")).catch(() => [])) {
    if (RETIRE(f)) continue;
    const b = await json(path.join(SRC, "products", f), null); if (!b?.id) continue;
    const cible = path.join(DATA, "products", f), a = await json(cible, null);
    await fs.writeFile(cible, JSON.stringify(fiche(a, b))); n.fiches++; if (!a) n.neuves++;
  }
  for (const f of await fs.readdir(SRC).catch(() => [])) {
    if (!f.endsWith(".json") || RETIRE(f)) continue;
    const b = await json(path.join(SRC, f), null), cible = path.join(DATA, f); if (!b) continue;
    if (f === "offers.json") await fs.writeFile(cible, JSON.stringify(offres(await json(cible, { seen: {}, map: {}, offers: {} }), b, vendeurs, jour)));
    else if (f === "bol.json") await fs.writeFile(cible, JSON.stringify(courbes(await json(cible, {}), b)));
    else if (f === "nl.json") { const a = await json(cible, { rayons: {}, p: {} }), r = { ...b.rayons, ...a.rayons }; for (const [k, v] of Object.entries(b.rayons ?? {})) if ((v?.d ?? "") > (a.rayons?.[k]?.d ?? "")) r[k] = v;
      const p = { ...b.p, ...a.p }; await fs.writeFile(cible, JSON.stringify({ rayons: r, p: Object.fromEntries(Object.entries(p).sort(([x], [y]) => x.localeCompare(y))) }, null, 0).replace(/(\],|\{)"(?=[a-z]+-)/g, '$1\n"') + "\n"); }
    else { await fs.copyFile(path.join(SRC, f), cible); } // état d'un relevé : écrit par lui seul
    n.autres.push(f);
  }
  const ok = Object.entries(etat.scripts ?? {}).filter(([, v]) => v === "ok").map(([k]) => k);
  console.log(`[serveur] relevé du ${etat.genere} (${ok.join(", ") || "aucun réussi"}) : ${n.fiches} fiches réunies dont ${n.neuves} nouvelles, ${n.autres.join(", ") || "aucun autre fichier"}`);
  if (process.env.GITHUB_OUTPUT) await fs.appendFile(process.env.GITHUB_OUTPUT, ok.map((k) => `${k}=1\n`).join(""));
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) main().catch((e) => { console.error(e); process.exit(1); });
