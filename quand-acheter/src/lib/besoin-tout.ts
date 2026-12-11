// « Décrivez votre besoin » pour tous les rayons (les batteries externes ont leur propre moteur, besoin.ts).
// Sans IA : la phrase du visiteur (français ou néerlandais) est lue avec les filtres du rayon (écran, dalle, stockage…),
// ses marques, son budget, les tailles chiffrées (kg, litres, pouces, Go…) et les mots du nom des produits.
// Le module ne touche ni au disque ni aux données : il sert aussi côté navigateur.
export type Opt = { v: string; l: string };
export type Face = { id: string; nom: string; opts: Opt[] };
// s : adresse, n : nom, i : image, p : prix, m : marchand, bas : prix au plus bas, b : marque, f : filtres « id:v », d : baisse (‰, négative),
// r : rang dans le rayon, g : modèle (versions d'un même produit).
export type ItemT = { s: string; n: string; i: string; p: number; m: string; bas: boolean; b: string; f: string[]; d: number; r: number; g: number };
// Forme réduite envoyée au navigateur : champs vides omis, rang déduit de la position, début commun des images donné une seule fois.
// Les 200 versions d'un rayon passent dans la charge RSC de la page : chaque octet compte.
export type ItemC = { s: string; n: string; i?: string; p: number; m?: string; bas?: 1; b?: string; f?: string[]; d?: number; g?: number };
export function plier(items: ItemT[]): { pre: string; c: ItemC[] } {
  const imgs = items.map((x) => x.i).filter(Boolean);
  let pre = imgs[0] ?? "";
  for (const u of imgs) while (pre && !u.startsWith(pre)) pre = pre.slice(0, -1);
  return { pre, c: items.map((x) => ({ s: x.s, n: x.n, p: x.p, ...(x.i ? { i: x.i.slice(pre.length) } : {}), ...(x.m ? { m: x.m } : {}), ...(x.bas ? { bas: 1 as const } : {}),
    ...(x.b ? { b: x.b } : {}), ...(x.f.length ? { f: x.f } : {}), ...(x.d ? { d: x.d } : {}), ...(x.g ? { g: x.g } : {}) })) };
}
export const deplier = (pre: string, c: ItemC[]): ItemT[] => c.map((x, r) => ({ s: x.s, n: x.n, i: x.i === undefined ? "" : pre + x.i, p: x.p, m: x.m ?? "", bas: !!x.bas, b: x.b ?? "", f: x.f ?? [], d: x.d ?? 0, r, g: x.g ?? 0 }));
type Unite = { u: string; v: number; max: boolean; texte: string };
export type EnvieT = { eco: boolean; promo: boolean; haut: boolean; max: number; marques: string[]; opts: string[]; unites: Unite[]; mots: string[] };
export type ChoixT = { titre: string; it: ItemT; pourquoi: string };

const sans = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’']/g, " ");
const mots = (t: string) => sans(t).split(/[^a-z0-9+]+/).filter(Boolean);
// Mots qui ne disent rien du produit voulu (jamais montrés au visiteur).
const VIDES = new Set([
  ["je", "tu", "il", "on", "nous", "vous", "un", "une", "des", "du", "de", "la", "le", "les", "l", "d", "et", "ou", "a", "au", "aux", "en", "pour", "par", "avec", "sans", "sur", "sous", "dans", "qui", "que", "quoi",
    "mon", "ma", "mes", "son", "sa", "ses", "ce", "cet", "cette", "plus", "moins", "tres", "trop", "bien", "bon", "bonne", "mieux", "veux", "voudrais", "cherche", "besoin", "faut", "faudrait", "aimerais",
    "souhaite", "peu", "pas", "ne", "est", "sont", "etre", "avoir", "quelque", "chose", "truc", "modele", "produit", "max", "maximum", "budget", "euros", "euro", "eur", "prix", "cher", "chere", "chers",
    "jusqu", "environ", "autour", "minimum", "mini", "autres", "autre", "generation"],
  ["ik", "wil", "zoek", "een", "het", "of", "voor", "met", "zonder", "op", "in", "van", "die", "dat", "mijn", "zijn", "heel", "erg", "goed", "beter", "niet", "maar", "iets", "graag", "nodig", "prijs",
    "maximaal", "tot", "onder", "ongeveer"],
].flat());

