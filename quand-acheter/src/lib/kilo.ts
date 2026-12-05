import { withVerdict, type Product } from "./data";
import { best } from "./offers";
// Rayons où l'on compare au poids : nourriture et litière. Le poids se lit dans le nom du produit.
export const AU_KILO = new Set(["croquettes-chat", "croquettes-chien", "patees-chat", "litieres-chat"]);
export type Poids = { q: number; u: "kg" | "l" };
const Q = /(?:(\d+)\s*x\s*)?(\d+(?:[.,]\d+)?)\s*(kg|g|litres?|liters?|l|ml)\b/i;
const QG = new RegExp(Q.source, "gi");
const lu = (m: RegExpMatchArray): Poids => {
  let v = parseFloat(m[2].replace(",", ".")) * (m[1] ? Number(m[1]) : 1), u = m[3].toLowerCase();
  if (u === "g") { v /= 1000; u = "kg"; } else if (u === "ml") { v /= 1000; u = "l"; } else if (u !== "kg") u = "l";
  return { q: Math.round(v * 1000) / 1000, u: u as Poids["u"] };
};
// Somme des quantités d'une même unité : « 10 kg + 2 kg ».
const somme = (t: string): Poids | null => { const l = [...t.matchAll(QG)].map(lu); if (!l.length) return null; const kg = l.filter((x) => x.u === "kg"), u = kg.length ? kg : l; return { q: Math.round(u.reduce((n, x) => n + x.q, 0) * 1000) / 1000, u: u[0].u }; };
export function poids(name: string): Poids | null {
  const t = name.replace(/\s+/g, " ");
  // Le total entre parenthèses fait foi : « 11 L (4,6 kg) », « 12 kg (10 kg + 2 kg) », « (120 x 85 g) ».
  const par = [...t.matchAll(/\(([^()]*\d[^()]*)\)/g)].map((m) => m[1]).filter((x) => Q.test(x) && /^[\d\s.,x+kglitresm]*$/i.test(x)).at(-1);
  if (par) return somme(par);
  // « 14 + 4 kg gratis » : le chiffre sans unité compte aussi.
  const plus = t.match(/(\d+(?:[.,]\d+)?) ?\+ ?(\d+(?:[.,]\d+)?) ?(kg|l)\b ?(?:offerts?|offertes?|gratuits?|gratis|extra|cadeau)/i);
  if (plus) return { q: parseFloat(plus[1].replace(",", ".")) + parseFloat(plus[2].replace(",", ".")), u: plus[3].toLowerCase() as Poids["u"] };
  const m = t.match(Q); if (!m || m.index === undefined) return null;
  const p = lu(m), suite = t.slice(m.index + m[0].length);
  // Le bonus offert de même unité s'ajoute : « 12 kg + 2,4 kg offerts », « 6 l + 2 l supplément ».
  const b = suite.match(new RegExp(`^\\s*\\+\\s*${Q.source}\\s*(?:offerts?|offertes?|gratuits?|gratis|suppl[ée]ment|extra|cadeau)`, "i"));
  if (b) { const x = lu(b); if (x.u === p.u) p.q = Math.round((p.q + x.q) * 1000) / 1000; }
  // Une fraction de kilo vendue au prix d'un sac (friandise, complément) se compare mal : on l'écarte.
  return p.q >= 0.2 ? p : null;
}
export const parKilo = (prix: number, w: Poids) => Math.round((prix / w.q) * 100) / 100;
export const unite = (w: Poids) => (w.u === "kg" ? "kg" : "L");
const fmt = (n: number) => n.toLocaleString("fr-BE", { maximumFractionDigits: 3 });
export const format = (w: Poids) => `${fmt(w.q)} ${unite(w)}`;
export const euro = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
// Repères qui servent de filtres : format du sac, âge, besoin, taille du chien.
type Repere = { id: string; nom: string; opts: { v: string; l: string; t: (n: string, w: Poids | null) => boolean }[] };
const AGE = { jeune: /\b(chatons?|kitten|chiots?|puppy|junior|baby|babycat|starter)\b/i, senior: /\b(senior|mature|ageing|aging)\b|\b\d{1,2} ?\+/i };
export function reperes(cat: string): Repere[] {
  const chat = cat !== "croquettes-chien", sec = cat !== "patees-chat";
  const fo = cat === "patees-chat" ? [1, 3] : cat === "litieres-chat" ? [6, 12] : [3, 8];
  const r: Repere[] = [{ id: "format", nom: "Format", opts: [
    { v: "petit", l: `Moins de ${fo[0]} kg`, t: (_, w) => !!w && w.u === "kg" && w.q < fo[0] },
    { v: "moyen", l: `${fo[0]} à ${fo[1]} kg`, t: (_, w) => !!w && w.u === "kg" && w.q >= fo[0] && w.q <= fo[1] },
    { v: "grand", l: `Plus de ${fo[1]} kg`, t: (_, w) => !!w && w.u === "kg" && w.q > fo[1] },
    ...(cat === "litieres-chat" ? [{ v: "litre", l: "Vendue au litre", t: (_: string, w: Poids | null) => w?.u === "l" }] : [])] }];
  if (cat === "litieres-chat") r.push({ id: "type", nom: "Type", opts: [
    { v: "agglomerante", l: "Agglomérante", t: (n) => /agglom|klonter|clumping/i.test(n) },
    { v: "vegetale", l: "Végétale (bois, maïs, tofu)", t: (n) => /bois|hout|wood|pin|maïs|mais|corn|tofu|plant|végétal|vegetal|papier|paper|blé|tarwe|soja/i.test(n) },
    { v: "silice", l: "Silice", t: (n) => /silic|crystal|cristal|pearls?/i.test(n) }] });
  else r.push({ id: "age", nom: "Âge", opts: [
    { v: "jeune", l: chat ? "Chaton" : "Chiot", t: (n) => AGE.jeune.test(n) },
    { v: "adulte", l: "Adulte", t: (n) => !AGE.jeune.test(n) && !AGE.senior.test(n) },
    { v: "senior", l: "Senior", t: (n) => AGE.senior.test(n) }] },
  { id: "besoin", nom: "Besoin", opts: [
    { v: "sterilise", l: chat ? "Chat stérilisé" : "Chien stérilisé", t: (n) => /st[ée]rili[sz]|sterilcat|castr|neutered|gecastreerd/i.test(n) },
    { v: "sans-cereales", l: "Sans céréales", t: (n) => /sans c[ée]r[ée]ales|grain[- ]?free|graanvrij|zonder granen/i.test(n) },
    ...(sec ? [{ v: "light", l: "Light, contrôle du poids", t: (n: string) => /\b(light|weight|minceur|lite)\b/i.test(n) }] : []),
    { v: "veto", l: "Diète vétérinaire", t: (n) => /veterinary|v[ée]t[ée]rinaire|renal|urinary|hepatic|gastro|diabetic|hypoallergenic|prescription diet/i.test(n) }] });
  if (cat === "croquettes-chien") r.push({ id: "taille", nom: "Taille du chien", opts: [
    { v: "petit", l: "Petit chien", t: (n) => /\b(mini|x-?small|small|toy)\b/i.test(n) },
    { v: "moyen", l: "Chien moyen", t: (n) => /\bmedium\b/i.test(n) },
    { v: "grand", l: "Grand chien", t: (n) => /\b(large|maxi|giant)\b/i.test(n) }] });
  return r;
}
// Les repères d'un produit, sous la forme « format:grand age:adulte ».
export const tags = (cat: string, name: string) => { const w = poids(name); return reperes(cat).flatMap((r) => r.opts.filter((o) => o.t(name, w)).map((o) => `${r.id}:${o.v}`)).join(" "); };
// Prix au kilo d'une fiche : la meilleure offre en stock, sinon le dernier prix relevé.
export const kiloDe = (p: Product) => { const w = poids(p.name); if (!w) return null; const b = best(p), prix = b.stock ? b.price : withVerdict(p).v.current; return { w, prix, k: parKilo(prix, w), stock: b.stock }; };
// Pour ranger : en stock d'abord, au kilo avant le litre, puis le moins cher.
export const rangKilo = (p: Product) => { const x = kiloDe(p); return x ? (x.stock ? 0 : 2e6) + (x.w.u === "l" ? 1e6 : 0) + x.k : 4e6; };
