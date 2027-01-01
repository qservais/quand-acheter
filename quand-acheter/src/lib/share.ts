import { allProducts, categories, deal, eur, meta, pluriel, stale, withVerdict } from "./data";
import { best, listed, offers } from "./offers";
import { deals } from "./deals";
import { families, rows } from "./families";
import { GUIDES } from "./guides";
import { split } from "./title";
import { collections, facts, gaps, gapList, kind, off, price, type Item } from "./collections";
import { duels } from "./versus";
import { blackFriday, nextCyber, nextSales } from "./events";
import { langues } from "./langue";
export { coherent } from "./coherent";
import { litre, mazout } from "./mazout";
import { magasins } from "./magasins";
import { choix, euros, tranches } from "./tranches";
import { pasChers } from "./pas-cher";
import { coffrets, pagesCoffrets } from "./coffrets";
import { pagesTcg } from "./tcg-pages";
import { rayonsSoldes, soldesRayon } from "./soldes";
import { cartesFr } from "../app/fr/partage";
import { SITE_NAME } from "../../config/site.mjs";
// Aperçus affichés quand un lien est partagé (Messenger, WhatsApp, iMessage, LinkedIn, Discord…).
export type Card = { over: string; title: string; sub?: string; price?: string; tag?: string; good?: boolean; months?: number[]; points?: number[]; list?: { name: string; price: string; off: string }[] };
const nb = (t: string) => t.replace(/ ([?!:;])/g, " $1");
const day = () => (meta().lastRun ?? new Date().toISOString()).slice(0, 10);
const fr = (d: string) => d.split("-").reverse().join("/");
const pct = (x: number) => `−${Math.round(x * 100)} %`;
// Courbe d'une fiche : seulement les changements de prix, pour que l'image ne change pas tant que le prix ne bouge pas.
const pas = (h: number[]) => h.filter((x, i) => i === 0 || x !== h[i - 1]).slice(-60);
const ligne = (p: Item, prix = best(p).price) => ({ name: split(p.name).base, price: eur(prix), off: off(p) >= 0.05 ? pct(off(p)) : "" });
const fixed: Record<string, () => Card> = {
  accueil: () => ({ over: "Prix high-tech en Belgique", title: nb("J’achète ou j’attends ?"), sub: `${allProducts().filter((p) => !stale(p)).length.toLocaleString("fr-BE")} produits suivis` }),
  baisses: () => ({ over: `Relevé du ${fr(day())}`, title: "Les vraies promos du jour", list: deals.slice(0, 3).map((x) => ({ name: split(x.p.name).base, price: eur(x.p.v.current), off: `−${Math.round(x.d.off * 100)} %` })) }),
  barometre: () => ({ over: "Belgique", title: "Le baromètre des prix" }),
  guides: () => ({ over: `${GUIDES.length} guides`, title: "Acheter au bon prix en Belgique" }),
  "quand-acheter": () => ({ over: "iPhone, PS5, TV, MacBook, Dyson", title: nb("Quand acheter ?") }),
  produits: () => ({ over: `Relevé du ${fr(day())}`, title: "Tous les produits et leurs prix" }),
  calendrier: () => ({ over: "Calendrier", title: nb("Quel mois acheter quoi ?") }),
  // Le prix du jour et la courbe de l'année, une valeur par semaine.
  mazout: () => { const m = mazout(); return { over: m ? `Prix maximum du ${fr(m.jour)}` : "Prix maximum officiel", title: nb("Quand acheter du mazout ?"), price: m ? litre(m.prix) : undefined, good: m?.ton === "good", points: m?.serie.filter((_, i, l) => (l.length - 1 - i) % 7 === 0).map((x) => x[1]) }; },
};
const extra = (): [string, () => Card][] => [
  ["idees-cadeaux", () => ({ over: "Par budget", title: "Idées cadeaux par budget" })],
  ["cuisine", () => ({ over: "Café, pâtisserie, cuisson", title: "Équiper sa cuisine" })],
  ["comparer", () => ({ over: "Modèle contre modèle", title: nb("Lequel acheter ?") })],
  ["cyber-monday", () => ({ over: fr(nextCyber()), title: `Cyber Monday ${nextCyber().slice(0, 4)}`, list: deals.slice(0, 3).map((x) => ({ name: split(x.p.name).base, price: eur(x.p.v.current), off: `−${Math.round(x.d.off * 100)} %` })) })],
  ["black-friday", () => { const y = Number(nextCyber().slice(0, 4)); return { over: fr(blackFriday(y)), title: `Black Friday ${y}`, sub: "Date et vraies promos" }; }],
  ["soldes", () => { const s = nextSales(); return { over: "Belgique", title: `${s.name} ${s.from.slice(0, 4)}`, sub: `Du ${fr(s.from)} au ${fr(s.to)}` }; }],
  ["moins-cher", () => ({ over: `${gaps().length} écarts de prix`, title: "Même produit, moins cher ailleurs", list: gapList(3).map((x) => ({ name: split(x.p.name).base, price: eur(x.from.price), off: `−${eur(x.gap)}` })) })],
  // Index : magasins (nom en texte, jamais de logo), marques, budgets, ajout d'un produit.
  ["magasins", () => { const l = magasins().filter((m) => m.ok); return { over: "Prix relevés chaque jour", title: "Les magasins", sub: `${l.length} magasins belges comparés`, list: l.toSorted((a, b) => b.items.length - a.items.length).slice(0, 3).map((m) => ({ name: m.name, price: `${m.items.length.toLocaleString("fr-BE")} produits`, off: "" })) }; }],
  ["marques", () => ({ over: "Prix en Belgique", title: "Les marques", sub: `${kind("marque").length} marques suivies chaque jour` })],
  ["meilleurs", () => { const l = [...pasChers(), ...tranches()].filter((t) => t.ok); return { over: "Par budget", title: nb("Quel modèle choisir pour votre budget ?"), sub: `${l.length} sélections dans ${new Set(l.map((t) => t.cat)).size} rayons` }; }],
  ["ajouter", () => ({ over: "Suivi des prix", title: "Faire suivre un produit", sub: `${allProducts().filter((p) => !stale(p)).length.toLocaleString("fr-BE")} produits déjà suivis chaque jour` })],
  ...magasins().map((m): [string, () => Card] => [`magasin-${m.slug}`, () => {
    const n = m.items.filter((p) => offers(p).filter((o) => o.stock).length > 1).length;
    return { over: `${m.items.length.toLocaleString("fr-BE")} produits en stock`, title: nb(`${m.name} : vrais prix et promos`), sub: n ? `Le moins cher sur ${m.moins.length.toLocaleString("fr-BE")} des ${n.toLocaleString("fr-BE")} produits comparés` : "Prix relevés chaque jour", list: m.baisses.length ? m.baisses.slice(0, 1).map((p) => ligne(p, m.prix(p).price)) : undefined };
  }]),
  // Soldes d'un rayon : les dates et les plus fortes remises sur le plus bas des 30 jours précédents.
  ...rayonsSoldes().map((c): [string, () => Card] => [`soldes-${c.slug}`, () => { const s = nextSales(), b = soldesRayon(c.slug).baisses; return { over: `${s.name} ${s.from.slice(0, 4)}`, title: nb(`${c.name} : vraies remises`), sub: `Du ${fr(s.from)} au ${fr(s.to)}`, list: b.length ? b.slice(0, 2).map((x) => ({ name: split(x.p.name).base, price: eur(x.prix), off: pct(x.off) })) : undefined }; }]),
  // Budgets : le choix du jour (sinon le plus complet) et le moins cher, repris de la page.
  ...tranches().map((t): [string, () => Card] => [`meilleur-${t.slug}`, () => { const k = choix(t); return { over: `${k.n} ${pluriel(t.c)} en stock`, title: t.h1, list: [k.affaire ?? k.haut, k.bas].filter((p): p is Item => !!p).map((p) => ligne(p)) }; }]),
  ...pasChers().map((x): [string, () => Card] => [`meilleur-${x.slug}`, () => ({ over: `${x.c.name} à moins de ${euros(x.max)} €`, title: nb(x.h1), list: x.top.slice(0, 2).map((k, i) => ({ name: `${i + 1}. ${split(k.p.name).base}`, price: eur(price(k.p)), off: "" })) })]),
  ...cartesFr(),
  // Coffrets cadeaux : le nombre en stock et le premier prix, comme les sélections.
  ...[coffrets(), ...pagesCoffrets()].map((x): [string, () => Card] => [x.slug ? `coffrets-${x.slug}` : "coffrets-cadeaux", () => { const f = facts(x.items); return { over: "Prix du jour", title: x.h1, sub: `${f.here.length} en stock`, price: f.min ? `dès ${eur(f.min)}` : undefined }; }]),
  // Cartes à collectionner par format ou extension : comme les coffrets.
  ...pagesTcg().map((x): [string, () => Card] => [`meilleur-${x.slug}`, () => { const f = facts(x.items); return { over: "Prix du jour", title: nb(x.h1), sub: `${f.here.length} en stock`, price: f.min ? `dès ${eur(f.min)}` : undefined }; }]),
  ...collections().map((c): [string, () => Card] => [`${c.kind === "marque" ? "marque" : "selection"}-${c.slug}`, () => { const f = facts(c.items); return { over: c.kind === "marque" ? "Prix en Belgique" : "Prix du jour", title: c.h1, sub: `${f.here.length} en stock`, price: f.min ? `dès ${eur(f.min)}` : undefined }; }]),
  ...duels().map((d): [string, () => Card] => [`duel-${d.slug}`, () => ({ over: nb("Lequel acheter ?"), title: nb(`${d.a.full} ou ${d.b.full} ?`), list: [d.a, d.b].map((m) => ({ name: m.full, price: m.on ? `dès ${eur(m.min)}` : "Indisponible", off: "" })) })]),
];
let all: Map<string, () => Card> | null = null;
export const cards = () => all ??= new Map<string, () => Card>([
  ...Object.entries(fixed), ...extra(),
  ...GUIDES.map((g): [string, () => Card] => [`guide-${g.slug}`, () => ({ over: g.topic, title: nb(g.title) })]),
  ...families.map((f): [string, () => Card] => [`quand-${f.slug}`, () => { const r = rows(f).filter((x) => x.stock), min = r.length ? Math.min(...r.map((x) => best(x.p).price)) : 0; return { over: "Le meilleur moment", title: nb(`Quand acheter ${f.one} ?`), price: min ? `dès ${eur(min)}` : undefined, months: f.months }; }]),
  ...categories.map((c): [string, () => Card] => [`rayon-${c.slug}`, () => ({ over: "Le meilleur moment", title: nb(`Quand acheter ${c.one} ?`), months: c.bestMonths })]),
  // Une image par fiche ouverte aux moteurs (listed, comme robots et le sitemap) ; les autres partagent celle de leur rayon.
  ...allProducts().filter(listed).map((p): [string, () => Card] => [`produit-${p.slug}`, () => {
    const s = split(p.name, p.brand), v = withVerdict(p).v, o = best(p), d = deal(p), h = pas(p.history.map((x) => x.p)), ok = o.stock && !stale(p);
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
