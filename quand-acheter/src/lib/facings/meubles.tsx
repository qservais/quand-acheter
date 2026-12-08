import { titreQuand } from "@/lib/titres";
import { byCategory, inStock, MONTHS, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { groupe } from "@/lib/variantes";
import { Gabarit, Mini } from "@/components/facings/meubles-gabarit";
import { cm, cote, places, taille, type Cote } from "./meubles/cotes";
import type { Facing, Opt, Repere } from "./types";
// Meubles : on choisit d'abord à la taille (est-ce que ça rentre ?). Les cotes sont lues dans le nom de chaque modèle.
const mois = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
const liste = (l: string[]) => l.join(", ").replace(/, ([^,]+)$/, " et $1");
const SOMMIER = /\/(?:Luröy|Lönset|Leirsund)\b/i;
const lu = (p: Product) => cote(p.name, p.category);
// Ce que la carte montre en gros, et la précision en petit.
function dims(c: Cote, name: string): { big: string; small: string } {
  if (c.g === "canape") {
    const big = c.forme === "seule" ? "Méridienne" : places(c.places!);
    const plus = [c.forme === "meridienne" && "avec méridienne", c.forme === "angle" && "d’angle", c.forme === "u" && "en U", /convertible/i.test(name) && "convertible", /relax/i.test(name) && "relax électrique", /extérieur/i.test(name) && "d’extérieur"];
    return { big, small: plus.filter(Boolean).join(", ") };
  }
  if (c.g === "armoire") return { big: c.l2 ? `${cm(c.l!)} / ${cm(c.l2)} cm` : c.p ? `${cm(c.l!)} × ${cm(c.p)} cm` : `${cm(c.l!)} cm`, small: [c.l2 && "d’angle", !c.p && !c.l2 && "de large", c.h && `${cm(c.h)} cm de haut`].filter(Boolean).join(", ") };
  if (c.g === "lit") return { big: `${cm(c.l!)} × ${cm(c.p!)} cm`, small: !/^\S+ Matelas/i.test(name) ? (SOMMIER.test(name) ? "avec sommier" : "") : /mi-ferme/i.test(name) ? "mi-ferme" : /\bferme\b/i.test(name) ? "ferme" : "" };
  return { big: `${cm(c.l!)} × ${cm(c.p!)} cm`, small: [/assis\/debout/i.test(name) && "assis/debout", c.h && `${cm(c.h)} cm de haut`].filter(Boolean).join(", ") };
}
// Filtres : une option = un test sur le nom.
const o = (v: string, l: string, t: (c: Cote, name: string) => boolean): Opt => ({ v, l, t: (name, p) => { const c = cote(name, p.category); return !!c && t(c, name); } });
const entre = (a: number, b: number) => (c: Cote) => !!c.l && c.l >= a && c.l < b;
const largeurLit = (cat: string): Repere => ({ id: "largeur", nom: cat === "lits" ? "Couchage" : "Largeur", opts: [o("1p", "80 ou 90 cm", (c) => c.l === 80 || c.l === 90), ...[140, 160, 180].map((x) => o(String(x), `${x} cm`, (c) => c.l === x))] });
const REPERES: Record<string, Repere[]> = {
  "armoires-dressings": [
    { id: "largeur", nom: "Largeur", opts: [o("l1", "Moins de 100 cm", entre(0, 100)), o("l2", "100 à 149 cm", entre(100, 150)), o("l3", "150 à 199 cm", entre(150, 200)), o("l4", "200 à 249 cm", entre(200, 250)), o("l5", "250 cm et plus", entre(250, 1000))] },
    { id: "hauteur", nom: "Hauteur", opts: [o("h1", "Moins de 210 cm", (c) => !!c.h && c.h < 210), o("h2", "210 cm et plus", (c) => !!c.h && c.h >= 210)] },
    { id: "profondeur", nom: "Profondeur", opts: [o("p1", "Moins de 50 cm", (c) => !!c.p && c.p < 50), o("p2", "50 cm et plus", (c) => !!c.p && c.p >= 50)] },
    { id: "type", nom: "Type", opts: [o("coul", "Portes coulissantes", (_, n) => /coulissant|pte coul/i.test(n)), o("angle", "Armoire d’angle", (c) => !!c.l2), o("caisson", "Caisson seul", (_, n) => /caissons? (?:d[’']armoire|armoire)/i.test(n))] },
  ],
  canapes: [
    { id: "places", nom: "Places", opts: [o("m", "Méridienne seule", (c) => c.forme === "seule"), o("2", "2 places", (c) => c.places === 2), o("3", "3 places", (c) => c.places === 3), o("4", "4 places", (c) => c.places === 4 || c.places === 4.5), o("5", "5 places et plus", (c) => (c.places ?? 0) >= 5)] },
    { id: "forme", nom: "Forme", opts: [o("droit", "Droit", (c) => c.forme === "droit"), o("meridienne", "Avec méridienne", (c) => c.forme === "meridienne"), o("angle", "D’angle", (c) => c.forme === "angle"), o("u", "En U", (c) => c.forme === "u")] },
    { id: "usage", nom: "Couchage et usage", opts: [o("conv", "Convertible", (_, n) => /convertible/i.test(n)), o("relax", "Relax électrique", (_, n) => /relax/i.test(n)), o("ext", "Extérieur", (_, n) => /extérieur/i.test(n))] },
  ],
  lits: [largeurLit("lits"),
    { id: "sommier", nom: "Sommier", opts: [o("avec", "Avec sommier à lattes", (_, n) => SOMMIER.test(n)), o("sans", "Cadre seul", (_, n) => /Cadre de lit/i.test(n) && !SOMMIER.test(n))] },
    { id: "type", nom: "Type", opts: [o("cadre", "Cadre de lit", (_, n) => /Cadre de lit(?! matelassé)/i.test(n)), o("tissu", "Cadre matelassé", (_, n) => /matelassé/i.test(n)), o("banquette", "Banquette ou empilable", (_, n) => /banquette|empilable|extensible/i.test(n))] },
  ],
  matelas: [largeurLit("matelas"),
    { id: "fermete", nom: "Fermeté", opts: [o("fe", "Ferme", (_, n) => /\bferme\b/i.test(n.replace(/mi-ferme/gi, ""))), o("mi", "Mi-ferme", (_, n) => /mi-ferme/i.test(n))] },
    { id: "type", nom: "Type", opts: [o("ensaches", "Ressorts ensachés", (_, n) => /ensachés/i.test(n)), o("ressorts", "Ressorts", (_, n) => /ressorts(?! ensachés)/i.test(n)), o("sur", "Avec surmatelas", (_, n) => /surmatelas/i.test(n)), o("mousse", "Mousse", (_, n) => /mousse/i.test(n))] },
  ],
  bureaux: [
    { id: "largeur", nom: "Largeur", opts: [o("l1", "Moins de 100 cm", entre(0, 100)), o("l2", "100 à 129 cm", entre(100, 130)), o("l3", "130 cm et plus", entre(130, 1000))] },
    { id: "type", nom: "Type", opts: [o("ad", "Assis/debout", (_, n) => /assis\/debout/i.test(n)), o("gamer", "Gamer", (_, n) => /gamer/i.test(n)), o("rangement", "Avec rangement", (_, n) => /rangement|tiroir|étagère/i.test(n))] },
  ],
};
const TITRE: Record<string, string> = { "armoires-dressings": "par largeur, au centimètre", canapes: "par nombre de places", lits: "par largeur de couchage", matelas: "par largeur", bureaux: "par taille de plateau" };
// Les largeurs (ou places) du rayon, en stock.
function bornes(slug: string) {
  const st = byCategory(slug).filter(inStock), cs = st.map(lu).filter((c): c is Cote => !!c);
  const ls = cs.map((c) => c.l).filter((x): x is number => !!x).sort((a, b) => a - b), ps = cs.map((c) => c.places).filter((x): x is number => !!x).sort((a, b) => a - b);
  return { n: st.length, ls, ps, hs: cs.map((c) => c.h ?? 0), cs };
}
function accroche(slug: string): string {
  const { n, ls, ps, hs, cs } = bornes(slug), lmin = ls[0], lmax = ls.at(-1);
  if (slug === "canapes") return `${n} canapés en stock, dont ${cs.filter((c) => c.forme === "seule").length} méridiennes seules. Les autres vont de ${cm(Math.floor(ps[0] ?? 2))} à ${cm(Math.floor(ps.at(-1) ?? 2))} places. Le nombre de places est lu dans le nom de chaque modèle.`;
  if (slug === "lits" || slug === "matelas") { const w = liste([...new Set(ls.filter((x) => x >= 80))].map(cm)); return slug === "lits" ? `${n} lits en stock, en ${w} cm de large, tous en 200 cm de long. Le matelas se prend à la même largeur que le lit.` : `${n} matelas en stock, en ${w} cm de large. Prenez la largeur de votre lit.`; }
  if (slug === "bureaux") return `${cs.length} bureaux en stock, de ${cm(lmin ?? 0)} à ${cm(lmax ?? 0)} cm de large, dont ${byCategory(slug).filter((p) => inStock(p) && /assis\/debout/i.test(p.name)).length} assis/debout.`;
  return `${n} modèles en stock, de ${cm(lmin ?? 0)} à ${cm(lmax ?? 0)} cm de large et jusqu’à ${cm(Math.max(0, ...hs))} cm de haut. Mesurez le mur et la hauteur sous plafond, puis filtrez par largeur.`;
}
// La page d'un rayon ne garde que 240 cartes : triées de la plus petite à la plus grande, les grandes armoires n'y seraient jamais.
// Au-delà de 240 cartes, on retient donc les moins chères de chaque tranche de largeur, à tour de rôle ; les autres passent après.
const LIM = 240, retenus = new Map<string, Set<string> | null>();
const carte = (p: Product) => groupe(p)?.id ?? p.id;
function retenu(p: Product) {
  const cat = p.category;
  if (!retenus.has(cat)) {
    const par = new Map<string, { k: string; t: string; cout: number }>(), r0 = REPERES[cat]?.[0];
    for (const x of byCategory(cat)) { const k = carte(x), b = best(x), cout = (b.stock ? 0 : 1e6) + b.price, y = par.get(k); if (!y || cout < y.cout) par.set(k, { k, t: r0?.opts.find((o) => o.t(x.name, x))?.v ?? "", cout }); }
    if (par.size <= LIM) retenus.set(cat, null);
    else {
      const files = new Map<string, string[]>(); for (const y of [...par.values()].sort((a, b) => a.cout - b.cout)) files.set(y.t, [...(files.get(y.t) ?? []), y.k]);
      const garde = new Set<string>(), l = [...files.values()];
      for (let i = 0; garde.size < LIM && l.some((f) => f.length > i); i++) for (const f of l) if (f[i] && garde.size < LIM) garde.add(f[i]);
      retenus.set(cat, garde);
    }
  }
  const g = retenus.get(cat); return !g || g.has(carte(p));
}
export const meubles: Facing = {
  id: "meubles",
  cats: ["armoires-dressings", "canapes", "lits", "matelas", "bureaux"],
  h1: (c) => `${c.name}, ${TITRE[c.slug] ?? "par taille"}`,
  lead: (c) => accroche(c.slug),
  meta: (c) => ({ title: titreQuand(c, `Prix ${TITRE[c.slug] ?? "par taille"}`), description: `Meilleurs mois pour acheter ${c.one} : ${mois(c.bestMonths)}. ${accroche(c.slug)} Prix relevés chaque jour en Belgique.` }),
  // Du plus petit au plus grand ; en stock d'abord, puis le moins cher à taille égale.
  rang: (p) => { const b = best(p); return (retenu(p) ? 0 : 2e9) + (b.stock ? 0 : 1e9) + taille(lu(p)) * 1e5 + Math.min(b.price, 99999); },
  tri: "Du plus petit au plus grand",
  reperes: (cat) => REPERES[cat] ?? [],
  carte: (p) => { const c = lu(p); if (!c) return null; const d = dims(c, p.name), bo = best(p);
    return { puce: <Mini c={c} />, sous: <span className="sac mb-dim"><b>{d.big}</b>{d.small && <small>{d.small}</small>}{!bo.own && bo.stock && <small>chez {bo.name}</small>}</span> }; },
  Haut: ({ c, cartes }) => <Gabarit cat={c.slug} cartes={cartes} />,
  fiche: (p) => { const c = lu(p); if (!c) return null; const d = dims(c, p.name);
    const txt = c.g === "armoire" ? [`${cm(c.l!)} cm de large`, c.l2 && `${cm(c.l2)} cm sur l’autre côté`, c.p && `${cm(c.p)} cm de profondeur`, c.h && `${cm(c.h)} cm de haut`].filter(Boolean).join(", ")
      : c.g === "bureau" ? [`Plateau de ${cm(c.l!)} × ${cm(c.p!)} cm`, c.h && `${cm(c.h)} cm de haut`].filter(Boolean).join(", ")
      : c.g === "lit" ? (p.category === "matelas" ? `Pour un lit de ${cm(c.l!)} × ${cm(c.p!)} cm` : `Couchage de ${cm(c.l!)} × ${cm(c.p!)} cm`)
      : [d.big, d.small].filter(Boolean).join(", ");
    const ref = c.g === "armoire" || c.g === "bureau" ? "à côté d’une porte de 80 cm" : c.g === "lit" ? "sur un lit de 140 × 200 cm" : "";
    return <p className="mb-fiche"><Mini c={c} /><span><b>{txt.replace(/^./, (x) => x.toUpperCase())}</b>{ref && <small>Le gabarit le dessine {ref}.</small>}</span></p>; },
};
