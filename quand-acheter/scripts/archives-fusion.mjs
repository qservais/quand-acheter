// Réunit deux copies des anciens prix (serveur OVH et site) au lieu de garder la plus fournie :
// sinon une lecture de secours sur GitHub fait écarter tout le travail du serveur, qui relit alors les mêmes archives.
// node scripts/archives-fusion.mjs <dossier A> <dossier B> <dossier de sortie>   (chacun avec anciens.json et archives.json)
import fs from "node:fs/promises";
import path from "node:path";
const json = async (f, d) => { try { return JSON.parse(await fs.readFile(f, "utf8")); } catch { return d; } };

// anciens.json : { produit: [[date, prix, stock], …] } ; un point par date, le premier lu l'emporte.
export function fusionPrix(a, b) {
  const out = {};
  for (const src of [a, b]) for (const [id, l] of Object.entries(src ?? {})) {
    const m = new Map((out[id] ?? []).map((x) => [x[0], x]));
    for (const x of l ?? []) if (!m.has(x[0])) m.set(x[0], x);
    out[id] = [...m.values()].sort((x, y) => x[0].localeCompare(y[0]));
  }
  return out;
}
// archives.json : { vu: {produit: ",202401,202402"}, liste: {clé: date}, rend: {source: [pages, prix]}, … }.
export function fusionEtat(a = {}, b = {}) {
  const out = { ...b, ...a, vu: {}, liste: { ...(b.liste ?? {}) }, rend: { ...(b.rend ?? {}) } };
  for (const src of [a.vu, b.vu]) for (const [id, v] of Object.entries(src ?? {})) {
    const t = new Set([...(out.vu[id] ?? "").split(","), ...String(v).split(",")].filter(Boolean));
    out.vu[id] = [...t].map((x) => "," + x).join("");
  }
  for (const [k, v] of Object.entries(a.liste ?? {})) { const w = out.liste[k]; out.liste[k] = typeof v === "string" && typeof w === "string" ? (v > w ? v : w) : v ?? w; }
  for (const [k, v] of Object.entries(a.rend ?? {})) { const w = out.rend[k] ?? [0, 0]; out.rend[k] = [Math.max(v[0], w[0]), Math.max(v[1], w[1])]; }
  return out;
}
const total = (p) => Object.values(p).reduce((n, l) => n + l.length, 0);

if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) {
  const [A, B, O] = process.argv.slice(2);
  if (!A || !B || !O) { console.error("usage : node scripts/archives-fusion.mjs <A> <B> <sortie>"); process.exit(1); }
  const [pa, pb, ea, eb] = await Promise.all([json(path.join(A, "anciens.json"), {}), json(path.join(B, "anciens.json"), {}), json(path.join(A, "archives.json"), {}), json(path.join(B, "archives.json"), {})]);
  const p = fusionPrix(pa, pb), e = fusionEtat(ea, eb);
  await fs.mkdir(O, { recursive: true });
  await fs.writeFile(path.join(O, "anciens.json"), JSON.stringify(p)); await fs.writeFile(path.join(O, "archives.json"), JSON.stringify(e));
  console.log(`[archives] fusion : ${total(pa)} + ${total(pb)} → ${total(p)} prix`);
}
