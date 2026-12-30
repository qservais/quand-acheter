// Silo consoles (docs/seo/2026-12-17-silo-consoles.md) : mère /meilleur-moment-pour-acheter/consoles/ (« quand acheter une console »),
// filles /quand-acheter/{ps5,switch-2,nintendo-switch,xbox-series}/ (chacune sa console). Tout est calculé à chaque publication, aucune date écrite ici.
// Une fiche du rayon est une console seule, un pack (jeu, abonnement ou contenu nommé dans le titre), un pack au contenu non précisé
// (« Pack Nintendo », « Pack Sony … » : écarté des comparaisons) ou un autre article (lecteur Portal, manette, casque, PC rangé là par erreur).
import { byCategory, inStock, merchant, type Product } from "./data";
import { best, offers } from "./offers";
import { families, members, type Family } from "./families";
import { blackFriday, cyberMonday } from "./events";
import { uniques } from "./variantes";
import { offreFiable } from "./prix-fiable";
export type Genre = "console" | "pack" | "flou" | "autre";
const AUTRE = /\b(portal|lecteur à distance|remote player|manettes?|controller|casques?|headset|stick|lunettes)\b|predator atlas|\blegion (5|pro|t\d)\b|pc de bureau/i;
const PACK = /\s\+\s|\binclut\b|\bcode in (a|the) box\b|\bpack\b\s*:?\s*(?!(sony|nintendo|microsoft|playstation|xbox)\b)[\p{L}\d]/iu;
export const genre = (n: string): Genre => AUTRE.test(n) ? "autre" : PACK.test(n) ? "pack" : /\bpack\b/i.test(n) ? "flou" : "console";
// Versions d'une même console, dans l'ordre où on les teste (la première qui reconnaît le nom l'emporte).
const VERSIONS: Record<string, [string, RegExp][]> = {
  ps5: [["PS5 Pro", /\bpro\b/i], ["PS5 numérique", /digital|num[ée]rique/i], ["PS5 avec lecteur", /./]],
  "switch-2": [["Switch 2", /./]],
  "nintendo-switch": [["Switch Lite", /\blite\b/i], ["Switch OLED", /\boled\b/i], ["Switch", /./]],
  "xbox-series": [["Xbox Series X", /series x\b/i], ["Xbox Series S", /series s\b/i], ["Autre Xbox", /./]],
};
export const SILO = Object.keys(VERSIONS);
const version = (f: Family, n: string) => (VERSIONS[f.slug] ?? [[f.name, /./]]).find(([, re]) => re.test(n))![0];
const own = (p: Product) => p.history.filter((h) => !h.a);
const jours = (p: Product) => new Set(own(p).map((h) => h.d)).size;
// Une fiche, son genre, sa version et son meilleur prix en stock tous magasins confondus (lib/offers, best).
// fiable : la fiche est relevée depuis au moins 14 jours, ou au moins deux magasins l'ont en stock ; sinon c'est une offre isolée (souvent un vendeur tiers),
// montrée mais jamais comparée. sure : l'offre affichée peut porter un « dès … » (lib/prix-fiable : vue dans les deux jours du dernier relevé, trois relevés au moins).
// dernier : son dernier prix relevé par nous, même en rupture.
export type Ligne = { p: Product; genre: Genre; version: string; prix: number | null; chez: string; fiable: boolean; sure: boolean; dernier: { prix: number; d: string } | null };
export const lignes = (f: Family): Ligne[] => members(f).map((p) => { const o = best(p), h = own(p).at(-1);
  return { p, genre: genre(p.name), version: version(f, p.name), prix: o.stock ? o.price : null, chez: o.stock ? o.name : "", fiable: jours(p) >= 14 || offers(p).filter((x) => x.stock).length > 1, sure: offreFiable(p, o), dernier: h ? { prix: h.p, d: h.d } : null }; });
// Prix d'accroche honnête : une offre en stock plus de 1,5 fois au-dessus du prix le plus bas de sa version (en stock, ou dernier prix relevé d'une fiche en rupture)
// n'est pas retenue. Une PS5 Pro à 2 079 € chez un vendeur tiers ne passe pas quand Coolblue l'affichait à 875 €, même en rupture.
// Une offre isolée (pas vue dans les deux jours du dernier relevé, ou moins de trois relevés : lib/prix-fiable) n'est pas retenue non plus.
const sains = (l: Ligne[]) => { const k = l.filter((x) => x.genre !== "autre"), lo = Math.min(...k.flatMap((x) => [x.prix, x.dernier?.prix].filter((v): v is number => v != null)));
  return l.filter((x) => x.prix !== null && x.sure && x.prix <= lo * 1.5); };
