// Fichiers lus par l'extension Chrome (extension/) : /api/ext/e/<hh>.json et /api/ext/u/<hh>.json, hh = 2 premiers caractères de l'empreinte
// du code EAN ou de l'adresse de la page (extension/src/commun.mjs). Mêmes fichiers pour tout le monde : l'extension ne dit jamais quelle page est ouverte, elle compare chez elle.
// Mêmes prix que les fiches (offers.ts : relevés de moins de 8 jours, en stock d'abord) ; l'extension n'en signale que de 4 jours au plus.
import fs from "node:fs";
import path from "node:path";
import { live, withVerdict } from "./data";
import { offers } from "./offers";
import { off } from "./collections";
import { LANGUE } from "./langue";
import { enNeerlandais, SEULS_NL, slugDe, urlDe } from "../../config/langues.mjs";
import { cleAdresse, cleFichierAdresse, ean13, empreinte, type Entree, type Fichier, type Offre } from "../../extension/src/commun.mjs";
import { MERCHANTS } from "../../config/merchants.mjs";
import { SELLERS } from "../../config/sellers.mjs";

type Lot = { e: Map<string, Fichier>; u: Map<string, Fichier>; n: number; adresses: number };
let lot: Lot | null = null;
const jour = (d: string) => d.slice(0, 10);
const noms = Object.fromEntries([...MERCHANTS, ...SELLERS].map((m: { id: string; name: string }) => [m.id, m.id === "bol" ? "bol" : m.name]));

function fabriquer(): Lot {
  const e = new Map<string, Fichier>(), u = new Map<string, Fichier>(), d = new Date().toISOString().slice(0, 10);
  const vide = (): Fichier => ({ v: 1, d, n: {}, p: {} });
  // Le site néerlandais publie les mêmes adresses vides : seul quandacheter.com sert ces fichiers.
  if ((LANGUE as string) === "nl") return { e, u, n: 0, adresses: 0 };
  let nl: { p: Record<string, [string | null, string]> } = { p: {} };
  try { nl = JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { /* sans noms néerlandais, liens vers le site français */ }
  // Par code EAN : toutes les fiches du même code réunies (prix le plus récent de chaque magasin) ; la fiche qui compare le plus de magasins donne l'adresse.
  type Bloc = { e: Entree; n: number; adresses: Set<string> };
  const parEan = new Map<string, Bloc>(), seuls: Bloc[] = [];
  for (const p of live().map(withVerdict)) {
    const os: Offre[] = offers(p).map((o) => [o.id, o.price, o.stock ? 1 : o.store ? 2 : 0, jour(o.date)]);
    const b = off(p), slugNl = !SEULS_NL.has(p.merchant) && enNeerlandais(p, nl) ? slugDe(p, nl) : "";
    const adresses = new Set([p.url, ...(slugNl ? [urlDe(p, nl)] : []), ...offers(p).filter((o) => !o.own).map((o) => o.url)].map(cleAdresse).filter((k): k is string => !!k));
    const x: Bloc = { e: [p.slug, slugNl, b >= 0.05 ? Math.round(b * 100) : 0, os], n: os.length, adresses };
    const g = ean13(p.gtin);
    if (!g) { seuls.push(x); continue; }
    const y = parEan.get(g);
    if (!y) { parEan.set(g, x); continue; }
    const tout = new Map(y.e[3].map((o) => [o[0], o]));
    for (const o of os) { const a = tout.get(o[0]); if (!a || o[3] > a[3]) tout.set(o[0], o); }
    const chef = x.n > y.n ? x : y;
    parEan.set(g, { e: [chef.e[0], chef.e[1], chef.e[2], [...tout.values()].sort((a, b) => Number(b[2] === 1) - Number(a[2] === 1) || a[1] - b[1])], n: Math.max(x.n, y.n), adresses: new Set([...y.adresses, ...x.adresses]) });
  }
  const ranger = (m: Map<string, Fichier>, f: string, k: string, x: Entree) => { const t = m.get(f) ?? vide(); t.p[k] = x; for (const o of x[3]) t.n[o[0]] = noms[o[0]] ?? o[0]; m.set(f, t); };
  for (const [g, x] of parEan) ranger(e, empreinte(g).slice(0, 2), g, x.e);
  // Par adresse : seulement les produits vus dans au moins deux magasins (sinon, rien à comparer sur la page même).
  let adresses = 0;
  for (const x of [...parEan.values(), ...seuls]) if (new Set(x.e[3].map((o) => o[0])).size >= 2) for (const k of x.adresses) { const h = cleFichierAdresse(k); ranger(u, h.slice(0, 2), h, x.e); adresses++; }
  return { e, u, n: parEan.size, adresses };
}
const tout = () => lot ??= fabriquer();
export const fichierEan = (k: string) => tout().e.get(k) ?? { v: 1, d: new Date().toISOString().slice(0, 10), n: {}, p: {} };
export const fichierAdresse = (k: string) => tout().u.get(k) ?? { v: 1, d: new Date().toISOString().slice(0, 10), n: {}, p: {} };
export const resume = () => { const t = tout(); return { eans: t.n, adresses: t.adresses, fichiersEan: t.e.size, fichiersAdresse: t.u.size }; };
