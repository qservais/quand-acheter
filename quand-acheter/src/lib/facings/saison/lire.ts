// Rayons saisonniers : ce qu'on lit dans le nom (énergie, puissance, pression, dimensions…) et la place du prix du jour parmi les prix connus.
// Aucun import de valeur : ce fichier se teste seul avec node.
type Pt = { d: string; p: number; s: number; a?: 1 };
type Prod = { name: string; history: Pt[]; lastSeen: string };
const num = (x: string) => parseFloat(x.replace(",", "."));

// Énergie d'un appareil de jardin ou de chauffage. L'ordre compte : un robot a une batterie, un poêle au gaz affiche des watts.
export type Energie = "robot" | "batterie" | "secteur" | "thermique" | "gaz" | "petrole" | "charbon" | "bois" | "pellets";
export function energie(cat: string, n: string): Energie | null {
  if (cat === "tondeuses-gazon" && /robot|sileno|optimow|robomow|automower|indego|\bgoat\b|landroid/i.test(n)) return /abri|garage|c[aâ]ble|lame/i.test(n) ? null : "robot";
  if (cat === "barbecues") {
    if (/pellet|granul/i.test(n)) return "pellets";
    if (/\bgaz\b|\bgas\b|spirit|genesis|summit|traveler|\bQ ?\d{3,4}/i.test(n)) return "gaz";
    if (/charbon|houtskool|kamado|master.?touch|kettle|smokey|fumoir|go.?anywhere/i.test(n)) return "charbon";
    if (/brasero|braséro|\bau bois\b|fire ?place|chemin[ée]e|vuurschaal/i.test(n)) return "bois";
    if (/électrique|elektrisch|easygrill|severin|fritel|tefal|woodfire|ninja|\d{3,4}\s?W\b/i.test(n)) return "secteur";
    return null;
  }
  if (cat === "poeles") return /pellet|granul/i.test(n) ? "pellets" : /\bbois\b|\bhout\b/i.test(n) ? "bois" : /p[ée]trole|petroleum/i.test(n) ? "petrole" : /\bgaz\b|\bgas\b/i.test(n) ? "gaz" : /électrique|elektrisch|\d{3,4}\s?W\b/i.test(n) ? "secteur" : null;
  // Chauffages : au gaz quand le nom le dit ; les autres sont électriques (les noms courts de Vanden Borre ne le disent pas).
  if (cat === "chauffages") return /\bgaz\b|\bgas\b|p[ée]trole/i.test(n) ? "gaz" : "secteur";
  if (/thermique|benzine|essence|\d\s?cc\b/i.test(n)) return "thermique";
  if (/batterie|\baccu\b|sans fil|\d\s?V\b/i.test(n)) return "batterie";
  if (/électrique|éléctrique|elektrisch|\d{3,4}\s?W\b|convecteur|radiateur|soufflant|céramique|bain d.huile/i.test(n)) return "secteur";
  return null;
}
export const ENERGIE: Record<Energie, string> = { robot: "Robot", batterie: "Batterie", secteur: "Électrique", thermique: "Thermique", gaz: "Gaz", petrole: "Pétrole", charbon: "Charbon", bois: "Bois", pellets: "Pellets" };