// Dernier prix connu d'une version en rupture partout : la fiche au prix le plus bas parmi les derniers relevés.
const rupture = (l: Ligne[]) => { const x = l.filter((y) => y.genre === "console" && y.dernier).toSorted((a, b) => a.dernier!.prix - b.dernier!.prix)[0]; return x ? { prix: x.dernier!.prix, d: x.dernier!.d, chez: merchant(x.p.merchant).name } : null; };
const des = (l: Ligne[]) => l.toSorted((a, b) => a.prix! - b.prix!)[0] ?? null;
// Par version : console seule contre pack, prix du jour en stock, modèles comptés une fois (lib/variantes, uniques).
// seuleH, packH : rien de retenu, mais une offre écartée (prix trop haut ou annonce isolée) est bien en stock : la page le dit, elle n'écrit pas « en rupture ».
export type Version = { nom: string; seules: number; packs: number; flous: number; seule: Ligne | null; pack: Ligne | null; seuleH: Ligne | null; packH: Ligne | null; ecart: number | null; ecartes: number; rupture: { prix: number; d: string; chez: string } | null };
export function versions(f: Family): Version[] {
  const l = lignes(f).filter((x) => x.genre !== "autre"), noms = [...new Set((VERSIONS[f.slug] ?? [[f.name]]).map(([n]) => n))];
  return noms.map((nom) => { const v = l.filter((x) => x.version === nom), ok = sains(v), u = (g: Genre) => uniques(v.filter((x) => x.genre === g).map((x) => ({ ...x, id: x.p.id }))).length;
    const seule = des(ok.filter((x) => x.genre === "console")), pack = des(ok.filter((x) => x.genre === "pack")), haut = (g: Genre) => des(v.filter((x) => x.genre === g && x.prix !== null)), seuleH = seule ? null : haut("console"), packH = pack ? null : haut("pack");
    return { nom, seules: u("console"), packs: u("pack"), flous: u("flou"), seule, pack, seuleH, packH, ecart: seule?.fiable && pack?.fiable ? pack.prix! - seule.prix! : null, ecartes: v.filter((x) => x.prix !== null).length - ok.length, rupture: seule || seuleH ? null : rupture(v) };
  }).filter((v) => v.seules + v.packs + v.flous > 0);
}
// Écart entre deux versions de console seule (PS5 Pro et PS5 numérique, Series X et S…), éditions standard seulement (pas d'édition Mario, Zelda, Pokémon…),
// offres saines et fiables en stock au dernier relevé. D'abord chez un même magasin (meme: true), sinon la moins chère de chaque côté. Rien si un côté manque.
const SPECIALE = /[ée]dition|pok[ée]mon|zelda|mario|animal crossing|hyrule|fortnite/i;
export type Ecart = { a: string; b: string; meme: boolean; pa: number; pb: number; ca: string; cb: string };
export function ecartVersions(f: Family, a: string, b: string): Ecart | null {
  const l = lignes(f).filter((x) => x.genre !== "autre"), cote = (n: string) => { const v = l.filter((x) => x.version === n); return sains(v).filter((x) => x.genre === "console" && x.fiable && !SPECIALE.test(x.p.name)); };
  const da = cote(a), db = cote(b); if (!da.length || !db.length) return null;
  const paires = da.flatMap((x) => db.filter((y) => y.chez === x.chez).map((y) => ({ x, y }))).sort((p, q) => p.x.prix! + p.y.prix! - q.x.prix! - q.y.prix!);
  const [x, y] = paires[0] ? [paires[0].x, paires[0].y] : [des(da)!, des(db)!];
  return { a, b, meme: !!paires[0], pa: x.prix!, pb: y.prix!, ca: x.chez, cb: y.chez };
}
// Paires comparées sur chaque fille (version chère d'abord).
export const PAIRES: Record<string, [string, string][]> = { ps5: [["PS5 Pro", "PS5 numérique"]],"nintendo-switch": [["Switch OLED", "Switch Lite"]], "xbox-series": [["Xbox Series X", "Xbox Series S"]] };
// Black Friday mesuré sur les consoles : prix relevé par nous (pas d'archive), en stock, pendant la semaine du Black Friday (du lundi au Cyber Monday),
// contre le dernier prix relevé en stock, au moins 7 jours après le Cyber Monday. Dernière édition terminée seulement.
export type Apres = { p: Product; chez: string; pendant: number; auj: number; d: string; ecart: number };
// Pas de pourcentage en dessous de 20 modèles (même seuil que lib/black-friday) : des nombres seulement.
export const BF_MIN = 20;
const iso = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
export function apresBF(ps: Product[], now = new Date()) {
  const t = iso(now.toISOString().slice(0, 10), 0), y = now.getUTCFullYear(), an = [y, y - 1].find((x) => cyberMonday(x) < t)!, cm = cyberMonday(an), lundi = iso(blackFriday(an), -4);
  const l: Apres[] = [], dates = new Set<string>();
  for (const p of ps) { if (genre(p.name) === "autre") continue; const h = own(p).filter((x) => x.s), pendant = h.filter((x) => x.d >= lundi && x.d <= cm), fin = h.at(-1);
    if (!pendant.length || !fin || fin.d < iso(cm, 7)) continue; for (const x of pendant) dates.add(x.d);
    const b = Math.min(...pendant.map((x) => x.p)); l.push({ p, chez: merchant(p.merchant).name, pendant: b, auj: fin.p, d: fin.d, ecart: fin.p / b - 1 }); }
  const u = uniques(l.map((x) => ({ ...x, id: x.p.id }))).sort((a, b) => b.ecart - a.ecart);
  // Ce qui a vraiment été relevé : les jours (souvent pas le Black Friday lui-même, nos relevés quotidiens ayant commencé après) et les magasins.
  return { an, lundi, cm, bf: blackFriday(an), jours: [...dates].sort(), magasins: [...new Set(u.map((x) => x.chez))].sort(), l: u, plus: u.filter((x) => x.ecart >= 0.01).length, moins: u.filter((x) => x.ecart <= -0.01).length, pareil: u.filter((x) => Math.abs(x.ecart) < 0.01).length, ok: u.length >= BF_MIN };
}
// Courbe d'une fille : la console seule (sinon le pack) en stock relevée depuis le plus de jours, pour montrer la semaine du Black Friday.
export const reference = (f: Family) => { const l = lignes(f).filter((x) => x.prix !== null && (x.genre === "console" || x.genre === "pack"));
  return l.toSorted((a, b) => Number(a.genre !== "console") - Number(b.genre !== "console") || jours(b.p) - jours(a.p))[0]?.p ?? null; };
