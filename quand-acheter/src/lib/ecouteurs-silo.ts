// Silo « écouteurs et casques » (docs/seo/2026-12-17-silo-ecouteurs.md) : page mère /meilleur-moment-pour-acheter/ecouteurs-casques/,
// filles /quand-acheter/{famille}/ (config/families.mjs) et un article. Tout est calculé à chaque publication : aucune date, aucun prix écrit ici.
import { inStock, live, type Product } from "./data";
import { blackFriday, cyberMonday } from "./events";
import { members, type Family } from "./families";
import { best } from "./offers";
import { uniques } from "./variantes";
export const RAYON = "ecouteurs-casques";
// Les filles du silo (familles du rayon, plus Bose, dont la page couvre aussi ses enceintes).
export const FILLES = ["airpods", "airpods-pro", "airpods-max", "casque-sony", "bose", "bose-quietcomfort", "galaxy-buds", "ecouteurs-jbl", "casque-sennheiser", "soundcore"];
// Lignées : une génération suit l'autre quand la marque les numérote ainsi (« WH-1000XM5 » puis « XM6 »). Seules les générations relevées sur le site comptent ;
// la date d'apparition est celle du premier prix connu (relevé quotidien ou archive), jamais une date de sortie supposée.
type Gen = [nom: string, re: RegExp];
type Def = { nom: string; fams: string[]; gens: Gen[] };
const L = (nom: string, fams: string[], ...gens: Gen[]): Def => ({ nom, fams, gens });
// Lots (téléphone, traceur), embouts et étuis vendus pour un modèle : pas le modèle lui-même.
const EXCLU = /smart ?tag|\bvoor\b|oordopjes|embouts?|\bcoque\b|galaxy s\d|earfun/i;
export const DEFS: Def[] = [
  L("AirPods", ["airpods"], ["AirPods 3", /^apple airpods \(3/i], ["AirPods 4", /^apple airpods 4\b(?!.*(?:réduction|anc\b))/i], ["AirPods 5", /^apple airpods 5\b/i]),
  L("AirPods Pro", ["airpods", "airpods-pro"], ["AirPods Pro 2", /^apple airpods pro (?:2\b|\(2nd)/i], ["AirPods Pro 3", /^apple airpods pro 3\b/i]),
  L("AirPods Max", ["airpods", "airpods-max"], ["AirPods Max", /^apple airpods max\b(?! 2)/i], ["AirPods Max 2", /^apple airpods max 2\b/i]),
  L("Sony WH-1000X", ["casque-sony"], ["WH-1000XM4", /wh-1000xm4/i], ["WH-1000XM5", /wh-1000xm5/i], ["WH-1000XM6", /wh-1000xm6/i]),
  L("Sony WF-1000X", ["casque-sony"], ["WF-1000XM5", /wf-1000xm5/i], ["WF-1000XM6", /wf-1000xm6/i]),
  L("Bose QuietComfort Ultra Headphones", ["bose", "bose-quietcomfort"], ["QC Ultra Headphones", /quietcomfort ultra casque audio/i], ["QC Ultra Headphones (2e gén.)", /quietcomfort ultra (?:headphones )?\((?:2e|2nd)/i]),
  L("Bose QuietComfort Headphones", ["bose", "bose-quietcomfort"], ["QuietComfort Headphones", /^(?:bose quietcomfort casque audio|casque bose quietcomfort sans fil)/i], ["QuietComfort Headphones (2e gén.)", /quietcomfort headphones \(?(?:2e|2nd)/i]),
  L("Galaxy Buds", ["galaxy-buds"], ["Galaxy Buds3", /galaxy buds ?3\b(?! ?(?:pro|fe))/i], ["Galaxy Buds4", /galaxy buds ?4\b(?! ?pro)/i]),
  L("Galaxy Buds Pro", ["galaxy-buds"], ["Galaxy Buds3 Pro", /galaxy buds ?3 ?pro/i], ["Galaxy Buds4 Pro", /galaxy buds ?4 ?pro/i]),
  L("Sennheiser Momentum", ["casque-sennheiser"], ["Momentum 4", /momentum 4(?: wireless\b|,)/i], ["Momentum 5", /momentum 5 wireless/i]),
  L("Sennheiser Momentum True Wireless", ["casque-sennheiser"], ["Momentum True Wireless 4", /momentum (?:true wireless|tws) 4/i], ["Momentum True Wireless 5", /momentum (?:true wireless|tws) 5/i]),
  L("JBL Live Beam", ["ecouteurs-jbl"], ["Live Beam 3", /jbl live beam 3/i], ["Live Beam 4", /jbl live beam 4/i]),
  L("JBL Live Buds", ["ecouteurs-jbl"], ["Live Buds 3", /jbl live buds 3/i], ["Live Buds 4", /jbl live buds 4/i]),
  L("JBL Live Flex", ["ecouteurs-jbl"], ["Live Flex 3", /jbl live flex 3/i], ["Live Flex 4", /jbl live flex 4/i]),
  L("JBL Live NC (supra)", ["ecouteurs-jbl"], ["Live 670NC", /jbl live 670 ?nc/i], ["Live 680NC", /jbl live 680 ?nc/i]),
  L("JBL Live NC (circum)", ["ecouteurs-jbl"], ["Live 770NC", /jbl live 770 ?nc/i], ["Live 780NC", /jbl live 780 ?nc/i]),
  L("JBL Endurance Peak", ["ecouteurs-jbl"], ["Endurance Peak 3", /jbl endurance ?peak 3/i], ["Endurance Peak 4", /jbl endurance ?peak 4/i]),
  L("Soundcore Liberty Pro", ["soundcore"], ["Liberty 4 Pro", /soundcore liberty 4 pro/i], ["Liberty 5 Pro", /soundcore liberty 5 pro\b(?! max)/i]),
  L("Soundcore AeroClip", ["soundcore"], ["AeroClip", /soundcore aeroclip\b(?! 2)/i], ["AeroClip 2", /soundcore aeroclip 2/i]),
  L("Soundcore AeroFit Pro", ["soundcore"], ["AeroFit Pro", /soundcore aerofit pro/i], ["AeroFit 2 Pro", /soundcore aerofit 2 pro/i]),
  L("Soundcore Sleep", ["soundcore"], ["Sleep A20", /soundcore sleep a20/i], ["Sleep A30", /soundcore sleep a30/i]),
];
const jour = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export type Noeud = { nom: string; slug: string; prix: number; chez: string; depuis: string; bas: number; basD: string; fiches: number; moins: number | null; neuf: boolean };
export type Lignee = { nom: string; fams: string[]; noeuds: Noeud[] };
let ls: Lignee[] | null = null;
// Chaque génération : la fiche en stock la moins chère (tous magasins), son premier prix connu et son plus bas connu, toutes fiches confondues.
// Une lignée ne compte qu'avec au moins deux générations en stock ; on garde les trois dernières.
export const lignees = (): Lignee[] => ls ??= (() => {
  const ps = live().filter((p) => p.category === RAYON && !EXCLU.test(p.name));
  return DEFS.map((d) => {
    const noeuds = d.gens.map(([nom, re]) => { const l = ps.filter((p) => re.test(p.name)), on = l.map((p) => ({ p, o: best(p) })).filter((x) => x.o.stock).sort((a, b) => a.o.price - b.o.price);
      if (!on.length) return null; const h = l.flatMap((p) => p.history), o = on[0].o, bas = Math.min(...h.map((x) => x.p));
      // L'offre du jour d'un autre magasin peut passer sous le plus bas des fiches : elle devient le plus bas connu.
      const ici = o.price < bas, basD = ici ? o.date.slice(0, 10) : h.filter((x) => x.p === bas).map((x) => x.d).sort().at(-1)!;
      return { nom, slug: on[0].p.slug, prix: o.price, chez: o.name, depuis: h.map((x) => x.d).sort()[0], bas: ici ? o.price : bas, basD, fiches: l.length, moins: null, neuf: false } as Noeud; })
      .filter((x): x is Noeud => !!x).slice(-3);
    const neuf = noeuds.at(-1); if (neuf) { neuf.neuf = true; for (const x of noeuds.slice(0, -1)) x.moins = Math.round((neuf.prix - x.prix) * 100) / 100; }
    return { nom: d.nom, fams: d.fams, noeuds };
  }).filter((l) => l.noeuds.length > 1);
})();
export const ligneesDe = (slug: string) => lignees().filter((l) => l.fams.includes(slug));
// Génération précédente contre la plus récente, aujourd'hui : moins chère (au moins 1 % d'écart), au même prix, ou plus chère.
export const bilanGen = (l: Lignee[]) => { const x = l.flatMap((y) => y.noeuds.filter((n) => !n.neuf).map((n) => ({ n, r: n.moins! / y.noeuds.at(-1)!.prix })));
  return { n: x.length, moins: x.filter((y) => y.r >= 0.01).length, plus: x.filter((y) => y.r <= -0.01).length, max: x.toSorted((a, b) => b.n.moins! - a.n.moins!)[0]?.n ?? null }; };
// Depuis le Cyber Monday : prix du jour contre prix relevé par nous le jour du Cyber Monday (ou le dernier relevé du week-end du Black Friday),
// même fiche, en stock aux deux dates, au moins 7 jours plus tard. Un modèle compté une fois (lib/variantes, uniques).
export const CM_MIN = 8;
export type Cyber = { bf: string; cm: string; debut: string; jusqua: string; n: number; plus: number; moins: number; pareil: number; mediane: number | null };
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
export function depuisCyber(ps: Product[], now = new Date()): Cyber {
  const t = now.toISOString().slice(0, 10), y = now.getUTCFullYear(), cm = cyberMonday(y) < t ? cyberMonday(y) : cyberMonday(y - 1), de = jour(cm, -3);
  const l = uniques(ps.filter(inStock).map((p) => { const h = p.history.filter((x) => !x.a), a = h.filter((x) => x.d >= de && x.d <= cm).at(-1), b = h.at(-1)!;
    return a?.s && b.d >= jour(cm, 7) ? { id: p.id, r: b.p / a.p - 1, d: b.d } : null; }).filter((x): x is { id: string; r: number; d: string } => !!x));
  // Premier relevé quotidien de ces fiches : après le Black Friday, son effet ne se mesure pas encore (pas de prix d'avant comparable).
  const debut = ps.flatMap((p) => p.history.find((x) => !x.a)?.d ?? []).sort()[0] ?? "";
  return { bf: blackFriday(Number(cm.slice(0, 4))), cm, debut, jusqua: l.map((x) => x.d).sort().at(-1) ?? "", n: l.length, plus: l.filter((x) => x.r >= 0.01).length, moins: l.filter((x) => x.r <= -0.01).length, pareil: l.filter((x) => Math.abs(x.r) < 0.01).length, mediane: med(l.map((x) => x.r)) };
}
// Modèles suivis : un par modèle (couleurs et versions réunies), en stock.
export const modeles = (ps: Product[]) => uniques(ps.filter(inStock)).length;
// Une fille du silo est ouverte aux moteurs avec au moins 3 modèles en stock, ou une lignée de deux générations en stock à comparer.
// Sinon : en ligne, mais hors index et hors plan du site. Les autres familles ne sont pas concernées.
export const filleOk = (f: Pick<Family, "slug" | "cat" | "match">) => !FILLES.includes(f.slug) || modeles(members(f as Family)) >= 3 || ligneesDe(f.slug).length > 0;
// Article « génération d'avant » : créé seulement avec au moins 4 lignées comparables, dont une au moins où l'ancienne n'est pas moins chère
// (son titre pose la question, sa réponse « pas toujours » doit rester vraie).
export const GUIDE = "ecouteurs-generation-precedente";
export const guideOk = () => { const l = lignees(), b = bilanGen(l); return l.length >= 4 && b.n - b.moins >= 1; };