// Tension de la batterie, telle que le nom l'écrit : « 36 V », « 2 × 18 V ».
export function volts(n: string): string | null {
  const m = n.match(/(?:(\d)\s?x\s?)?(\d{2})\s?V\b/i); if (!m || Number(m[2]) < 10) return null;
  return m[1] ? `${m[1]} × ${m[2]} V` : `${m[2]} V`;
}
// Batterie fournie (« 5 Ah », « avec batteries ») ou machine nue (Makita …Z, Ryobi …-0, « sans batterie »). Sinon on ne sait pas.
export function batterie(n: string): "avec" | "sans" | null {
  if (/sans batterie|machine nue|zonder accu/i.test(n)) return "sans";
  if (/\d\s?Ah\b|avec batteries?\b|met accu/i.test(n)) return "avec";
  if (/\b[A-Z]{1,4}\d{2,4}[A-Z]*Z(?:X\d|\d{3}|K)?\b|-0\b/.test(n)) return "sans";
  return null;
}
// Puissance en watts ; un chauffage au gaz s'annonce en kW. « 750-1250-2000 W » : on garde la plus forte.
export function watts(n: string): number | null {
  const kw = n.match(/(\d+(?:[.,]\d+)?)\s?kW\b/i); if (kw) return Math.round(num(kw[1]) * 1000);
  const w = [...n.matchAll(/(\d{3,5})\s?W\b|(\d{3,5})(?=(?:-\d{3,5})+\s?W\b)/gi)].map((m) => Number(m[1] ?? m[2])).filter((x) => x >= 200 && x <= 20000);
  if (w.length) return Math.max(...w);
  // « Alutherm 2000 Wi-Fi », « RAD 2000 », « EK Delta 3000 » : le chiffre rond du modèle est sa puissance.
  const r = n.match(/\b(?:alutherm(?: baseboard)?|rad|delta)\s(\d{3,4})\b/i); return r ? Number(r[1]) : null;
}
export const kw = (w: number) => w >= 3000 && w % 100 !== 0 || w >= 5000 ? `${(w / 1000).toLocaleString("fr-BE")} kW` : `${w} W`;
// Pression d'un nettoyeur haute pression.
export function bars(n: string): number | null { const m = n.match(/(\d{2,3})\s?bars?\b/i); return m && Number(m[1]) >= 20 ? Number(m[1]) : null; }
// Dimensions d'une piscine : diamètre ou longueur x largeur, en mètres.
export type Dim = { rond: boolean; l: number; w: number };
export function dims(n: string): Dim | null {
  const m = n.match(/(Ø\s?)?(\d+(?:,\d+)?)\s?(?:x\s?(\d+(?:,\d+)?)\s?)?(?:x\s?(\d+(?:,\d+)?)\s?)?(m|cm)\b/i); if (!m) return null;
  const f = m[5].toLowerCase() === "cm" ? 0.01 : 1, a = num(m[2]) * f, b = m[3] ? num(m[3]) * f : 0, c = m[4] ? num(m[4]) * f : 0;
  // Ø 4,27 x 1,07 m : diamètre x hauteur. 4,5 x 2,2 x 0,84 m : longueur x largeur x hauteur.
  if (m[1] || (!c && b < 1.6 && b < a / 2)) return a >= 0.5 ? { rond: true, l: a, w: a } : null;
  const l = Math.max(a, b), w = Math.min(a, b); return l >= 0.5 ? { rond: false, l, w } : null;
}
const m2 = (x: number) => x.toLocaleString("fr-BE", { maximumFractionDigits: 2 });
export const dim = (d: Dim) => d.rond ? `Ø ${m2(d.l)} m` : `${m2(d.l)} × ${m2(d.w)} m`;

