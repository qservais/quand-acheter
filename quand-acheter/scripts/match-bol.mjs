// Titres de bol ramenés à la forme des nôtres avant la comparaison stricte de match.mjs.
import { same, toks, codes } from "./match.mjs";
const NON = /(reconditionn|refurb|occasion|tweedehands|modele etranger|etranger|buitenlands|import|bundle|bundel|pack |kit de|ensemble|adapte|convient|geschikt|compatible|de rechange|housse|hoes|coque|etui|protecteur|protection d|sacs? a|\bsac\b|filtres? |strap-it|bracelet en silicone|bandje|support mural|\bsd\b)/;
// Rayons du catalogue bol : on n'écarte que ce qui n'est pas neuf ou vient d'un autre marché ; les accessoires du rayon passent par son « exclut ».
const USAGE = /(reconditionn|refurb|\boccasion\b|tweedehands|\bgebruikt\b|modele etranger|\betranger\b|buitenlands|amerikaans|\bimport)/;
// Titre qui commence par un accessoire (« Housse pour iPad… », « Filtre pour hotte… ») : pas le produit du rayon,
// sauf quand le rayon vend cet accessoire (« Sacs d'aspirateur » au rayon sacs-aspirateur).
const ACCESSOIRE = /^\W*(housses?|coques?|etuis?|protections?|protege|films?|verres? trempes?|chargeurs?|cables?|supports?|sacs?|filtres?|pieces? de rechange|tetes? de rechange|brossettes?|bracelets?|sleeves?|classeurs?)\b/;
export const pasNeuf = (t, rayon = "") => { const f = fold(t), a = f.match(ACCESSOIRE)?.[1]; return USAGE.test(f) || (!!a && !rayon.includes(a.slice(0, 4))); };
const fold = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const TR = [[/\b(negro|preto|schwarz)\b/gi, "noir"], [/\b(blanco|blancos|bianco|weiss|wit)\b/gi, "blanc"], [/\b(azul|blu|blauw)\b/gi, "bleu"], [/\b(verde|groen)\b/gi, "vert"], [/\b(plata|argento|zilver)\b/gi, "argent"], [/\b(rojo|rosso|rood)\b/gi, "rouge"], [/\b(rosa|roze)\b/gi, "rose"], [/(p[uú]rpura|\bmorado\b|\blilas\b|\blila\b|\bpaars\b)/gi, "violet"], [/\b(grijs|grigio)\b/gi, "gris"], [/\b(midnight|middernacht)\b/gi, "minuit"], [/\bstarlight\b/gi, "lumière stellaire"], [/\bbruin\b|\bmarron\b|\bbrown\b/gi, "brun"]];
// Détails techniques sans rapport avec le modèle.
const net = (t) => TR.reduce((s, [a, b]) => s.replace(a, b), t.replace(/[®™©]/g, "").replace(/’/g, "'"))
  .replace(/\+\s*1\s*(an|année)\s+de\s+garantie[^-|]*/gi, " ").replace(/\d+(?:[.,]\d+)?\s*cm\b(?:\s*\([^)]*\))?/gi, " ").replace(/\(802[^)]*\)/gi, " ").replace(/wi-?fi\s*\d\w?\b/gi, "wifi").replace(/\bwi-fi\b/gi, "wifi")
  .replace(/\d+(?:[.,]\d+)?\s*(mAh|Hz|MP|Pa|W|ms|L|litres?|g|kg|GHz|air ?watts?|airwatts?)\b/g, " ").replace(/\b(dual|double)\s+sim\b/gi, " ").replace(/\busb\s*type-?\s*c\b/gi, " ").replace(/\b(android|ipados|tizen|webos|macos)\s*[\d.]*/gi, " ").replace(/\b(\d+)\s*(go|gb)\s*(?:de\s*)?ram\b/gi, " ").replace(/\b(\d+)\s*(go|gb|to|tb)\s*rom\b/gi, "$1 $2").replace(/\blte\b/gi, "4G").replace(/\bxiaomi\s+(?=redmi)/gi, "").replace(/\banker\s+(?=soundcore)/gi, "").replace(/\bwatch(\d)/gi, "Watch $1").replace(/\btab\s*([sa]\d+)\s*\+/gi, "Tab $1 Plus").replace(/\bhero\s?(\d+)/gi, "HERO $1");
