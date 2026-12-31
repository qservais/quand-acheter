// Silo « Quand acheter un produit Apple » (docs/seo/2026-12-17-silos-quand-acheter.md) : hub /quand-acheter/apple/, mères iPhone, MacBook et iPad, filles par gamme.
// Faits = relevés du site (première apparition de chaque génération, prix, écarts mesurés). Rumeurs = config/apple-cycle.mjs, affichées à part et masquées après 120 jours.
import { GAMMES, RUMEURS, RUMEUR_JOURS, RYTHME } from "../../config/apple-cycle.mjs";
import { inStock, type Product } from "./data";
import { best } from "./offers";
import { appartient, families, members, ouverture, type Family } from "./families";
import { des } from "./prix-fiable";
import { lignees } from "./facings/tech/gen";
import { go, pouces } from "./facings/tech/lire";
export { RYTHME };
export const HUB = "/quand-acheter/apple/";
// Mère de chaque page du silo (fil d'Ariane, maillage) : les filles d'une gamme sous sa mère, les mères et les Mac de bureau sous le hub.
export const PARENT: Record<string, string> = { "iphone-16": "iphone", "iphone-17": "iphone", "iphone-18": "iphone", "iphone-air": "iphone", "macbook-air": "macbook", "macbook-pro": "macbook", "ipad-air": "ipad", "ipad-pro": "ipad", "ipad-mini": "ipad", iphone: "", macbook: "", ipad: "", imac: "", "mac-mini": "" };
export const estApple = (slug: string) => slug in PARENT;
export const famille = (slug: string) => families.find((f) => f.slug === slug);
type Gen = { nom: string; re: RegExp };
type Gamme = { famille: string; nom: string; rythme: string; generations: Gen[] };
const J = 864e5;
// Générations d'une gamme vues dans nos données : premier prix connu (archives comprises), fiches en stock et prix d'entrée du jour
// (offres fiables seulement, lib/prix-fiable : une offre isolée ne fait pas le « dès … »).
export type Vue = { nom: string; depuis: string; n: number; stock: number; des: number | null; fiches: Product[] };
export function generations(slug: string): Vue[] {
  const g = (GAMMES as Gamme[]).find((x) => x.famille === slug), f = famille(slug); if (!g || !f) return [];
  const ms = members(f);
  return g.generations.map((x) => { const l = ms.filter((p) => x.re.test(p.name)), st = l.filter((p) => best(p).stock);
    return { nom: x.nom, depuis: l.map((p) => p.history[0].d).sort()[0] ?? "", n: l.length, stock: st.length, des: des(st), fiches: l }; }).filter((x) => x.n > 0);
}
// Générations de l'iPhone (mère) : celles des pages filles iPhone 16, 17, 18.
export const generationsIphone = () => generations("iphone");
// Rumeurs encore fraîches (moins de RUMEUR_JOURS depuis leur saisie) pour une ou plusieurs familles.
export type Rumeur = { famille: string; quand: string; texte: string; source: string; saisie: string };
export const rumeurs = (slugs: string[], now = new Date()) => (RUMEURS as Rumeur[]).filter((r) => slugs.includes(r.famille) && +now - Date.parse(r.saisie) <= RUMEUR_JOURS * J);
// La génération d'avant face à la plus récente, à capacité égale, au plus bas prix en stock (lib/facings/tech/gen, lignees) : téléphones et tablettes.
export const lignesDe = (cat: string, re: RegExp) => lignees(cat, 99).filter((l) => re.test(l.nom));
// Mac : même gamme, même taille, même déclinaison de puce (base, Pro, Max), même mémoire et même stockage ; seule la génération de puce change (M5 contre M6).
const ram = (n: string) => Number(n.match(/(\d+)\s?(?:Go|GB)\s*(?:\/|de RAM|RAM|I\b|\s+\d+\s?(?:Go|GB|To|TB)\b)/i)?.[1] ?? NaN);
const puce = (n: string) => n.match(/\bM(\d)(?:\s+(Pro|Max))?\b/);
export type PaireMac = { cle: string; ancien: { nom: string; p: Product; prix: number }; nouveau: { nom: string; p: Product; prix: number }; ecart: number };
export function pairesMac(f: Family): PaireMac[] {
  const groupes = new Map<string, Map<number, Product[]>>();
  for (const p of members(f).filter((x) => best(x).stock)) { const m = puce(p.name); if (!m) continue; const r = ram(p.name), s = go(p.name, "ordinateurs-portables"), t = pouces(p.name, "ordinateurs-portables") ?? Number(p.name.match(/\b(1[3-6]|2[4-7])(?:"|″| ?pouces|\b)/i)?.[1] ?? NaN);
    if (!Number.isFinite(r) || !s) continue;
    const cle = [f.name, Number.isFinite(t) ? `${t}″` : "", m[2] ? `puce ${m[2]}` : "", `${r} Go`, s >= 1024 ? `${s / 1024} To` : `${s} Go`].filter(Boolean).join(" · ");
    const g = groupes.get(cle) ?? groupes.set(cle, new Map()).get(cle)!, n = Number(m[1]); g.set(n, [...(g.get(n) ?? []), p]); }
  const out: PaireMac[] = [];
  for (const [cle, g] of groupes) { const ns = [...g.keys()].sort((a, b) => b - a); if (ns.length < 2 || ns[0] - ns[1] > 1) continue;
    const bas = (l: Product[]) => l.toSorted((a, b) => best(a).price - best(b).price)[0], a = bas(g.get(ns[1])!), b = bas(g.get(ns[0])!);
    out.push({ cle, ancien: { nom: `M${ns[1]}`, p: a, prix: best(a).price }, nouveau: { nom: `M${ns[0]}`, p: b, prix: best(b).price }, ecart: best(b).price - best(a).price }); }
  return out.sort((x, y) => y.ecart - x.ecart);
}
// Fiches d'une gamme qui appartiennent à ses générations suivies (config/apple-cycle.mjs) : un iPhone SE, un iPad Air 2 ou un MacBook Pro M1
// d'un vendeur tiers ne fait ni le prix d'entrée (hub, titre, description) ni la fourchette. Mère sans générations à elle (iPad, MacBook) : les générations
// suivies de ses filles, sur les fiches qui appartiennent à la fille (un étui « iPad Pro M5/M4 » n'en fait pas partie). Sinon (pages iPhone 16, 17, 18…), toutes.
export const suivies = (slug: string, ps: Product[]) => { const g = (GAMMES as Gamme[]).find((x) => x.famille === slug); if (g) return ps.filter((p) => g.generations.some((x) => x.re.test(p.name)));
  const l = (GAMMES as Gamme[]).filter((x) => PARENT[x.famille] === slug).map((x) => ({ x, f: famille(x.famille) })).filter((y): y is { x: Gamme; f: Family } => !!y.f);
  return l.length ? ps.filter((p) => l.some(({ x, f }) => appartient(f, p) && x.generations.some((y) => y.re.test(p.name)))) : ps; };
// Une ligne du hub par gamme publiée : verdict du mois, prix d'entrée dans les générations suivies, génération la plus récente vue et depuis quand.
export const LIGNES_HUB = ["iphone", "macbook-air", "macbook-pro", "imac", "mac-mini", "ipad-air", "ipad-pro", "ipad-mini"];
export function hub() {
  return LIGNES_HUB.map((s) => famille(s)).filter((f): f is Family => !!f).map((f) => {
    const ms = members(f), st = suivies(f.slug, ms).filter((p) => best(p).stock), o = ouverture(f), gens = generations(f.slug), g = (GAMMES as Gamme[]).find((x) => x.famille === f.slug);
    return { f, n: ms.length, stock: st.length, des: des(st), gens: gens.map((x) => x.nom), derniere: gens.at(-1) ?? null, rythme: g?.rythme ?? "", ok: o.ok, releves: o.releves, nom: g?.nom ?? f.name,
      // Photo de la carte du hub : la fiche en stock la moins chère des générations suivies qui en a une (celle du « dès … » quand elle a une photo).
      photo: st.toSorted((a, b) => best(a).price - best(b).price).find((p) => p.image)?.image ?? null };
  });
}
// Les mères du silo et leurs filles publiées, pour le maillage (src/components/QuandSilo.tsx).
export const MERES = ["iphone", "macbook", "ipad"];
export const filles = (mere: string) => families.filter((f) => PARENT[f.slug] === mere);
export const enStock = (ps: Product[]) => ps.filter(inStock);
