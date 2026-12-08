// Alertes de baisse de prix : attribut Brevo ALERTES et signature des liens de désinscription.
// Partagé par functions/api/alerte.js (inscription, désinscription) et scripts/alertes.mjs (envoi quotidien).
// ALERTES = « |slug:prix:AAAA-MM|…| » : prix de référence (2 décimales) et mois d'ajout. « :e » en plus quand la référence
// est le prix annoncé dans notre dernier e-mail (sinon, c'est le prix vu au moment du suivi). 20 produits et 1 500 caractères au plus.
export const MAX_ALERTES = 20, MAX_CHAINE = 1500;
export const SLUG = /^[a-z0-9-]{3,160}$/;
const ENTREE = /^([a-z0-9-]{3,160}):(\d{1,5}\.\d{2}):(20\d\d-(?:0[1-9]|1[0-2]))(:e)?$/;
export const mois = (d = new Date()) => `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
// Âge d'une entrée en mois (calendrier), par rapport à ce mois-ci.
export const age = (m, d = new Date()) => d.getUTCFullYear() * 12 + d.getUTCMonth() - (Number(m.slice(0, 4)) * 12 + Number(m.slice(5, 7)) - 1);
export const lire = (s) => String(s ?? "").split("|").map((x) => ENTREE.exec(x)).filter(Boolean).map((m) => ({ s: m[1], p: Number(m[2]), m: m[3], e: !!m[4] }));
// Le plus récent gagne pour un même produit ; au-delà des limites, les plus anciens partent.
export function fusionner(avant, nouveaux) { const m = new Map(); for (const x of [...avant, ...nouveaux]) { m.delete(x.s); m.set(x.s, x); } return [...m.values()]; }
export function ecrire(l) {
  const t = l.map((x) => `${x.s}:${x.p.toFixed(2)}:${x.m}${x.e ? ":e" : ""}`);
  while (t.length > MAX_ALERTES || (t.length && t.join("|").length + 2 > MAX_CHAINE)) t.shift();
  return t.length ? `|${t.join("|")}|` : "";
}
// Liens signés : HMAC-SHA256 tronqué à 16 octets (base64url). La clé est dérivée de la clé d'API Brevo,
// SHA-256("alertes|" + BREVO_API_KEY) : pas de secret de plus à gérer, et la clé Brevo n'est jamais réutilisée telle quelle.
// Revers assumé : si la clé Brevo change, les anciens liens de désinscription ne marchent plus (les e-mails suivants portent les nouveaux).
const enc = (t) => new TextEncoder().encode(t);
const b64 = (u8) => btoa(String.fromCharCode(...u8)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const cles = new Map();
async function cle(apiKey) {
  if (!cles.has(apiKey)) cles.set(apiKey, crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc(`alertes|${apiKey}`)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]));
  return cles.get(apiKey);
}
export const signer = async (apiKey, texte) => b64(new Uint8Array(await crypto.subtle.sign("HMAC", await cle(apiKey), enc(texte))).slice(0, 16));
// Comparaison en temps constant (la longueur, 22 caractères, n'est pas un secret).
export async function verifier(apiKey, texte, sig) {
  const a = await signer(apiKey, texte), b = String(sig ?? "");
  if (a.length !== b.length) return false;
  let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
// Textes signés : le site (langue) et l'identifiant du contact Brevo, plus le produit pour « retirer ».
export const texteStop = (langue, id) => `stop|${langue}|${id}`;
export const texteRetirer = (langue, id, slug) => `retirer|${langue}|${id}|${slug}`;
export const lienStop = async (site, langue, apiKey, id) => `${site}/api/alerte?stop=${id}.${await signer(apiKey, texteStop(langue, id))}`;
export const lienRetirer = async (site, langue, apiKey, id, slug) => `${site}/api/alerte?retirer=${id}.${slug}.${await signer(apiKey, texteRetirer(langue, id, slug))}`;
