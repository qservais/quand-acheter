// Section France : aperçus de partage des pages /fr/, en français de France (absents du site néerlandais, voir nl/patchs.mjs).
import type { Card } from "@/lib/share";
import { cyberMonday, nextBlackFriday } from "@/lib/events";
import { frenchDays, prochainsSoldesFr, rayonsFr } from "@/lib/france";
import type { Category } from "@/lib/data";
// Noms de rayons à la française (le site belge dit « taque »).
const MOTS: [RegExp, string][] = [[/\bTaques de cuisson\b/g, "Plaques de cuisson"], [/\btaques de cuisson\b/g, "plaques de cuisson"], [/\bTaque de cuisson\b/g, "Plaque de cuisson"], [/\btaque de cuisson\b/g, "plaque de cuisson"]];
export const motFr = (t: string) => MOTS.reduce((x, [a, b]) => x.replace(a, b), t);
const fr = motFr;
export const nomFr = <T extends Category>(c: T): T => ({ ...c, name: fr(c.name), one: fr(c.one) });
// Aperçu de partage d'un rayon : celui du site belge, sauf si son nom change en France (« Quand acheter une plaque de cuisson ? »).
const renomme = (c: Category) => fr(c.one) !== c.one;
export const imgRayonFr = (slug: string) => rayonsFr().some((c) => c.slug === slug && renomme(c)) ? `fr-rayon-${slug}` : `rayon-${slug}`;
const nb = (t: string) => t.replace(/ ([?!:;])/g, " $1");
const jour = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const court = (d: string) => new Date(d).toLocaleDateString("fr-FR", { day: "numeric", month: "long", timeZone: "UTC" });
// « Du 14 janvier au 10 février 2027 », comme du() dans commun.tsx.
const du = (a: string, b: string) => `Du ${Number(a.slice(8)) === 1 ? "1er" : Number(a.slice(8))}${a.slice(5, 7) === b.slice(5, 7) ? "" : " " + new Date(a).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" })} au ${jour(b)}`;
const auj = () => new Date().toISOString().slice(0, 10);
const soldes = () => { const s = prochainsSoldesFr(); return { ...s, nom: s.id === "hiver" ? "Soldes d’hiver" : "Soldes d’été", y: s.from.slice(0, 4) }; };
// Prochaine édition des French Days : celle du printemps tant qu'elle n'est pas passée (comme la page).
const fd = () => { const y0 = new Date().getUTCFullYear(), y = frenchDays(y0).printemps[1] >= auj() ? y0 : y0 + 1; return { y, ...frenchDays(y) }; };
export const cartesFr = (): [string, () => Card][] => [
  ...rayonsFr().filter(renomme).map((c): [string, () => Card] => [`fr-rayon-${c.slug}`, () => ({ over: "Le meilleur moment", title: nb(`Quand acheter ${fr(c.one)} ?`), months: c.bestMonths })]),
  ["fr-accueil", () => {
    const s = soldes(), b = nextBlackFriday(), y0 = new Date().getUTCFullYear();
    const l = [{ n: s.nom, a: s.from, b: s.to, e: false }, ...[y0, y0 + 1].flatMap((y) => { const f = frenchDays(y); return [{ n: "French Days", a: f.printemps[0], b: f.printemps[1], e: f.estime }, ...(f.automne ? [{ n: "French Days", a: f.automne[0], b: f.automne[1], e: false }] : [])]; }), { n: "Black Friday", a: b, b: cyberMonday(Number(b.slice(0, 4))), e: false }]
      .filter((x) => x.b >= auj()).sort((x, y) => x.a.localeCompare(y.a)).filter((x, i, t) => t.findIndex((z) => z.n === x.n) === i).slice(0, 3);
    return { over: "France", title: nb("Quand acheter en France ?"), sub: "Les prochaines dates", list: l.map((x) => ({ name: x.n, price: x.e ? `vers le ${court(x.a)}` : `${court(x.a)} – ${court(x.b)}`, off: "" })) };
  }],
  ["fr-soldes", () => { const s = soldes(); return { over: "France", title: `${s.nom} ${s.y} en France`, sub: du(s.from, s.to) }; }],
  ["fr-french-days", () => { const f = fd(); return { over: "France", title: `French Days ${f.y}`, sub: f.estime ? `Dates attendues vers le ${jour(f.printemps[0])}` : `Printemps : ${du(f.printemps[0], f.printemps[1]).toLowerCase()}` }; }],
  ["fr-black-friday", () => { const b = nextBlackFriday(), y = b.slice(0, 4); return { over: "France", title: `Black Friday ${y} en France`, sub: `Le ${jour(b)}, Cyber Monday le ${jour(cyberMonday(Number(y)))}` }; }],
];
