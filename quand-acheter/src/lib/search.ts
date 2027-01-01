// Recherche tolérante : synonymes, pluriels, lettres et chiffres collés, fautes de frappe.
const SYN: [RegExp, string][] = [
  [/\bplay ?station\b/g, "playstation"], [/\bps ?([345])\b/g, "playstation $1"], [/\bplay ([45])\b/g, "playstation $1"], [/\bps ?portal\b/g, "playstation portal"],
  [/\bx ?box\b/g, "xbox"], [/\bswitch ?2\b/g, "switch 2"], [/\bnsw\b/g, "nintendo switch"], [/\bi ?(?:ph|f|p)h?on(?:e|es)?\b/g, "iphone"], [/\bi pad\b/g, "ipad"], [/\bamerika(?:ans?|anse)\b|\bamericaines?\b|\bside ?by ?side\b|\bfrench ?doors?\b/g, "americain"], [/\b(?:semi )?(?:integr|encastr)(?:ables?|ees?|es?)\b/g, "encastrable"], [/\bi ?mac ?book\b|\bmac book\b/g, "macbook"], [/\bair ?pods?\b/g, "airpods"], [/\bap+le ?watch\b|\bi ?watch\b/g, "apple watch"],
  [/\bde ?longhi\b/g, "delonghi"], [/\bl or\b/g, "lor"], [/\bair ?fr(?:y|i)er?s?\b|\bfriteuses? (?:a|sans) (?:air|huile)\b/g, "airfryer"], [/\bson(?:y|i) wf\b/g, "sony wf"], [/\broborok\b/g, "roborock"], [/\bgsm\b|\btelephones?\b|\bmobiles?\b/g, "smartphone"],
  [/\btele(?:s|vision|visions|viseurs?)?\b|\btvs?\b/g, "televiseur"], [/\blaptops?\b|\bordis?\b|\bpc portables?\b|\bordinateurs? portables?\b|\bnotebooks?\b/g, "portable ordinateur"], [/\bmac\b/g, "macbook"],
  [/\bsmart ?watch(?:es)?\b/g, "montre connectee"], [/\becouteurs?\b|\bearbuds\b|\bearpods?\b/g, "ecouteur"], [/\bheadsets?\b|\bheadphones?\b/g, "casque"], [/\bhaut ?parleurs?\b|\bbaffles?\b|\bspeakers?\b/g, "enceinte"], [/\bcafetieres?\b|\bexpresso\b|\bmachines? (?:a )?cafes?\b/g, "cafe"],
  [/\bmoniteurs?\b/g, "ecran"], [/\bcameras?\b|\bappareils? photos?\b/g, "photo appareil"], [/\baspi\b/g, "aspirateur"], [/\brobots? aspirateurs?\b|\baspirateurs? robots?\b/g, "aspirateur robot"], [/\btablets?\b/g, "tablette"], [/\b(\d+) ?gb\b/g, "$1 go"], [/\b(\d) ?tb\b/g, "$1 to"], [/\b(\d+) ?(?:pouces?|inch|")/g, "$1"],
];
const STOP = new Set("le la les l un une des de du d a au aux et ou pour avec en sur prix quand acheter meilleur moment pas cher promo promotion belgique achat avis solde soldes".split(" "));
export const plain = (t: string) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/de[’']longhi/g, "delonghi").replace(/[^a-z0-9"]+/g, " ").trim();
const cut = (t: string) => t.replace(/"/g, " ").replace(/([a-z])(\d)/g, "$1 $2").replace(/(\d)([a-z])/g, "$1 $2").split(/\s+/).filter(Boolean);
const sing = (w: string) => w.length > 3 ? w.replace(/(?:s|x)$/, "") : w;
const STOPS = new Set([...STOP].map((w) => sing(w)));
export const words = (t: string) => cut(SYN.reduce((s, [a, b]) => s.replace(a, b), plain(t))).map(sing);
export const query = (q: string) => { const w = words(q), k = w.filter((x) => !STOP.has(x) && !STOPS.has(x)); return k.length ? k : w; };
// Distance d'édition bornée, transposition comprise.
export function near(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return false;
  let p = Array.from({ length: b.length + 1 }, (_, i) => i), pp: number[] = [];
  for (let i = 1; i <= a.length; i++) {
    const c = [i];
    for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); }
    pp = p; p = c;
  }
  return p[b.length] <= max;
}
const num = /^\d+$/;
// Score d'un texte découpé : 0 si un mot demandé manque.
export function score(q: string[], hay: string[], fuzzy = false): number {
  let s = 0;
  for (let i = 0; i < q.length; i++) {
    const w = q[i], last = i === q.length - 1;
    let k = hay.indexOf(w), g = k >= 0 ? 10 : 0;
    if (!g && (num.test(w) ? last : w.length > 1)) { k = hay.findIndex((h) => h.startsWith(w)); if (k >= 0) g = num.test(w) ? 2 : 6; }
    if (!g && w.length > 3 && !num.test(w)) { k = hay.findIndex((h) => h.includes(w)); if (k >= 0) g = 3; }
    if (!g && fuzzy && w.length > 3 && !num.test(w)) { const m = w.length > 6 ? 2 : 1; k = hay.findIndex((h) => h.length > 3 && !num.test(h) && (near(w, h, m) || (h.length > w.length && near(w, h.slice(0, w.length), 1)))); if (k >= 0) g = 1; }
    if (!g) return 0;
    s += g + Math.max(0, 4 - k);
  }
  return s / q.length - hay.length * 0.05;
}
// Gamme voisine : « iphone 17 » cherche l'iPhone 17, pas le 17 Pro Max ni le 17e. Chaque mot de gamme présent sans avoir été demandé fait reculer
// l'élément (il reste dans la liste). Seulement quand la recherche porte un numéro de modèle ;
// ce numéro lu loin dans le nom (« iPhone 15 Plus…, iOS 17 ») fait reculer aussi.
const GAMME = new Set(["pro", "max", "plus", "ultra", "mini", "air", "lite", "fe", "e"]);
export const voisin = (w: string[], hay: string[]) => w.some((x) => num.test(x)) ? new Set(hay.filter((h) => GAMME.has(h) && !w.includes(h))).size + (w.some((x) => num.test(x) && !hay.slice(0, 5).includes(x)) ? 2 : 0) : 0;
// Classe les éléments : correspondance exacte, puis fautes de frappe, puis un mot en moins.
export function search<T>(q: string, items: T[], hay: (x: T) => string[], boost: (x: T) => number = () => 0): { list: T[]; exact: boolean } {
  const w = query(q); if (!w.length) return { list: [], exact: true };
  const run = (ws: string[], f: boolean) => items.map((x, i) => ({ x, i, s: score(ws, hay(x), f) })).filter((r) => r.s > 0).map((r) => ({ ...r, t: r.s + boost(r.x) - 4 * voisin(w, hay(r.x)) })).sort((a, b) => b.t - a.t || a.i - b.i).map((r) => r.x);
  for (const f of [false, true]) { const list = run(w, f); if (list.length) return { list, exact: true }; }
  if (w.length > 1) for (let k = w.length - 1; k >= 0; k--) { const list = run(w.filter((_, i) => i !== k), true); if (list.length) return { list, exact: false }; }
  return { list: [], exact: false };
}