const UNITES: [RegExp, string, number][] = [
  [/^kg$|^kilos?$/, "kg", 1], [/^l$|^litres?$|^liters?$/, "l", 1], [/^w$|^watts?$/, "w", 1], [/^go$|^gb$/, "go", 1], [/^to$|^tb$/, "go", 1024],
  [/^pouces?$|^inch$/, "po", 1], [/^mah$/, "mah", 1], [/^cm$/, "cm", 1], [/^mm$/, "mm", 1], [/^pieces$|^pcs$|^stukjes$|^onderdelen$/, "pc", 1],
];
const NOM_UNITE: Record<string, string> = { kg: "kg", l: "litres", w: "W", go: "Go", po: "pouces", mah: "mAh", cm: "cm", mm: "mm", pc: "pièces" };
const RE_UNITE = /((?:moins de|max(?:imum)?|pas plus de|jusqu a|au plus|sous|minder dan|maximaal|hoogstens|niet meer dan|onder|tot)\s*)?(\d+(?:[.,]\d+)?)\s?(kg|kilos?|litres?|liters?|l|watts?|w|go|gb|to|tb|pouces?|inch|mah|cm|mm|pieces|pcs|stukjes|onderdelen)(?![a-z])/g;
const unite = (u: string) => UNITES.find(([r]) => r.test(u));
// « 65" » et « 65″ » se lisent comme des pouces.
const pouces = (t: string) => t.replace(/(\d)\s?(″|")/g, "$1 inch");

// Les tailles chiffrées d'un nom de produit (« 9 kg », « 65" », « 1 To »…).
function tailles(nom: string): Record<string, number[]> {
  const r: Record<string, number[]> = {};
  for (const m of pouces(sans(nom)).matchAll(RE_UNITE)) { const x = unite(m[3]); if (x) (r[x[1]] ??= []).push(Number(m[2].replace(",", ".")) * x[2]); }
  return r;
}

// Ce qui distingue une option de ses voisines : ses mots qu'aucune autre option du même filtre ne porte.
const cles = (f: Face) => f.opts.map((o) => { const a = mots(o.l).filter((w) => !VIDES.has(w)); return { o, a, propres: a.filter((w) => !f.opts.some((x) => x !== o && mots(x.l).includes(w))) }; });

export function lireEnvieT(t: string, faces: Face[], marques: string[]): EnvieT {
  let x = " " + pouces(sans(t)) + " ";
  const a = (r: RegExp) => r.test(x);
  const e: EnvieT = { eco: a(/pas chere?|bon marche|petit prix|economique|le moins cher|moins chere?s? possible|pas trop chere?|abordable|goedko|niet (?:te )?duur|budgetvriendelijk/),
    promo: a(/promo|affaire|\breducs?\b|reductions?\b(?! d[eu] bruit)|solde|baisse|remise|bon plan|korting|aanbieding|koopje|actie\b|\bdeal\b/),
    haut: a(/haut de gamme|premium|le meilleur(?! prix| rapport)|la meilleure(?! affaire| offre)|le top|qualite|topklasse|beste\b(?! deal| prijs| koop)|kwaliteit/),
    max: 0, marques: [], opts: [], unites: [], mots: [] };
  // Les tailles (« moins de 60 cm » n'est pas un budget), puis le budget, retiré de la phrase.
  const tl: (Unite & { n: string })[] = [];
  const sansTailles = x.replace(RE_UNITE, (s, borne, n, u) => {
    const k = unite(u); if (!k) return s;
    const lib = `${String(n).replace(".", ",")} ${k[1] === "go" && k[2] > 1 ? "To" : NOM_UNITE[k[1]]}`;
    tl.push({ n: String(n), u: k[1], v: Number(String(n).replace(",", ".")) * k[2], max: !!borne, texte: borne ? `au plus ${lib}` : k[1] === "po" ? lib : `au moins ${lib}` });
    return " ";
  });
  const BUDGET = /(?:moins de|max(?:imum)?|budget(?: de| van)?|pas plus de|jusqu a|sous|minder dan|niet meer dan|onder|tot|maximaal|<)\s*(\d{2,5})(?:\s*(?:€|eur\b|euros?\b))?|(\d{2,5})\s*(?:€|eur\b|euros?\b)/;
  const bm = sansTailles.match(BUDGET); if (bm) { e.max = Number(bm[1] ?? bm[2]); x = x.replace(bm[0].trim(), " "); }
  // Les filtres se lisent sur la phrase entière (« 128 Go et moins » est un filtre, pas une taille) ; « récent » trouve « récente ».
  const ws = new Set(mots(x)), a5 = (w: string) => ws.has(w) || w.length >= 5 && [...ws].some((v) => v.length >= 5 && v.slice(0, 5) === w.slice(0, 5));
  e.marques = marques.filter((m) => { const k = mots(m); return k.length > 0 && k.every((w) => ws.has(w)); });
  const pris = new Set(e.marques.flatMap(mots));
  for (const f of faces) for (const { o, a: tous, propres } of cles(f)) {
    if (propres.some(a5) || tous.length > 0 && tous.every(a5) && tous.some((w) => !/^\d+$/.test(w))) {
      e.opts.push(`${f.id}:${o.v}`); tous.forEach((w) => pris.add(w)); ws.forEach((v) => tous.some((w) => v.length >= 5 && w.slice(0, 5) === v.slice(0, 5)) && pris.add(v));
    }
  }
  // Une option entière en englobe une autre (« Mini-LED » et « LED ») : on garde la plus précise.
  const lib = (k: string) => { const [id, v] = k.split(":"); return mots(faces.find((f) => f.id === id)?.opts.find((o) => o.v === v)?.l ?? ""); };
  e.opts = e.opts.filter((k) => { const mien = lib(k); return !e.opts.some((j) => j !== k && j.split(":")[0] === k.split(":")[0] && lib(j).length > mien.length && mien.every((w) => lib(j).includes(w))); });
  // Une taille d’écran exacte (« 55 pouces ») reste exigée même si elle tombe dans une tranche du rayon (« 48 à 55″ »).
  e.unites = tl.filter((u) => !pris.has(u.n) || ["po", "cm", "mm"].includes(u.u) && !u.max).map(({ n: _, ...u }) => u);
  for (const u of tl) mots(u.n).forEach((w) => pris.add(w));
  const reste = new Set(mots(x.replace(RE_UNITE, " ")));
  e.mots = [...reste].filter((w) => w.length >= 3 && !VIDES.has(w) && !pris.has(w) && !/^\d{1,2}$/.test(w) && !UNITES.some(([r]) => r.test(w)));
  return e;
}

// Un mot du visiteur trouvé dans un nom : mot entier, ou même début sur 5 lettres (pluriels, féminins).
const trouve = (w: string, nom: string[]) => nom.some((n) => n === w || w.length >= 5 && n.length >= 5 && n.slice(0, 5) === w.slice(0, 5));

export function choisirT(items: ItemT[], e: EnvieT, faces: Face[]): { choix: ChoixT[]; assoupli: string[]; lus: string[]; cands: ItemT[] } {
  const noms = new Map(items.map((i) => [i, mots(i.n)])), tl = new Map(items.map((i) => [i, tailles(i.n)]));
  // Les mots du visiteur qui disent quelque chose de ce rayon (présents dans au moins un nom).
  const lus = e.mots.filter((w) => items.some((i) => trouve(w, noms.get(i)!)));
  const groupes = [...new Set(e.opts.map((k) => k.split(":")[0]))];
  type Regle = [string, (i: ItemT) => boolean];
  const proche = (u: Unite, v: number) => u.max ? v <= u.v * 1.02 : u.u === "po" || u.u === "cm" || u.u === "mm" ? Math.abs(v - u.v) <= Math.max(1, u.v * 0.06) : v >= u.v * 0.98;
  // Les exigences fermes, de la moins à la plus importante : on assouplit dans cet ordre si rien ne passe.
  const regles: Regle[] = [
    ...e.unites.map((u): Regle => [u.texte, (i) => (tl.get(i)![u.u] ?? []).some((v) => proche(u, v))]),
    ...groupes.map((g): Regle => [faces.find((f) => f.id === g)!.nom.toLowerCase(), (i) => e.opts.some((k) => k.startsWith(g + ":") && i.f.includes(k))]),
    ...(e.marques.length ? [["la marque", (i: ItemT) => e.marques.includes(i.b)] as Regle] : []),
    ...(e.max ? [["le budget", (i: ItemT) => i.p <= e.max] as Regle] : []),
  ];
  let actives = regles, l: ItemT[] = []; const assoupli: string[] = [];
  for (;;) { l = items.filter((i) => actives.every(([, t]) => t(i))); if (l.length || !actives.length) break; assoupli.push(actives[0][0]); actives = actives.slice(1); }
  if (!l.length) return { choix: [], assoupli, lus, cands: [] };
  // Des mots du visiteur se retrouvent dans des noms : on ne propose que des produits qui en portent au moins la moitié.
  const part = (i: ItemT) => lus.length ? lus.filter((w) => trouve(w, noms.get(i)!)).length / lus.length : 1;
  if (lus.length && l.some((i) => part(i) >= 0.5)) l = l.filter((i) => part(i) >= 0.5);
  const cher = Math.max(...l.map((i) => i.p)), n = items.length;
  const note = (i: ItemT) => (lus.length ? part(i) : 0) + 0.2 * (1 - i.r / n) + (i.bas ? 0.08 : 0) + Math.min(0.12, -i.d / 2500) * (e.promo ? 4 : 1)
    + (e.haut ? 0.35 : 0.05) * (i.p / cher) - (e.eco ? 0.6 : 0.12) * (i.p / cher);
  const N = new Map(l.map((i) => [i, note(i)])), V = (i: ItemT) => N.get(i)!;
  const top = l.toSorted((a, b) => V(b) - V(a) || a.p - b.p), pris = new Set<number>(), choix: ChoixT[] = [];
  // Deux versions d'un même modèle (couleur, taille) ne prennent qu'une place.
  // Deux fiches au même nom (vendeurs ou coloris non distingués) aussi : le visiteur verrait deux fois la même carte.
  const nomsPris = new Set<string>(), cle = (i: ItemT) => i.n.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().slice(0, 60);
  const prend = (titre: string, it?: ItemT, pourquoi = "") => { if (it && !pris.has(it.g) && !nomsPris.has(cle(it))) { pris.add(it.g); nomsPris.add(cle(it)); choix.push({ titre, it, pourquoi }); } };
  // Pourquoi ce modèle : seulement des faits tirés de nos relevés et de la demande du visiteur.
  const e2 = (x: number) => x.toLocaleString("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: x % 1 ? 2 : 0 });
  const demande = [...(e.max ? [`moins de ${e2(e.max)}`] : []), ...(e.marques.length ? ["la marque voulue"] : []), ...(groupes.length || e.unites.length ? ["vos critères"] : [])];
  const raison1 = (i: ItemT) => [demande.length && !assoupli.length ? `Respecte ${demande.join(", ")}` : "", i.bas ? "à son prix le plus bas relevé" : i.d <= -50 ? `${Math.round(-i.d / 10)} % sous son prix le plus haut` : ""].filter(Boolean).join(", ");
  prend("Le meilleur choix", top[0], raison1(top[0]) || "Le mieux placé pour votre recherche");
  const base = V(top[0]), seuil = base - Math.max(0.15, Math.abs(base) * 0.2);
  // Moins cher que le premier choix, sinon rien : l'étiquette doit rester vraie. Pas proposé à qui veut le haut de gamme.
  if (!e.haut) { const m = l.filter((i) => V(i) >= seuil && i.p < top[0].p * 0.9 && !pris.has(i.g)).toSorted((a, b) => a.p - b.p)[0]; if (m) prend("Moins cher, presque aussi bien", m, `${e2(top[0].p - m.p)} de moins que le meilleur choix${m.bas ? ", à son prix le plus bas relevé" : ""}`); }
  // La plus forte baisse par rapport au prix le plus haut déjà vu, si elle vaut la peine (5 % ou plus).
  const a = l.filter((i) => i.d <= -50 && !pris.has(i.g)).toSorted((x, y) => x.d - y.d || V(y) - V(x))[0];
  if (a) prend("La meilleure affaire", a, `La plus forte baisse : ${Math.round(-a.d / 10)} % sous son prix le plus haut relevé (${e2(Math.round(a.p / (1 + a.d / 1000)))})`);
  for (const i of top) if (choix.length < 3) prend("Autre bon choix", i, raison1(i) || "Bien placé pour votre recherche");
  return { choix, assoupli, lus, cands: top.slice(0, 30) };
}

// Ce qu'on a compris, à montrer au visiteur.
export function comprisT(e: EnvieT, faces: Face[], lus: string[]): string[] {
  const lib = (k: string) => { const [id, v] = k.split(":"); return faces.find((f) => f.id === id)?.opts.find((o) => o.v === v)?.l ?? ""; };
  return [e.eco && "petit prix", e.promo && "bonne affaire", e.haut && "haut de gamme", ...e.marques, ...e.opts.map(lib), ...e.unites.map((u) => u.texte), ...lus.map((w) => `« ${w} »`),
    e.max && `${e.max} € maximum`].filter((x): x is string => !!x);
}
