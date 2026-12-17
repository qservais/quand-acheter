// Silo « Galaxy S » (docs/seo/2026-12-17-silo-galaxy-s.md) : mère /quand-acheter/samsung-galaxy-s/, une fille par génération (familles de config/families.mjs).
// Tout est calculé sur les fiches suivies : aucune date de sortie, aucun calendrier Samsung. Une génération « existe » quand ses fiches sont relevées ;
// « suivie depuis » est la date de notre premier prix (relevé ou archive), jamais une date de présentation.
import { live, type Product } from "./data";
import { best } from "./offers";
import { capacite } from "./facings/tech/lire";
import { mesure } from "./specs";
export const GS_MERE = "samsung-galaxy-s";
// Filles : les familles « samsung-galaxy-s{n} » (et « -ultra ») de config/families.mjs. Une fille ne passe à l'index qu'avec GS_MIN modèles uniques.
export const GS_FILLE = /^samsung-galaxy-s(\d{2})(-ultra)?$/;
export const GS_MIN = 2;
export const estGs = (slug: string) => slug === GS_MERE || GS_FILLE.test(slug);
export type Ligne = "S" | "S+" | "Ultra" | "FE" | "Edge";
export const LIGNES: Ligne[] = ["S", "S+", "Ultra", "Edge", "FE"];
const USAGE = /traces d.utilisation|refurb|reconditionn|occasion|seconde? ?(main|chance)/i;
const GEN = /\bgalaxy s(\d{2})\b/i;
const ligne = (n: string): Ligne => /\bultra\b/i.test(n) ? "Ultra" : /\bedge\b/i.test(n) ? "Edge" : /\bfe\b/i.test(n) ? "FE" : /\bs\d{2}(?:\s?\+|\s+plus\b)/i.test(n) ? "S+" : "S";
// Stockage : la plus grande capacité écrite (« 12 Go de RAM, 256 Go » donne 256), sinon un nombre nu (« S26 512 Bleu »), sinon la fiche technique.
const cap = (p: Product) => { const l = [...p.name.matchAll(/\b(\d+)\s?(go|gb|to|tb)\b/gi)].map((m) => Number(m[1]) * (/^t/i.test(m[2]) ? 1024 : 1)).filter((x) => x >= 64);
  return l.length ? Math.max(...l) : Number(p.name.match(/\bs\d{2}\b.*?\b(128|256|512)\b(?!\s?(?:mm|x))/i)?.[1] ?? 0) || mesure(p, "Stockage"); };
export const nomLigne = (g: number, l: Ligne) => `Galaxy S${g}${l === "S" ? "" : l === "S+" ? "+" : ` ${l}`}`;
// Une fiche Galaxy S neuve : génération, ligne (S, S+, Ultra, Edge, FE) et capacité lue dans le nom.
export type Tel = { p: Product; g: number; l: Ligne; go: number | null; prix: number; stock: boolean; chez: string };
let cache: Tel[] | null = null;
export const tels = (): Tel[] => cache ??= live().filter((p) => p.category === "smartphones" && GEN.test(p.name) && !USAGE.test(p.name) && !/\bz (?:fold|flip)/i.test(p.name))
  .map((p) => { const o = best(p); return { p, g: Number(p.name.match(GEN)![1]), l: ligne(p.name), go: cap(p), prix: o.price, stock: o.stock, chez: o.name }; });