// Une fille est ouverte aux moteurs avec au moins 3 consoles ou packs différents en stock et une fiche relevée depuis 14 jours ;
// sinon noindex et hors du plan du site. Les familles des autres rayons ne sont pas concernées.
export const FILLE_MIN = 3;
export const filleOk = (f: Family) => { if (f.cat !== "consoles") return true; const l = lignes(f).filter((x) => x.genre !== "autre");
  return uniques(l.filter((x) => x.prix !== null).map((x) => ({ ...x, id: x.p.id }))).length >= FILLE_MIN && l.some((x) => jours(x.p) >= 14); };
// Mère : une ligne par console (filles du silo), puis les consoles PC portables du rayon (sans page à elles).
export const PC = /steam deck|rog (xbox )?ally|legion go|\bclaw\b/i;
export function plateformes() {
  const fs = families.filter((f) => f.cat === "consoles" && SILO.includes(f.slug)).map((f) => { const v = versions(f), l = lignes(f).filter((x) => x.genre !== "autre"), ok = sains(l);
    return { f, nom: f.name, href: `/quand-acheter/${f.slug}/`, ok: filleOk(f), seules: v.reduce((s, x) => s + x.seules, 0), packs: v.reduce((s, x) => s + x.packs, 0), seule: des(ok.filter((x) => x.genre === "console")), pack: des(ok.filter((x) => x.genre === "pack")) }; });
  const pc = byCategory("consoles").filter((p) => PC.test(p.name) && genre(p.name) !== "autre" && inStock(p)), o = pc.map((p) => ({ p, o: best(p) })).filter((x) => x.o.stock && offreFiable(x.p, x.o)).sort((a, b) => a.o.price - b.o.price)[0];
  return { fs, pc: { n: uniques(pc).length, des: o ? { prix: o.o.price, chez: o.o.name, p: o.p } : null } };
}
// Toutes les fiches du rayon rangées : le nombre de fiches n'est pas le nombre de consoles (un modèle par couleur, par pack, par magasin).
export function inventaire() { const ps = byCategory("consoles"), n = (g: Genre) => uniques(ps.filter((p) => genre(p.name) === g)).length;
  return { fiches: ps.length, consoles: n("console"), packs: n("pack"), flous: n("flou"), autres: n("autre") }; }
