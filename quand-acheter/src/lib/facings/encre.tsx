import { byCategory, eur, inStock, MONTHS, withVerdict, type Category, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { chefs } from "@/lib/variantes";
import type { Facing, Repere } from "./types";
import { lire, serie, type Genre } from "./encre/lire";
import { capacite, memoire } from "./encre/memoire";
import { Cartouches, CAP, contenu, FORMATS, Puce, PuceGo } from "./encre/pastilles";
import { HautEncre, HautMemoire } from "./encre/haut";
// Consommables : on compare au coût d'usage, pas au prix de la boîte.
// Cartouches et toners : le prix par cartouche (un pack de 4 divise son prix par 4). Cartes mémoire et clés USB : le prix par Go.
const MEM = "cartes-memoire";
const PAR: Record<Genre, string> = { encre: "la cartouche", bouteille: "le flacon", toner: "le toner", piece: "la pièce" };
// Prix retenu : la meilleure offre en stock, sinon le dernier prix relevé.
const prixDe = (p: Product) => { const b = best(p); return { b, prix: b.stock ? b.price : withVerdict(p).v.current }; };
const unite = (p: Product) => { const c = lire(p.name, p.brand), { b, prix } = prixDe(p); return { c, b, prix, u: prix / Math.max(1, c.n) }; };
const parGo = (p: Product) => { const m = memoire(p.name); if (!m) return null; const { b, prix } = prixDe(p); return { m, b, prix, k: prix / m.go }; };
const mois = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
const moinsCherGo = (slug: string) => { const l = byCategory(slug).map(parGo).filter((x) => !!x && x.b.stock).sort((a, b) => a!.k - b!.k); return l[0] ? `${eur(l[0].k)}/Go` : ""; };
const MARQUES = ["HP", "Canon", "Epson", "Brother", "Samsung"];
const slug = (t: string) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
// Filtre « Référence » : une option par série (Canon PG-545 et CL-546 vont ensemble), rangée par marque puis par numéro.
let series: Repere | null = null;
function references(): Repere {
  if (series) return series;
  const m = new Map<string, Set<string>>();
  for (const p of byCategory("cartouches-encre")) { const c = lire(p.name, p.brand); for (const r of c.refs) { const k = serie(r); m.set(k, (m.get(k) ?? new Set()).add(r)); } }
  const rang = (k: string) => { const i = MARQUES.findIndex((x) => k.startsWith(x)); return i < 0 ? 9 : i; };
  const opts = [...m].sort((a, b) => rang(a[0]) - rang(b[0]) || a[0].localeCompare(b[0], "fr", { numeric: true })).map(([k, refs]) => {
    const autres = [...refs].filter((r) => r !== k).map((r) => r.replace(/^\S+ /, ""));
    return { v: slug(k), l: [k, ...autres].join(" / "), t: (n: string, p: Product) => lire(n, p.brand).series.includes(k) };
  });
  return (series = { id: "ref", nom: "Référence", opts });
}
// La page ne montre que les 240 premières cartes : un filtre ne compte que celles-là, sinon une option mènerait à une liste vide.
let vues: Set<string> | null = null;
const vue = (p: Product) => (vues ??= new Set(chefs(byCategory("cartouches-encre").map(withVerdict).sort((a, b) => cout(a) - cout(b)), cout).slice(0, 240).map((x) => x.id))).has(p.id);
const garde = (r: Repere): Repere => ({ ...r, opts: r.opts.map((o) => ({ ...o, t: (n: string, p: Product) => vue(p) && o.t(n, p) })) });
// En stock d'abord, puis le moins cher par cartouche (ou par Go) ; tambours et pièces à la fin.
const cout = (p: Product) => { if (p.category === MEM) { const x = parGo(p); return x ? (x.b.stock ? 0 : 2e6) + x.k : 4e6; }
  const x = unite(p); return (x.b.stock ? 0 : 2e6) + (x.c.genre === "piece" ? 1e6 : 0) + x.u; };
const estMem = (c: { slug: string } | string) => (typeof c === "string" ? c : c.slug) === MEM;
// Le socle n'a qu'un nom de tri par facing : la page appelle h1 juste avant de lire tri, on retient donc le rayon en cours.
let rayon = "";
export const encre: Facing = {
  id: "encre",
  cats: ["cartouches-encre", MEM],
  h1: (c) => { rayon = c.slug; return estMem(c) ? `${c.name} : le prix par Go` : `${c.name} : le prix par cartouche`; },
  lead: (c, ps) => { const n = ps.filter(inStock).length;
    if (estMem(c)) { const k = moinsCherGo(c.slug); return <>Le prix par Go de {n} cartes et clés en stock, recalculé chaque jour, pour comparer une petite et une grande capacité.{k && <> Le Go le moins cher aujourd’hui{" "}: <b>{k}</b>.</>}</>; }
    return <>Le prix par cartouche de {n} cartouches, toners et flacons en stock, recalculé chaque jour, pour comparer les packs, les XL et les compatibles. Le filtre «{" "}Référence{" "}» retrouve la vôtre.</>; },
  meta: (c: Category) => { const n = byCategory(c.slug).filter(inStock).length;
    if (estMem(c)) { const k = moinsCherGo(c.slug); return { title: `${c.name} : prix par Go et meilleur moment pour acheter`, description: `${c.name} : le prix par Go de ${n} produits en stock, relevé chaque jour en Belgique.${k ? ` Le moins cher : ${k}.` : ""} Meilleurs mois : ${mois(c.bestMonths)}.` }; }
    return { title: `${c.name} : prix par cartouche et meilleur moment pour acheter`, description: `${c.name} : le prix par cartouche de ${n} produits en stock, packs, XL et compatibles compris, relevé chaque jour en Belgique. Meilleurs mois : ${mois(c.bestMonths)}.` }; },
  rang: cout,
  get tri() { return rayon === MEM ? "Prix par Go" : "Prix par cartouche"; },
  reperes: (cat) => cat === MEM ? [
    { id: "format", nom: "Format", opts: (["microsd", "sd", "usb"] as const).map((f) => ({ v: f, l: FORMATS[f], t: (n: string) => memoire(n)?.format === f })) },
    { id: "go", nom: "Capacité", opts: [
      { v: "32", l: "32 Go ou moins", t: (n) => (memoire(n)?.go ?? 1e9) <= 32 },
      { v: "64", l: "64 Go", t: (n) => { const g = memoire(n)?.go ?? 0; return g > 32 && g <= 64; } },
      { v: "128", l: "128 Go", t: (n) => { const g = memoire(n)?.go ?? 0; return g > 64 && g <= 128; } },
      { v: "256", l: "256 Go et plus", t: (n) => (memoire(n)?.go ?? 0) > 128 }] }] : ([
    { id: "type", nom: "Type", opts: [
      { v: "encre", l: "Jet d’encre", t: (n, p) => lire(n, p.brand).genre === "encre" },
      { v: "flacon", l: "Flacon de recharge", t: (n, p) => lire(n, p.brand).genre === "bouteille" },
      { v: "toner", l: "Toner laser", t: (n, p) => lire(n, p.brand).genre === "toner" },
      { v: "piece", l: "Tambour et pièces", t: (n, p) => lire(n, p.brand).genre === "piece" }] },
    { id: "couleur", nom: "Couleur", opts: [
      { v: "noir", l: "Noir", t: (n, p) => { const c = lire(n, p.brand).teintes; return c.length > 0 && c.every((x) => x === "K" || x === "PK"); } },
      { v: "couleur", l: "Couleur", t: (n, p) => { const c = lire(n, p.brand).teintes; return c.length > 0 && c.every((x) => x !== "K" && x !== "PK"); } },
      { v: "pack", l: "Noir et couleurs", t: (n, p) => { const c = lire(n, p.brand).teintes; return c.some((x) => x === "K" || x === "PK") && c.some((x) => x !== "K" && x !== "PK"); } }] },
    { id: "cap", nom: "Capacité", opts: [
      { v: "std", l: "Standard", t: (n, p) => { const c = lire(n, p.brand); return c.genre !== "piece" && c.cap === "std"; } },
      { v: "xl", l: "XL ou XXL", t: (n, p) => { const c = lire(n, p.brand); return c.genre !== "piece" && c.cap !== "std"; } }] },
    { id: "origine", nom: "Origine", opts: [
      { v: "origine", l: "D’origine", t: (n, p) => !lire(n, p.brand).compatible },
      { v: "compatible", l: "Compatible", t: (n, p) => lire(n, p.brand).compatible }] },
    // En dernier : sur téléphone, la longue liste des références ne repousse pas les autres filtres.
    references()] as Repere[]).map(garde),
  carte: (p, g) => {
    if (p.category === MEM) { const x = parGo(p); if (!x) return null;
      return { note: "capacités", puce: <PuceGo format={x.m.format} go={capacite(x.m.go)} />, prix: <b className="kg">{g && <small className="des">dès </small>}{eur(x.k)}<small>/Go</small></b>, sous: <span className="sac">{eur(x.prix)} les {capacite(x.m.go)}{!x.b.own && x.b.stock && <> chez {x.b.name}</>}</span> }; }
    const x = unite(p), puce = <Puce c={x.c} />;
    if (x.c.n < 2) return { note: "couleurs", puce };
    return { note: "couleurs", puce, prix: <b className="kg">{g && <small className="des">dès </small>}{eur(x.u)}<small> {PAR[x.c.genre]}</small></b>, sous: <span className="sac">{eur(x.prix)} les {x.c.n}{!x.b.own && x.b.stock && <> chez {x.b.name}</>}</span> };
  },
  Haut: ({ c, ps }) => estMem(c) ? <HautMemoire ps={ps} /> : <HautEncre ps={ps} />,
  fiche: (p) => {
    if (p.category === MEM) { const x = parGo(p); return x && <p className="pp-kg">Soit <b>{eur(x.k)}/Go</b> pour {capacite(x.m.go)}{!x.b.stock && ", au dernier prix relevé"}</p>; }
    const x = unite(p), c = x.c; if (!c.ref && !c.teintes.length) return null;
    return <p className="pp-kg ec-fi">{c.teintes.length > 0 && <Cartouches c={c} />}<span>{c.refs.join(" / ")}{c.teintes.length > 0 && <> · {contenu(c)}</>}{c.genre !== "piece" && <> · {CAP[c.cap]}</>} · {c.compatible ? <>compatible</> : <>d’origine</>}{c.n > 1 && <> · soit <b>{eur(x.u)}</b> {PAR[c.genre]}{!x.b.stock && ", au dernier prix relevé"}</>}</span></p>;
  },
};