const min = (l: number[]) => l.length ? Math.min(...l) : null;
const iso = (d: Date) => d.toISOString().slice(0, 10);
// Premier prix connu d'une fiche (archive comprise) et premier relevé quotidien (sans archive).
const debut = (l: Tel[]) => l.flatMap((x) => x.p.history.map((h) => h.d)).sort()[0] ?? "";
const debutReleve = (l: Tel[]) => l.flatMap((x) => x.p.history.filter((h) => !h.a).map((h) => h.d)).sort()[0] ?? "";
// Une génération : ses lignes en stock, le prix le plus bas de chacune et sa date de premier relevé.
export type Gen = { g: number; fiches: number; modeles: Ligne[]; des: number | null; depuis: string; releve: string; lignes: { l: Ligne; nom: string; des: number; go: number | null; fiches: number }[] };
export const generations = (): Gen[] => [...Map.groupBy(tels(), (x) => x.g)].sort((a, b) => a[0] - b[0]).map(([g, l]) => {
  const on = l.filter((x) => x.stock), lignes = LIGNES.map((k) => { const m = on.filter((x) => x.l === k).sort((a, b) => a.prix - b.prix)[0]; return m ? { l: k, nom: nomLigne(g, k), des: m.prix, go: m.go, fiches: l.filter((x) => x.l === k).length } : null; }).filter((x) => !!x);
  return { g, fiches: l.length, modeles: [...new Set(l.map((x) => x.l))], des: min(on.map((x) => x.prix)), depuis: debut(l), releve: debutReleve(l), lignes };
});
// Une version : génération, ligne et capacité. Le plus bas prix relevé en stock (archives comprises, marquées), le prix du jour et l'écart.
// fenetre : jours entre le premier prix connu et le dernier relevé ; sous 25 jours, on écrit « plus bas relevé depuis le … », jamais « des 30 jours ».
// État du prix du jour : « recent » (moins de ETAT_MIN jours de relevés, pas de verdict), « stable » (jamais vu plus haut ni plus bas),
// « bas » (au plus bas relevé, après un prix plus haut), « au-dessus » (au-dessus de son plus bas relevé).
export const ETAT_MIN = 14;
export type Version = { g: number; l: Ligne; go: number | null; nom: string; fiches: number; prix: number | null; chez: string; slug: string; bas: number; basLe: string; archive: boolean; haut: number; depuis: string; fenetre: number; ecart: number | null; etat: "recent" | "stable" | "bas" | "au-dessus" };
export function versions(g?: number): Version[] {
  const l = tels().filter((x) => x.go && (g == null || x.g === g));
  return [...Map.groupBy(l, (x) => `${x.g}|${x.l}|${x.go ?? ""}`).values()].map((v) => {
    const pts = v.flatMap((x) => x.p.history.filter((h) => h.s)), on = v.filter((x) => x.stock).sort((a, b) => a.prix - b.prix)[0], ref = on ?? v[0];
    const lo = pts.length ? pts.reduce((a, b) => b.p < a.p || (b.p === a.p && b.d > a.d) ? b : a) : null, d0 = debut(v), fin = v.map((x) => x.p.history.at(-1)!.d).sort().at(-1)!;
    return { g: v[0].g, l: v[0].l, go: v[0].go, nom: `${nomLigne(v[0].g, v[0].l)}${v[0].go ? ` ${capacite(v[0].go)}` : ""}`, fiches: v.length, prix: on?.prix ?? null, chez: on?.chez ?? "", slug: ref.p.slug,
      bas: lo?.p ?? 0, basLe: lo?.d ?? "", archive: !!lo?.a, haut: Math.max(0, ...pts.map((h) => h.p)), depuis: d0, fenetre: Math.round((Date.parse(fin) - Date.parse(d0)) / 864e5), ecart: on && lo ? on.prix / lo.p - 1 : null, etat: "recent" as Version["etat"] };
  }).map((v) => ({ ...v, etat: v.fenetre < ETAT_MIN ? "recent" as const : v.prix == null || v.prix > v.bas * 1.005 ? "au-dessus" as const : Math.max(v.haut, v.prix) <= Math.min(v.bas, v.prix) * 1.005 ? "stable" as const : "bas" as const })).filter((x) => x.bas > 0).sort((a, b) => b.g - a.g || LIGNES.indexOf(a.l) - LIGNES.indexOf(b.l) || (a.go ?? 0) - (b.go ?? 0));
}
// Écart S / S+ / Ultra d'une génération, à capacité égale (la plus petite que les trois lignes ont en stock), au prix le plus bas du jour.
export type Ecart = { g: number; go: number; prix: { l: Ligne; nom: string; prix: number; slug: string }[] };
export function ecartLignes(g: number): Ecart | null {
  const on = tels().filter((x) => x.g === g && x.stock && x.go && ["S", "S+", "Ultra"].includes(x.l)), ls = (["S", "S+", "Ultra"] as Ligne[]).filter((k) => on.some((x) => x.l === k));
  if (ls.length < 2) return null;
  const caps = ls.map((k) => new Set(on.filter((x) => x.l === k).map((x) => x.go!))), c = [...caps[0]].filter((x) => caps.every((s) => s.has(x))).sort((a, b) => a - b)[0];
  if (!c) return null;
  return { g, go: c, prix: ls.map((k) => { const m = on.filter((x) => x.l === k && x.go === c).sort((a, b) => a.prix - b.prix)[0]; return { l: k, nom: nomLigne(g, k), prix: m.prix, slug: m.p.slug }; }) };
}
// Baisse mesurée d'une génération depuis l'arrivée de la suivante dans nos données : pour chaque version, son dernier prix connu (en stock, archive comprise)
// au plus tard le jour du premier prix connu de la génération suivante, et au plus AVANT_MAX jours avant, contre son prix du jour.
// Sans génération suivante suivie : son premier prix connu, s'il a au moins JOURS_MIN jours. ok : au moins BAISSE_MIN versions.
export const JOURS_MIN = 60, AVANT_MAX = 120, BAISSE_MIN = 3;
export type Baisse = { nom: string; slug: string; avant: number; le: string; archive: boolean; prix: number; chez: string; off: number };
export function baisses(g: number, now = new Date()) {
  const suite = generations().find((x) => x.g > g && x.depuis), ref = suite?.depuis ?? null, lim = iso(new Date(now.getTime() - JOURS_MIN * 864e5)), plancher = ref ? iso(new Date(Date.parse(ref) - AVANT_MAX * 864e5)) : "";
  const l = [...Map.groupBy(tels().filter((x) => x.g === g && x.go), (x) => `${x.l}|${x.go}`).values()].map((v): Baisse | null => {
    const on = v.filter((x) => x.stock).sort((a, b) => a.prix - b.prix)[0]; if (!on) return null;
    const pts = v.flatMap((x) => x.p.history.filter((h) => h.s)).sort((a, b) => a.d.localeCompare(b.d) || b.p - a.p);
    const p0 = ref ? pts.filter((h) => h.d <= ref && h.d >= plancher).at(-1) : pts[0]; if (!p0 || (!ref && p0.d > lim)) return null;
    return { nom: `${nomLigne(g, v[0].l)} ${capacite(v[0].go!)}`, slug: on.p.slug, avant: p0.p, le: p0.d, archive: !!p0.a, prix: on.prix, chez: on.chez, off: 1 - on.prix / p0.p };
  }).filter((x): x is Baisse => !!x).sort((a, b) => b.off - a.off);
  const off = l.map((x) => x.off).sort((a, b) => a - b), med = off.length ? (off.length % 2 ? off[off.length >> 1] : (off[off.length / 2 - 1] + off[off.length / 2]) / 2) : null;
  return { g, suite: suite ? { g: suite.g, depuis: suite.depuis } : null, l, mediane: med, ok: l.length >= BAISSE_MIN };
}
// Génération d'avant face à la suivante, même ligne et même capacité, toutes deux en stock : ce que l'on économise aujourd'hui.
export type Duel = { nom: string; vieux: { nom: string; prix: number; slug: string }; neuf: { nom: string; prix: number; slug: string }; moins: number };
export function duelsGen(g: number): Duel[] {
  const on = tels().filter((x) => x.stock && x.go), out: Duel[] = [];
  for (const l of LIGNES) { const a = on.filter((x) => x.g === g && x.l === l), b = on.filter((x) => x.g === g + 1 && x.l === l);
    const c = [...new Set(a.map((x) => x.go!))].filter((x) => b.some((y) => y.go === x)).sort((x, y) => x - y)[0]; if (!c) continue;
    const va = a.filter((x) => x.go === c).sort((x, y) => x.prix - y.prix)[0], vb = b.filter((x) => x.go === c).sort((x, y) => x.prix - y.prix)[0];
    out.push({ nom: `${l === "S" ? "" : `${l} `}${capacite(c)}`, vieux: { nom: `${nomLigne(g, l)} ${capacite(c)}`, prix: va.prix, slug: va.p.slug }, neuf: { nom: `${nomLigne(g + 1, l)} ${capacite(c)}`, prix: vb.prix, slug: vb.p.slug }, moins: vb.prix - va.prix }); }
  return out;
}
// Chiffres d'une page du silo : la génération (fille) ou toutes (mère). Modèles uniques (génération + ligne), pas des fiches magasin.
export const modeles = (g?: number) => new Set(tels().filter((x) => g == null || x.g === g).map((x) => `${x.g}|${x.l}`)).size;
export const genDe = (slug: string) => { const m = slug.match(GS_FILLE); return m ? Number(m[1]) : null; };
export const ultraDe = (slug: string) => !!slug.match(GS_FILLE)?.[2];
// Une page du silo passe à l'index (et au plan du site) avec assez de données : mère, au moins deux générations en stock ;
// fille, au moins GS_MIN modèles uniques (Ultra : GS_MIN capacités en stock). Toute autre famille : true.
export const gsOk = (slug: string) => { if (slug === GS_MERE) return generations().filter((x) => x.des != null).length >= 2; const g = genDe(slug); if (g == null) return true;
  return ultraDe(slug) ? versions(g).filter((v) => v.l === "Ultra" && v.prix != null).length >= GS_MIN : modeles(g) >= GS_MIN; };