// Type d'appareil, rayon par rayon. Le premier motif qui correspond l'emporte.
const TYPES: Record<string, [string, string, RegExp][]> = {
  chauffages: [["terrasse", "Terrasse", /terrasse|terras|outdoor|parasol|suspendu|sur colonne|pour table|patio/i], ["inertie", "Radiateur à inertie", /inertie/i], ["huile", "Bain d’huile", /bain d.huile|oliegevuld|radia s|dragon|\boil\b(?! free)|proline of\d/i], ["convecteur", "Convecteur", /convecteur|convector/i], ["soufflant", "Soufflant", /soufflant|fanheat|céramique|ceramic|hot ?\+ ?cool|threesixty|slimstyle|ventilat|rowenta|capsule|hfx|verticale|duux zone/i], ["convecteur", "Convecteur", /alutherm|baseboard|oil free|\brad \d|duux edge|proline co\d/i], ["gaz", "Poêle au gaz", /\bgaz\b|\bgas\b/i]],
  poeles: [["pellets", "Pellets", /pellet|granul/i], ["bois", "Bois", /\bbois\b|\bhout\b/i], ["petrole", "Pétrole", /p[ée]trole/i]],
  "outils-jardin": [["taille-haie", "Taille-haie", /taille.?haies?|hedge|heggenschaar/i], ["tronconneuse", "Tronçonneuse", /tronçonneuse|tronconneuse|élagueur|elagueur|chain|nanoblade|kettingzaag/i], ["coupe-bordure", "Coupe-bordure", /coupe.?bordure|débroussailleuse|debroussailleuse|grass ?cut|multi.?fonctions|trimmer|grastrimmer/i], ["souffleur", "Souffleur", /souffleur|soufleur|aspirateur|blower|bladblazer/i]],
  piscines: [["spa", "Spa", /\bspa\b|purespa/i], ["tubulaire", "Tubulaire", /tubulaire|frame|select pool/i], ["gonflable", "Gonflable", /gonflable|easy set|fast set|aire de jeu|opblaas/i], ["rigide", "Bois ou acier", /liner|bois|osmose|saphir|acier|\bhout\b/i]],
  grills: [["raclette", "Raclette", /raclette|pierrade|\bpierre\b|racpier|gourmet|\b\d{1,2} ?p\b/i], ["plancha", "Plancha", /plancha|teppanyaki/i], ["gril", "Gril", /optigrill|contact.?grill|grill|\bgril\b|bistro|kebab/i], ["fondue", "Fondue", /fondue|hot pot|wok|thermorespect|tefal (?:silver )?ef\d/i], ["pizza", "Four à pizza", /pizz/i]],
  "couvertures-chauffantes": [["surmatelas", "Surmatelas", /surmatelas|chauffe.?lit|matelas|onderdeken|beurer (?:ub|ts)\d|medisana hu\d/i], ["plaid", "Plaid ou couverture", /plaid|couverture|overblanket|blanket|deken|beurer hd\d/i]],
};
export const type = (cat: string, n: string) => TYPES[cat]?.find(([, , r]) => r.test(n)) ?? null;
export const typesDe = (cat: string) => TYPES[cat] ?? [];

// Place du prix du jour parmi les prix connus du même modèle chez le même marchand (anciens prix compris), sur 18 mois.
// Il faut au moins deux mois de recul : sinon on ne dit rien.
export type Position = { k: "bas" | "stable" | "haut"; cur: number; min: number; max: number; depuis: string; dMin: string; n: number };
export function position(p: Prod, now = Date.now()): Position | null {
  const last = p.history.at(-1); if (!last?.s || now - Date.parse(p.lastSeen) > 10 * 864e5) return null;
  const lim = new Date(now - 548 * 864e5).toISOString().slice(0, 10), h = p.history.filter((x) => x.d >= lim);
  if (h.length < 2 || Date.parse(last.d) - Date.parse(h[0].d) < 60 * 864e5) return null;
  const cur = last.p, ps = h.map((x) => x.p), min = Math.min(...ps), max = Math.max(...ps), dMin = h.findLast((x) => x.p === min)!.d;
  const k = max <= min * 1.02 ? "stable" : cur <= min * 1.01 ? "bas" : "haut";
  return { k, cur, min, max, depuis: h[0].d, dMin, n: h.length };
}
// Tri par défaut : d'abord les modèles au plus bas connu (la plus forte baisse en tête), puis du plus proche au plus éloigné de leur plus bas.
export function rang(p: Prod): number {
  const x = position(p);
  if (x) return x.k === "bas" ? -(1 - x.cur / x.max) : x.k === "stable" ? 0.03 : x.cur / x.min - 1;
  return p.history.at(-1)?.s && Date.now() - Date.parse(p.lastSeen) <= 10 * 864e5 ? 5 : 10;
}
