// Silo « écouteurs et casques » (docs/seo/2026-12-17-silo-ecouteurs.md) : page mère /meilleur-moment-pour-acheter/ecouteurs-casques/,
// filles /quand-acheter/{famille}/ (config/families.mjs) et un article. Tout est calculé à chaque publication : aucune date, aucun prix écrit ici.
import { propres, RELEVES_MIN } from "./prix-fiable";
import { inStock, live, merchant, partenaire, type Product } from "./data";
import { blackFriday, cyberMonday } from "./events";
import { members, type Family } from "./families";
import { uniques } from "./variantes";
export const RAYON = "ecouteurs-casques";
// Les filles du silo (familles du rayon, plus Bose, dont la page couvre aussi ses enceintes). Les « mères de marque » (airpods, bose) donnent la vue
// d'ensemble et lient leurs gammes ; chaque lignée n'apparaît que sur une page, la plus précise.
export const FILLES = ["airpods", "airpods-pro", "airpods-max", "casque-sony", "bose", "bose-quietcomfort", "galaxy-buds", "ecouteurs-jbl", "casque-sennheiser", "soundcore"];
export const GAMMES: Record<string, string[]> = { airpods: ["airpods-pro", "airpods-max"], bose: ["bose-quietcomfort"] };
// Lignées : une génération suit l'autre quand la marque les numérote ainsi (« WH-1000XM5 » puis « XM6 »). Seules les générations relevées sur le site comptent ;
// la date d'apparition est celle du premier prix connu (relevé quotidien ou archive), jamais une date de sortie supposée.
// Une fiche dont le nom ne dit pas la génération la prend par son code-barres, s'il est celui d'une fiche reconnue (même produit, autre magasin).
// Bose QuietComfort Headphones : retirée, la 1re génération ne se prouve ni par le nom ni par le code-barres.
type Gen = [nom: string, re: RegExp];
type Def = { nom: string; fam: string; gens: Gen[] };
const L = (nom: string, fam: string, ...gens: Gen[]): Def => ({ nom, fam, gens });
// Lots (téléphone, traceur), embouts et étuis vendus pour un modèle : pas le modèle lui-même.
const EXCLU = /smart ?tag|\bvoor\b|oordopjes|embouts?|\bcoque\b|galaxy s\d|earfun/i;
// Titre d'une fiche pas en français (vendeur bol en espagnol, en néerlandais…) : jamais montré dans la frise.
const ETRANGER = /\b(?:auriculares|inalámbric\w*|cancelación|kopfhörer|draadloze|oordopjes|koptelefoon)\b/i;
export const DEFS: Def[] = [
  L("AirPods", "airpods", ["AirPods 3", /^apple airpods \(3/i], ["AirPods 4", /^apple airpods 4\b(?!.*(?:réduction|anc\b))/i], ["AirPods 5", /^apple airpods 5\b/i]),
  L("AirPods Pro", "airpods-pro", ["AirPods Pro 2", /^apple airpods pro (?:2\b|\(2nd)/i], ["AirPods Pro 3", /^apple airpods pro 3\b/i]),
  L("AirPods Max", "airpods-max", ["AirPods Max", /^apple airpods max\b(?! 2)/i], ["AirPods Max 2", /^apple airpods max 2\b/i]),
  L("Sony WH-1000X", "casque-sony", ["WH-1000XM4", /wh-1000xm4/i], ["WH-1000XM5", /wh-1000xm5/i], ["WH-1000XM6", /wh-1000xm6/i]),
  L("Sony WF-1000X", "casque-sony", ["WF-1000XM5", /wf-1000xm5/i], ["WF-1000XM6", /wf-1000xm6/i]),
  L("Bose QuietComfort Ultra Headphones", "bose-quietcomfort", ["QC Ultra Headphones", /quietcomfort ultra casque audio/i], ["QC Ultra Headphones (2e gén.)", /quietcomfort ultra (?:headphones )?\((?:2e|2nd)/i]),
  L("Galaxy Buds", "galaxy-buds", ["Galaxy Buds3", /galaxy buds ?3\b(?! ?(?:pro|fe))/i], ["Galaxy Buds4", /galaxy buds ?4\b(?! ?pro)/i]),
  L("Galaxy Buds Pro", "galaxy-buds", ["Galaxy Buds3 Pro", /galaxy buds ?3 ?pro/i], ["Galaxy Buds4 Pro", /galaxy buds ?4 ?pro/i]),
  L("Sennheiser Momentum", "casque-sennheiser", ["Momentum 4", /momentum 4(?: wireless\b|,)/i], ["Momentum 5", /momentum 5 wireless/i]),
  L("Sennheiser Momentum True Wireless", "casque-sennheiser", ["Momentum True Wireless 4", /momentum (?:true wireless|tws) 4/i], ["Momentum True Wireless 5", /momentum (?:true wireless|tws) 5/i]),
  L("JBL Live Beam", "ecouteurs-jbl", ["Live Beam 3", /jbl live beam 3/i], ["Live Beam 4", /jbl live beam 4/i]),
  L("JBL Live Buds", "ecouteurs-jbl", ["Live Buds 3", /jbl live buds 3/i], ["Live Buds 4", /jbl live buds 4/i]),
  L("JBL Live Flex", "ecouteurs-jbl", ["Live Flex 3", /jbl live flex 3/i], ["Live Flex 4", /jbl live flex 4/i]),
  L("JBL Live NC (supra)", "ecouteurs-jbl", ["Live 670NC", /jbl live 670 ?nc/i], ["Live 680NC", /jbl live 680 ?nc/i]),
  L("JBL Live NC (circum)", "ecouteurs-jbl", ["Live 770NC", /jbl live 770 ?nc/i], ["Live 780NC", /jbl live 780 ?nc/i]),
  L("JBL Endurance Peak", "ecouteurs-jbl", ["Endurance Peak 3", /jbl endurance ?peak 3/i], ["Endurance Peak 4", /jbl endurance ?peak 4/i]),
  L("Soundcore Liberty Pro", "soundcore", ["Liberty 4 Pro", /soundcore liberty 4 pro/i], ["Liberty 5 Pro", /soundcore liberty 5 pro\b(?! max)/i]),
  L("Soundcore AeroClip", "soundcore", ["AeroClip", /soundcore aeroclip\b(?! 2)/i], ["AeroClip 2", /soundcore aeroclip 2/i]),
  L("Soundcore AeroFit Pro", "soundcore", ["AeroFit Pro", /soundcore aerofit pro/i], ["AeroFit 2 Pro", /soundcore aerofit 2 pro/i]),
  L("Soundcore Sleep", "soundcore", ["Sleep A20", /soundcore sleep a20/i], ["Sleep A30", /soundcore sleep a30/i]),
];
const jour = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
// Dernier relevé du rayon : un prix relevé plus de 2 jours avant ne compte pas (fiche périmée, rupture non relevée).
let dr: string | null = null;
export const dernier = () => dr ??= live().filter((p) => p.category === RAYON).map((p) => p.history.at(-1)!.d).sort().at(-1) ?? "";
// Prix du jour d'une fiche : le sien (relevé chez son magasin, en stock, frais), jamais l'offre d'un autre magasin posée sur la fiche (lib/offers, own: false).
// Prix du jour : relevé dans les deux jours du dernier relevé, sur une fiche relevée au moins trois fois (lib/prix-fiable, RELEVES_MIN), comme tout « dès … ».
const duJour = (p: Product) => { const h = p.history.at(-1)!; return h.s && !h.a && h.d >= jour(dernier(), -2) && new Set(propres(p).map((x) => x.d)).size >= RELEVES_MIN ? h.p : null; };
export type Noeud = { nom: string; slug: string; prix: number; chez: string; depuis: string; bas: number; basD: string; fiches: number; moins: number | null; neuf: boolean; rang: number };
export type Lignee = { nom: string; fam: string; noeuds: Noeud[] };
let ls: Lignee[] | null = null;
// Chaque génération : la fiche en stock la moins chère à son prix du jour (à prix égal : magasin partenaire, puis titre le plus court), son premier prix
// connu et son plus bas connu, sur les fiches de cette génération. Une lignée ne compte qu'avec au moins deux générations en stock ; on garde les trois dernières.
// rang : nombre de générations d'écart avec la plus récente (1 = génération précédente).
export const lignees = (): Lignee[] => ls ??= (() => {
  const ps = live().filter((p) => p.category === RAYON && !EXCLU.test(p.name));
  return DEFS.map((d) => {
    const vus = new Set<string>();
    const noeuds = d.gens.map(([nom, re]) => { const nommees = ps.filter((p) => re.test(p.name) && !vus.has(p.id)), eans = new Set(nommees.map((p) => p.gtin?.replace(/^0+/, "")).filter(Boolean));
      const l = [...nommees, ...ps.filter((p) => !nommees.includes(p) && !vus.has(p.id) && eans.has(p.gtin?.replace(/^0+/, "")))]; for (const p of l) vus.add(p.id);
      const on = l.filter((p) => !ETRANGER.test(p.name)).map((p) => ({ p, x: duJour(p) })).filter((y): y is { p: Product; x: number } => y.x !== null)
        .sort((a, b) => a.x - b.x || Number(partenaire(b.p.merchant)) - Number(partenaire(a.p.merchant)) || a.p.name.length - b.p.name.length);
      if (!on.length) return null; const h = l.flatMap((p) => p.history), bas = Math.min(...h.map((x) => x.p));
      return { nom, slug: on[0].p.slug, prix: on[0].x, chez: merchant(on[0].p.merchant).name, depuis: h.map((x) => x.d).sort()[0], bas, basD: h.filter((x) => x.p === bas).map((x) => x.d).sort()[0], fiches: l.length, moins: null, neuf: false, rang: 0 } as Noeud; })
      .filter((x): x is Noeud => !!x).slice(-3);
    const neuf = noeuds.at(-1); if (neuf) { neuf.neuf = true; noeuds.forEach((x, i) => { if (x !== neuf) { x.moins = Math.round((neuf.prix - x.prix) * 100) / 100; x.rang = noeuds.length - 1 - i; } }); }
    return { nom: d.nom, fam: d.fam, noeuds };
  }).filter((l) => l.noeuds.length > 1);
})();
export const ligneesDe = (slug: string) => lignees().filter((l) => l.fam === slug);
// Générations antérieures contre la plus récente, aujourd'hui : moins chères (au moins 1 % d'écart), au même prix, ou plus chères.
export const bilanGen = (l: Lignee[]) => { const x = l.flatMap((y) => y.noeuds.filter((n) => !n.neuf).map((n) => ({ n, r: n.moins! / y.noeuds.at(-1)!.prix })));
  return { n: x.length, moins: x.filter((y) => y.r >= 0.01).length, plus: x.filter((y) => y.r <= -0.01).length, max: x.toSorted((a, b) => b.n.moins! - a.n.moins!)[0]?.n ?? null }; };
// Générations comparées (nœuds de toutes les lignées).
export const generations = (l: Lignee[]) => l.reduce((n, x) => n + x.noeuds.length, 0);
// Depuis le Cyber Monday : prix du jour contre prix relevé par nous le jour du Cyber Monday (ou le dernier relevé du week-end du Black Friday),
// même fiche, en stock aux deux dates, au moins 7 jours plus tard et relevé frais (2 jours au plus avant le dernier relevé du rayon). Un modèle compté une fois (lib/variantes, uniques).
export const CM_MIN = 8;
export type Cyber = { bf: string; cm: string; debut: string; jusqua: string; n: number; plus: number; moins: number; pareil: number; mediane: number | null };
const med = (l: number[]) => { const a = l.toSorted((x, y) => x - y), k = a.length >> 1; return a.length ? (a.length % 2 ? a[k] : (a[k - 1] + a[k]) / 2) : null; };
export function depuisCyber(ps: Product[], now = new Date()): Cyber {
  const t = now.toISOString().slice(0, 10), y = now.getUTCFullYear(), cm = cyberMonday(y) < t ? cyberMonday(y) : cyberMonday(y - 1), de = jour(cm, -3);
  const l = uniques(ps.filter(inStock).map((p) => { const h = p.history.filter((x) => !x.a), a = h.filter((x) => x.d >= de && x.d <= cm).at(-1), b = h.at(-1)!;
    return a?.s && !b.a && b.d >= jour(cm, 7) && b.d >= jour(dernier(), -2) ? { id: p.id, r: b.p / a.p - 1, d: b.d } : null; }).filter((x): x is { id: string; r: number; d: string } => !!x));
  // Premier relevé quotidien de ces fiches : après le Black Friday, son effet ne se mesure pas encore (pas de prix d'avant comparable).
  const debut = ps.flatMap((p) => p.history.find((x) => !x.a)?.d ?? []).sort()[0] ?? "";
  return { bf: blackFriday(Number(cm.slice(0, 4))), cm, debut, jusqua: l.map((x) => x.d).sort().at(-1) ?? "", n: l.length, plus: l.filter((x) => x.r >= 0.01).length, moins: l.filter((x) => x.r <= -0.01).length, pareil: l.filter((x) => Math.abs(x.r) < 0.01).length, mediane: med(l.map((x) => x.r)) };
}
// Une fille du silo est ouverte aux moteurs avec sa propre donnée : une lignée de deux générations en stock, ou au moins CM_MIN modèles comparés au Cyber Monday.
// Sinon : en ligne, mais hors index et hors plan du site. Les autres familles ne sont pas concernées.
export const filleOk = (f: Pick<Family, "slug" | "cat" | "match">) => !FILLES.includes(f.slug) || ligneesDe(f.slug).length > 0 || depuisCyber(members(f as Family)).n >= CM_MIN;
// Article « génération d'avant » : créé seulement avec au moins 4 lignées comparables, dont une au moins où l'ancienne n'est pas moins chère
// (son titre pose la question, sa réponse « pas toujours » doit rester vraie).
export const GUIDE = "ecouteurs-generation-precedente";
export const guideOk = () => { const l = lignees(), b = bilanGen(l); return l.length >= 4 && b.n - b.moins >= 1; };