// Fil d'Ariane d'une fille : la mère du silo.
export const mereGs = (slug: string) => GS_FILLE.test(slug) ? { slug: GS_MERE, name: "Samsung Galaxy S" } : null;
// Frise : une lignée par ligne (S, S+, Ultra, FE), ses trois dernières générations en stock, au prix le plus bas du jour.
// Écart avec la plus récente seulement à capacité égale (la capacité la moins chère de la plus récente) : sinon, pas de chiffre.
export type Noeud = { g: number; nom: string; prix: number; go: number | null; slug: string; moins: number | null };
export function frises(): { l: Ligne; noeuds: Noeud[] }[] {
  const on = tels().filter((x) => x.stock);
  return LIGNES.map((l) => {
    const gs = [...new Set(on.filter((x) => x.l === l).map((x) => x.g))].sort((a, b) => a - b).slice(-3), top = on.filter((x) => x.l === l && x.g === gs.at(-1)).sort((a, b) => a.prix - b.prix)[0];
    return { l, noeuds: gs.map((g): Noeud => { const m = on.filter((x) => x.l === l && x.g === g).sort((a, b) => a.prix - b.prix)[0], c = top?.go ? on.filter((x) => x.l === l && x.g === g && x.go === top.go).sort((a, b) => a.prix - b.prix)[0] : undefined;
      const n = c ?? m; return { g, nom: nomLigne(g, l), prix: n.prix, go: n.go, slug: n.p.slug, moins: g !== top.g && c ? top.prix - c.prix : null }; }) };
  }).filter((x) => x.noeuds.length > 1);
}
