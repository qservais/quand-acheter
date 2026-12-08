// Choix de la carte « Bon à savoir » : au plus une offre partenaire par page (règles dans config/partenaires.mjs).
// JavaScript pur pour être vérifié sans compilation : node scripts/test-partenaires.mjs.

/** @typedef {{ page: "guide" | "fiche" | "rayon" | "combustible", rayon?: string, guide?: string }} Contexte */
/** @typedef {{ id: string, marchand: string, type: "energie" | "combustible" | "credit" | "placement", lien: string, du: string, au: string, priorite: number,
 *   contextes: { pages?: string[], rayons?: string[], guides?: string[] }, accroche: string, sous: string, etiquette: string, image: string, titre: string, texte: string, bouton: string, mentions?: string[] }} Offre */

/** Une offre s'applique-t-elle ici ? Page nommée, rayon ou guide de la page. */
const ici = (/** @type {Offre} */ o, /** @type {Contexte} */ c) => !!(o.contextes.pages?.includes(c.page) || (c.rayon && o.contextes.rayons?.includes(c.rayon)) || (c.guide && o.contextes.guides?.includes(c.guide)));

/**
 * L'offre à montrer, ou null. Sans lien, une offre attend l'acceptation du partenaire : visible seulement en aperçu (next dev).
 * Un crédit ou un placement sans ses mentions légales n'est jamais montré.
 * @param {Contexte} c @param {Offre[]} offres @param {string} jour AAAA-MM-JJ @param {boolean} apercu
 * @returns {Offre | null}
 */
export function choisir(c, offres, jour, apercu) {
  const l = offres.filter((o) => ici(o, c) && o.du <= jour && jour <= o.au && (o.lien || apercu) && ((o.type !== "credit" && o.type !== "placement") || (o.mentions?.length ?? 0) > 0));
  if (!l.length) return null;
  const haut = Math.max(...l.map((o) => o.priorite)), ex = l.filter((o) => o.priorite === haut);
  // Ex aequo : une offre par jour, à tour de rôle.
  return ex[[...jour].reduce((s, ch) => s + ch.charCodeAt(0), 0) % ex.length];
}

/**
 * Remplace {kwh}, {euros}, {prix}, {appareil}, {Appareil}. Une valeur absente : null (la carte n'est pas montrée).
 * @param {string} texte @param {Record<string, string | undefined>} valeurs @returns {string | null}
 */
export function remplir(texte, valeurs) {
  let manque = false;
  const t = texte.replace(/\{(\w+)\}/g, (_, k) => { const v = valeurs[k]; if (v === undefined) manque = true; return v ?? ""; });
  return manque ? null : t;
}
