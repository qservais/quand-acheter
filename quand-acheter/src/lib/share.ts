import { allProducts, categories, deal, eur, meta, stale, withVerdict } from "./data";
import { best, illustre, listed } from "./offers";
import { deals } from "./deals";
import { families, rows } from "./families";
import { GUIDES } from "./guides";
import { split } from "./title";
import { collections, facts, gaps, gapList, kind } from "./collections";
import { duels } from "./versus";
import { blackFriday, nextCyber, nextSales } from "./events";
import { langues } from "./langue";
import { litre, mazout } from "./mazout";
import { SITE_NAME } from "../../config/site.mjs";
// Aperçus affichés quand un lien est partagé (Messenger, WhatsApp, iMessage, LinkedIn, Discord…).
export type Card = { over: string; title: string; sub?: string; price?: string; tag?: string; good?: boolean; months?: number[]; points?: number[]; list?: { name: string; price: string; off: string }[] };
const nb = (t: string) => t.replace(/ ([?!:;])/g, " $1");
const day = () => (meta().lastRun ?? new Date().toISOString()).slice(0, 10);
const fr = (d: string) => d.split("-").reverse().join("/");
const fixed: Record<string, () => Card> = {
  accueil: () => ({ over: "Prix high-tech en Belgique", title: nb("J’achète ou j’attends ?"), sub: `${allProducts().filter((p) => !stale(p)).length.toLocaleString("fr-BE")} produits suivis` }),
  baisses: () => ({ over: `Relevé du ${fr(day())}`, title: "Les vraies baisses du jour", list: deals.slice(0, 3).map((x) => ({ name: split(x.p.name).base, price: eur(x.p.v.current), off: `−${Math.round(x.d.off * 100)} %` })) }),
  barometre: () => ({ over: "Belgique", title: "Le baromètre des prix high-tech" }),
  guides: () => ({ over: `${GUIDES.length} guides`, title: "Acheter au bon prix en Belgique" }),
  "quand-acheter": () => ({ over: "iPhone, PS5, TV, MacBook, Dyson", title: nb("Quand acheter ?") }),
  produits: () => ({ over: `Relevé du ${fr(day())}`, title: "Tous les produits et leurs prix" }),
  calendrier: () => ({ over: "Calendrier", title: nb("Quel mois acheter quoi ?") }),
  // Le prix du jour et la courbe de l'année, une valeur par semaine.
  mazout: () => { const m = mazout(); return { over: m ? `Prix maximum du ${fr(m.jour)}` : "Prix maximum officiel", title: nb("Quand acheter du mazout ?"), price: m ? litre(m.prix) : undefined, good: m?.ton === "good", points: m?.serie.filter((_, i, l) => (l.length - 1 - i) % 7 === 0).map((x) => x[1]) }; },
};
const extra = (): [string, () => Card][] => [
  ["idees-cadeaux", () => ({ over: "Par budget", title: "Idées cadeaux par budget" })],
  ["comparer", () => ({ over: "Modèle contre modèle", title: nb("Lequel acheter ?") })],
  ["cyber-monday", () => ({ over: fr(nextCyber()), title: `Cyber Monday ${nextCyber().slice(0, 4)}`, list: deals.slice(0, 3).map((x) => ({ name: split(x.p.name).base, price: eur(x.p.v.current), off: `−${Math.round(x.d.off * 100)} %` })) })],
  ["black-friday", () => { const y = Number(nextCyber().slice(0, 4)); return { over: fr(blackFriday(y)), title: `Black Friday ${y}`, sub: "Date et vraies baisses" }; }],
  ["soldes", () => { const s = nextSales(); return { over: "Belgique", title: `${s.name} ${s.from.slice(0, 4)}`, sub: `Du ${fr(s.from)} au ${fr(s.to)}` }; }],
  ["moins-cher", () => ({ over: `${gaps().length} écarts de prix`, title: "Même produit, moins cher ailleurs", list: gapList(3).map((x) => ({ name: split(x.p.name).base, price: eur(x.from.price), off: `−${eur(x.gap)}` })) })],
  ...collections().map((c): [string, () => Card] => [`${c.kind === "marque" ? "marque" : "selection"}-${c.slug}`, () => { const f = facts(c.items); return { over: c.kind === "marque" ? "Prix en Belgique" : "Prix du jour", title: c.h1, sub: `${f.here.length} en stock`, price: f.min ? `dès ${eur(f.min)}` : undefined }; }]),
  ...duels().map((d): [string, () => Card] => [`duel-${d.slug}`, () => ({ over: nb("Lequel acheter ?"), title: nb(`${d.a.full} ou ${d.b.full} ?`), list: [d.a, d.b].map((m) => ({ name: m.full, price: m.on ? `dès ${eur(m.min)}` : "Indisponible", off: "" })) })]),
];
let all: Map<string, () => Card> | null = null;
export const cards = () => all ??= new Map<string, () => Card>([
  ...Object.entries(fixed), ...extra(),
  ...GUIDES.map((g): [string, () => Card] => [`guide-${g.slug}`, () => ({ over: g.topic, title: nb(g.title) })]),
  ...families.map((f): [string, () => Card] => [`quand-${f.slug}`, () => { const r = rows(f).filter((x) => x.stock), min = r.length ? Math.min(...r.map((x) => best(x.p).price)) : 0; return { over: "Le meilleur moment", title: nb(`Quand acheter ${f.one} ?`), price: min ? `dès ${eur(min)}` : undefined, months: f.months }; }]),
  ...categories.map((c): [string, () => Card] => [`rayon-${c.slug}`, () => ({ over: "Le meilleur moment", title: nb(`Quand acheter ${c.one} ?`), months: c.bestMonths })]),
  // Une image par fiche ouverte aux moteurs ; les autres partagent celle de leur rayon.
  ...allProducts().filter(illustre).map((p): [string, () => Card] => [`produit-${p.slug}`, () => {
    const s = split(p.name, p.brand), v = withVerdict(p).v, o = best(p), d = deal(p), h = p.history.map((x) => x.p), ok = o.stock && !stale(p);
    return { over: p.brand ?? SITE_NAME, title: s.base, sub: s.specs.join(", "), price: ok ? eur(o.price) : undefined, tag: ok ? (d && o.price <= d.low ? "Au plus bas connu" : v.label === "Suivi récent" ? undefined : v.label) : undefined, good: v.tone === "good" || (!!d && o.price <= d.low), points: h.length > 2 && new Set(h).size > 1 ? h : undefined };
  }]),
]);
export function page(x: { path: string; title: string; description?: string; img?: string; absolute?: boolean; feed?: string }) {
  const alt = x.title, img = { url: `/partage/${x.img ?? "accueil"}.png?v=${day().replaceAll("-", "")}`, width: 1200, height: 630, type: "image/png", alt };
  return {
    title: x.absolute ? { absolute: x.title } : x.title, ...(x.description ? { description: x.description } : {}),
    alternates: { canonical: x.path, languages: langues(x.path), ...(x.feed ? { types: { "application/rss+xml": x.feed } } : {}) },
    openGraph: { type: "website" as const, locale: "fr_BE", siteName: SITE_NAME, url: x.path, title: x.title, ...(x.description ? { description: x.description } : {}), images: [img] },
    twitter: { card: "summary_large_image" as const, title: x.title, ...(x.description ? { description: x.description } : {}), images: [img] },
  };
}
