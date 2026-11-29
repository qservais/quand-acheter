// Même modèle ou rien : tous les mots utiles doivent être présents, sans variante en plus.
const COLORS = { noir: "noir black zwart schwarz nero", blanc: "blanc white wit weiss", gris: "gris grey gray grijs anthracite graphite", argent: "argent silver zilver argente", bleu: "bleu blue blauw", rouge: "rouge red rood", vert: "vert green groen menthe", rose: "rose pink roze", or: "or gold goud", violet: "violet purple paars mauve lavande", orange: "orange", beige: "beige creme cream", jaune: "jaune yellow", titane: "titane titanium", bordeaux: "bordeaux" };
const COL = Object.fromEntries(Object.entries(COLORS).flatMap(([k, v]) => v.split(" ").map((w) => [w, k])));
const NOISE = new Set("le la les de du des un une a au aux et avec pour en sur sans fil wifi 5g 4g smartphone televiseur tv oled qled led 4k uhd ultra-hd hd mini console ecouteurs casque tablette ordinateur portable laptop ecran moniteur gaming pc aspirateur robot balai machine cafe expresso friteuse air airfryer enceinte bluetooth montre connectee appareil photo hybride pouces pouce cm inch incurve smart google android nouveau nouvelle version edition serie series fonction serpillere reduction bruit active intra auriculaires recharge azerty qwerty".split(" "));
// Mots qui changent le produit : leur présence doit être identique des deux côtés.
const VARIANT = new Set("pro max plus ultra mini lite fe se air xl fold flip neo slim digital disc disque portal classic cellular absolute submarine animal fluffy complete combo music solar sonic flow set pack kit body clair fonce sombre enterprise wow gps unlocked note edge play power turbo active studio one nano redmi poco ii iii iv v mark go buds kids tab pad".split(" "));
const BAD = /(coque|housse|etui|case|cover|hoes|protect|verre|film|support|bracelet|chargeur|cable|adapt|compatible|voor|reconditionn|refurb|occasion|batterie|filtre|brosse|sac|telecommande|manette|jeu-|skin|garantie|abonnement|modele-ue|import|camera-switch|webcam|volant|coussin|cushion|station-d|deuxieme-chance|seconde-chance|tweede-kans|-actk|smallrig|filter|-for-|attachable|microphone|bundel|bundle)/;
const plain = (t) => t.replace(/(?<=\w)\+/g, " plus ").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/["”″]/g, " ").replace(/(\d) (go|to|gb|tb|mm)\b/g, "$1$2").replace(/(\d)gb\b/g, "$1go").replace(/(\d)tb\b/g, "$1to").replace(/[^a-z0-9]+/g, " ").trim();
export const toks = (t) => plain(t.replace(/(\d)[\s-](go|to|gb|tb|mm)\b/gi, "$1$2")).split(" ").filter(Boolean).map((w) => COL[w] ? `#${COL[w]}` : w);
const compact = (t) => plain(t).replace(/ /g, "");
// Code de référence : lettres et chiffres mêlés, assez long pour être unique.
export const codes = (name) => [...new Set((name.match(/[A-Za-z0-9][A-Za-z0-9\-/.]{4,}/g) ?? []).map((w) => w.split("/")[0]).filter((w) => /\d/.test(w) && /[A-Za-z]/.test(w) && w.replace(/[^A-Za-z0-9]/g, "").length >= 6 && (w.match(/\d/g).length >= 3) && !/^(link|m\d)/i.test(w) && !/^\d+(go|to|mm|hz|w|mah)$/i.test(w) && !/^\d+-en-\d+$/i.test(w)).map((w) => compact(w)))];
export function same(name, other) {
  const b = plain(other).replace(/ /g, "-"); if (BAD.test(b) && !BAD.test(plain(name).replace(/ /g, "-"))) return false;
  const A = toks(name), B = toks(other), bs = new Set(B), as = new Set(A);
  const col = (x) => x.filter((w) => w[0] === "#").sort().join();
  if (col(A) && col(B) && col(A) !== col(B)) return false;
  if (col(A) && !col(B)) return false;
  const c = codes(name), oc = compact(other), count = (x, v) => x.filter((w) => w === v).length;
  // Taille d'écran, 4G ou 5G, puce et capacités doivent concorder.
  if (as.has("airpods") && (as.has("reduction") || as.has("anc")) !== (bs.has("reduction") || bs.has("anc"))) return false;
  if (/tab|ipad|watch/.test(compact(name)) && (as.has("5g") || as.has("4g") || as.has("cellular")) !== (bs.has("5g") || bs.has("4g") || bs.has("lte") || bs.has("cellular"))) return false;
  const mark = (x) => x.filter((w) => /^x\d{2}$/.test(w)).join(); if (mark(A) !== mark(B)) return false;
  // Référence entière : « Q27G4ZD » n'est pas « Q27G4ZDR ».
  const runs = new Set(), pt = plain(other).split(" "); for (let i = 0; i < pt.length; i++) for (let k = 1; k <= 4; k++) runs.add(pt.slice(i, i + k).join(""));
  const hit = (x) => [...runs].some((r) => r === x || (r.startsWith(x) && /^(aeu|eu|en|be|fr|\d{1,2}|b|xen|uxen)$/.test(r.slice(x.length))) || (r.length >= 8 && x.startsWith(r) && /^(aeu|eu|en|xen|uxen|b|\d{2})$/.test(x.slice(r.length))));
  const inch = name.match(/(\d{2,3})(?:[.,]\d)?\s*(?:"|''|”|pouces)/i)?.[1]; if (inch && !new RegExp(`(^|[^0-9])${inch}`).test(plain(other))) return false;
  if (as.has("4g") !== bs.has("4g") && !(as.has("5g") && bs.has("5g")) || (as.has("5g") && bs.has("4g") && !bs.has("5g"))) return false;
  const caps = (x) => x.filter((w) => /^\d+(go|to)$/.test(w)).sort().join(); if (caps(A) && caps(B) && caps(A) !== caps(B)) return false;
  const chip = (x) => x.filter((w) => /^m\d$/.test(w)).join(); if (chip(A) !== chip(B)) return false;
  if (["pro", "max", "ultra", "fe", "lite", "mini", "plus", "se", "enterprise"].some((v) => count(A, v) !== count(B, v) && !(v !== "enterprise" && c.some(hit) && !bs.has(v)))) return false;
  const long = c.toSorted((x, y) => y.length - x.length)[0]; if (c.some(hit) && !hit(long)) return false;
  if (c.some(hit)) { // le code suffit, sauf variante contradictoire
    return [...VARIANT].every((v) => !["max", "ultra", "fe", "lite", "mini"].includes(v) || as.has(v) === bs.has(v) || !as.has(v));
  }
  if (c.length && /[a-z]{2}\d{2}[a-z]{2}|\d{2}[a-z]{2}\d{2}/.test(c[0])) return false;
  const need = A.filter((w) => w[0] !== "#" && !NOISE.has(w) && !/^20\d\d$/.test(w));
  if (need.length < 2 || !need.every((w) => bs.has(w) || (w.length > 4 && oc.includes(w)))) return false;
  if ([...VARIANT].some((v) => as.has(v) !== bs.has(v))) return false;
  const nums = (x) => x.filter((w) => /^\d+[a-z]{0,2}$/.test(w) && !NOISE.has(w) && !/^20\d\d$/.test(w));
  const extra = nums(B).filter((w) => !as.has(w) && !/^\d{3,}$/.test(w));
  return extra.length === 0 && /\d/.test(need.join(""));
}
