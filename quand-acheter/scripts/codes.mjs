// Codes-barres lus dans les flux. awin-flux.mjs tourne seul sur le serveur et reprend la même règle (tests/awin-flux.test.mjs).
const cle = (s12) => { let n = 0; for (let i = 0; i < 13; i++) n += s12[i] * (i % 2 ? 1 : 3); return String((10 - (n % 10)) % 10); };
/** Clé de contrôle GTIN ; un flux qui perd les zéros de tête n'est pas une erreur. */
export const cleEan = (e) => { const s = String(e ?? ""); if (!/^\d{7,14}$/.test(s)) return false; const d = s.padStart(14, "0"); return cle(d) === d[13]; };
/** Code-barres du produit, ou null. Coolblue donne parfois celui du carton (14 chiffres, le premier de 1 à 8) ou, pour LEGO, un code collé à d'autres
 *  chiffres : jusqu'au 1/01/2027 ces produits n'étaient jamais comparés aux autres magasins. */
export function codeProduit(e) {
  const s = String(e ?? "").trim(), lego = s.length > 14 || !cleEan(s) ? s.match(/570201\d{7}/)?.[0] : null;
  if (lego && cleEan(lego)) return lego;
  if (!cleEan(s)) return null;
  const d = s.padStart(14, "0"); return /^[1-8]/.test(d) ? d.slice(1, 13) + cle(`0${d.slice(1, 13)}`) : s;
}