// Téléphone, tablette : « 8 Go + 256 Go » ou « 12GB 256GB », la petite valeur est la mémoire vive.
function ram(name, t) {
  const cap = [...name.matchAll(/(\d+)\s*(Go|To)\b/g)]; if (cap.length !== 1) return t;
  return t.replace(/\b(2|3|4|6|8|12|16|24)\s*(go|gb)\s*[+/ ]\s*(?=\d+\s*(go|gb|to|tb)\b)/gi, " ").replace(/\b(4|6|8|12|16)\s*(go|gb)\b(?!.*\b(4|6|8|12|16)\s*(go|gb)\b)/gi, (m, a) => (a === cap[0][1] && cap[0][2] === "Go" ? m : " ")).replace(/\b(\d{2,3})\+(\d)/g, "$1 $2");
}
// Référence du fabricant (XG27JCEG, EN85.BAE, NA221/00) : assez longue pour ne désigner qu'un modèle.
const serre = (t) => fold(t).replace(/[^a-z0-9]/g, "");
export const refs = (name) => (name.match(/\b[A-Z0-9][A-Z0-9.\-/]{4,}[A-Z0-9]\b/g) ?? []).filter((w) => serre(w).length >= 6 && (w.match(/\d/g) ?? []).length >= 2 && (w.match(/[A-Z]/g) ?? []).length >= 2 && !/^\d+(GB|TB|GO|TO|MM|HZ)$/.test(w) && !/^\d+-/.test(w));
const couleur = (t) => [...new Set(toks(t).filter((w) => w[0] === "#"))].sort().join();
// Mots de gamme absents de notre nom : un « Nord CE 6 » n'est pas un « Nord 6 ».
const GAMME = /\b(ce|gt|neo|fe|lite|mini|max|ultra|plus|pro|air|fold|flip|slim|prox|2x|v2)\b/g, gammes = (t) => [...new Set(fold(t).match(GAMME) ?? [])];
export function sameBol(name, title) {
  const full = fold(title).replace(/\+\s*1\s*(an|annee)\s+de\s+garantie[^-|]*/g, " "); if (NON.test(full) && !NON.test(fold(name))) return false;
  if (/enterprise/i.test(name) !== /enterprise/i.test(title)) return false;
  const y = name.match(/\((20[12]\d)\)/)?.[1], ty = title.match(/\b(202\d)\b/)?.[1]; if (y && ty && y !== ty) return false;
  const band = (x) => x.match(/\b(S\/ ?M|M\/ ?L)\b/)?.[1].replace(" ", ""); if (band(name) !== band(title)) return false;
  const t0 = net(title), t = ram(name, /\d"|pouces/i.test(name) ? t0 : t0.replace(/\d+(?:[.,]\d+)?\s*(?:"|''|”|pouces|inch)/gi, " ").replace(/\(\s*\d*[.,]?\d*\s*\)/g, " ")), seg = t.split(/\s[-–|]\s|\||,\s(?=[A-ZÉÈÀ])/), rest = seg.slice(1).join(" ");
  const cn = couleur(name), ct = couleur(t); if (cn && ct && !ct.split(",").some((x) => cn.split(",").includes(x))) return false;
  const gn = gammes(name); if (gammes(seg[0].slice(0, 70)).some((w) => !gn.includes(w))) return false;
  const marque = fold(name).split(/[\s']/)[0];
  if (!/ \+ /.test(name) && !/ \+ /.test(title.replace(/\+\s*1\s*an.*/i, ""))) { const R = refs(name), runs = new Set(), w = fold(title).split(/[^a-z0-9]+/).filter(Boolean); for (let i = 0; i < w.length; i++) for (let k = 1; k <= 4; k++) runs.add(w.slice(i, i + k).join(""));
    if (R.length && fold(title).includes(marque)) { const L = R.map(serre).sort((a, b) => b.length - a.length)[0]; if (runs.has(L)) return true; } }
  // Début du titre, plus ce qui distingue une version : capacité, couleur, taille, réseau, référence.
  const keep = [...rest.matchAll(/\b\d+\s*(?:go|gb|to|tb)\b|\b(?:4g|5g|wifi|cellular|azerty|qwerty)\b/gi)].map((m) => m[0]).concat(/\bmm\b/.test(name) ? rest.match(/\b\d{2}\s?mm\b/gi) ?? [] : [], /\d"|pouces/i.test(name) ? rest.match(/\b\d{2}(?:[.,]\d)?\s*(?:pouces|inch|")/gi) ?? [] : [], toks(rest).filter((w) => w[0] === "#").map((w) => w.slice(1)), [...rest.matchAll(/\b(minuit|stellaire|brun)\b/gi)].map((m) => m[0]), codes(rest));
  const alt = [name.replace(/\s*\b(Nespresso|EVO|Incurvé|Sidéral)\b/gi, "")]; if (/Galaxy Tab|iPad mini/i.test(name)) alt.push(name.replace(/\d+(?:[.,]\d+)?\s*pouces/i, ""));
  return [name, ...alt].some((n) => [`${seg[0]} ${keep.join(" ")}`, t].some((f) => same(n, f)));
}
// Recherches à essayer, de la plus précise à la plus simple.
export const recherches = (name) => {
  const n = name.replace(/\s+/g, " ").trim(), b = n.replace(/\bBracelet .*/i, "").replace(/\((\d{4})\)/g, "$1").replace(/\b(Pouces|pouces|AZERTY|QWERTY|EVO|Incurvé)\b/g, "").replace(/\s+/g, " ").trim();
  return [...new Set([b.slice(0, 110), n.slice(0, 120)])];
};
