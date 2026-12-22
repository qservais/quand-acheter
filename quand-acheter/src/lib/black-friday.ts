// Black Friday : ce que nos relevés ont montré les années passées, magasin par magasin (pages /black-friday/).
// Un produit compte s'il a un prix en stock avant ET pendant la semaine du Black Friday. Avant : le plus bas relevé dans les
// 90 jours qui précèdent le lundi de cette semaine (plus exigeant que la règle belge des 30 jours, nos relevés anciens étant espacés).
// Pendant : le plus bas relevé du lundi au Cyber Monday. Après : repassé encore plus bas jusqu'à la fin des soldes d'hiver ?
import { MERCHANTS } from "../../config/merchants.mjs";
import { allProducts, meta, type Point } from "./data";
import { blackFriday, cyberMonday, nextCyber, sales } from "./events";
import { magasins, type Magasin } from "./magasins";
import { slugify } from "./collections";
// En dessous, pas de pourcentage : l'échantillon dirait n'importe quoi.
export const MIN = 20;
const AVANT = 90, iso = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export type Bilan = { an: number; bf: string; cm: string; n: number; moins: number; pareil: number; plus: number; baisse: number; apres: { n: number; plus: number; jusqua: string } | null; ok: boolean; quotidien: boolean };
// L'édition dont on parle : celle dont le Cyber Monday n'est pas encore passé (le samedi après le Black Friday, on en parle encore).
export const edition = (now = new Date()) => { const cm = nextCyber(now), an = Number(cm.slice(0, 4)); return { an, bf: blackFriday(an), cm, lundi: iso(blackFriday(an), -4) }; };
// « Vraies promos du moment » : à partir d'octobre de l'année du Black Friday.
export const saison = (now = new Date()) => now.toISOString().slice(0, 10) >= `${edition(now).an}-10-01`;
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : 0; };
const bas = (l: Point[]) => Math.min(...l.map((h) => h.p));
function bilan(an: number, ids: Set<string> | null): Bilan {
  const bf = blackFriday(an), cm = cyberMonday(an), lundi = iso(bf, -4), de = iso(lundi, -AVANT), fin = sales(an + 1)[0].to, dernier = meta().lastRun?.slice(0, 10) ?? fin, jusqua = dernier < fin ? dernier : fin;
  const baisses: number[] = []; let moins = 0, pareil = 0, plus = 0, an2 = 0, plusBas = 0, quot = 0;
  for (const p of allProducts()) {
    if (ids && !ids.has(p.merchant)) continue;
    const h = p.history.filter((x) => x.s), avant = h.filter((x) => x.d >= de && x.d < lundi), pendant = h.filter((x) => x.d >= lundi && x.d <= cm);
    if (!avant.length || !pendant.length) continue;
    const r = bas(avant), b = bas(pendant), d = 1 - b / r; if (pendant.some((x) => !x.a)) quot++;
    if (d >= 0.01) { moins++; baisses.push(d); } else if (d > -0.01) pareil++; else plus++;
    const ensuite = h.filter((x) => x.d > cm && x.d <= jusqua); if (ensuite.length) { an2++; if (bas(ensuite) <= b * 0.99) plusBas++; }
  }
  const n = moins + pareil + plus;
  return { an, bf, cm, n, moins, pareil, plus, baisse: med(baisses), apres: an2 >= MIN ? { n: an2, plus: plusBas, jusqua } : null, ok: n >= MIN, quotidien: quot >= MIN };
}
// Éditions passées (Cyber Monday terminé), de la plus récente à la plus ancienne, qui ont au moins un produit mesuré.
const passees = () => { const { an } = edition(); return [an - 1, an - 2, an - 3].filter((y) => cyberMonday(y) < new Date().toISOString().slice(0, 10)); };
let tout: Bilan[] | null = null;
export const bilans = () => tout ??= passees().map((y) => bilan(y, null)).filter((b) => b.n > 0);
export type MagasinBF = { m: Magasin; path: string; bilans: Bilan[]; ok: boolean };
let cache: MagasinBF[] | null = null;
// Une page par magasin ; indexée si une édition passée compte assez de produits mesurés chez lui pendant la semaine par nos relevés quotidiens
// (des prix d'archives seuls ne suffisent pas : décision du 9 décembre 2026, IKEA 2025).
export const magasinsBF = (): MagasinBF[] => cache ??= magasins().map((m) => {
  const ids = new Set((MERCHANTS as { id: string; name: string }[]).filter((x) => slugify(x.name) === m.slug).map((x) => x.id));
  const l = passees().map((y) => bilan(y, ids)).filter((b) => b.n > 0);
  return { m, path: `/black-friday/${m.slug}/`, bilans: l, ok: l.some((b) => b.ok && b.quotidien) };
});
export const magasinBF = (slug: string) => magasinsBF().find((x) => x.m.slug === slug);
// Lien vers un guide : le slug à part, pour que le site néerlandais le traduise (« prix-conseille-barre » -> son adresse de config/adresses-nl.mjs).
export const guide = (slug: string) => `/guides/${slug}/`;
export const pct = (k: number, n: number) => Math.round((k / n) * 100);
// Une édition passée, en une phrase (seulement avec assez de produits mesurés).
export const resume = (b: Bilan) => `${b.n} produits mesurés. Moins chers que leur plus bas des 3 mois précédents : ${b.moins} (${pct(b.moins, b.n)} %) ; au même prix : ${b.pareil} ; plus chers : ${b.plus}.${b.moins >= 5 ? ` Baisse habituelle des produits moins chers : ${Math.round(b.baisse * 100)} %.` : ""}`;
// Premier jour de nos relevés quotidiens (avant : archives publiques du web).
export const debut = () => allProducts().reduce((m, p) => { const d = p.history.find((h) => !h.a)?.d; return d && d < m ? d : m; }, "9999");
