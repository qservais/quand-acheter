// Web Push sans dépendance, en WebCrypto (Worker et Node 22) : jeton VAPID ES256 (RFC 8292) et chiffrement aes128gcm
// (RFC 8291 et RFC 8188, un seul enregistrement). Clés en base64url : VAPID_PUBLIC (point P-256 non compressé, 65 octets)
// et VAPID_PRIVATE (scalaire d, 32 octets), créées par scripts/cles-alertes.mjs. La privée ne vit que sur le serveur OVH
// (scripts/push-envoi.mjs) ; le Worker n'a que la publique (functions/api/push.js).
const te = new TextEncoder();

export const b64u = (o) => btoa(String.fromCharCode(...o)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function deB64u(s) {
  if (typeof s !== "string" || s.length > 2000 || !/^[A-Za-z0-9_-]*={0,2}$/.test(s)) return null;
  try { return Uint8Array.from(atob(s.replace(/=+$/, "").replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)); } catch { return null; }
}
const concat = (...l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of l) { r.set(x, i); i += x.length; } return r; };

// Services push connus : seuls ces hôtes (https, port par défaut, sans identifiants) sont acceptés et contactés.
// Chrome, Edge Android, Samsung, Opera : FCM ; Firefox : Mozilla autopush ; Edge Windows : WNS ; Safari (macOS, iOS 16.4+) : Apple.
const HOTES = new Set(["fcm.googleapis.com", "updates.push.services.mozilla.com", "web.push.apple.com"]);
const SUFFIXES = [".push.services.mozilla.com", ".notify.windows.com", ".push.apple.com"];
export function endpointValide(e) {
  if (typeof e !== "string" || e.length > 1024) return null;
  let u; try { u = new URL(e); } catch { return null; }
  if (u.protocol !== "https:" || u.username || u.password || u.port || u.hash) return null;
  const h = u.hostname;
  if (!/^[a-z0-9.-]+$/.test(h)) return null;
  if (!HOTES.has(h) && !SUFFIXES.some((s) => h.endsWith(s) && /^[a-z0-9-]+(?:\.[a-z0-9-]+)*$/.test(h.slice(0, -s.length)))) return null;
  return u.href;
}
// Clés de l'abonnement du navigateur : p256dh = point P-256 non compressé (65 octets), auth = 16 octets.
export const clesValides = (k) => { const p = deB64u(k?.p256dh), a = deB64u(k?.auth); return !!p && p.length === 65 && p[0] === 4 && !!a && a.length === 16; };
export function clePublique(env) { const p = deB64u(env?.VAPID_PUBLIC); return !!p && p.length === 65 && p[0] === 4; }
export function vapidPresent(env) { const d = deB64u(env?.VAPID_PRIVATE); return clePublique(env) && !!d && d.length === 32; }

// sub du jeton : « mailto: » + CONTACT_EMAIL de config/site.mjs. Import différé : ce fichier lit process.env, qui peut manquer
// dans le Worker ; dans ce cas, la page de contact du site (une adresse https est aussi admise par RFC 8292).
let sujet = null;
async function contact() {
  if (sujet) return sujet;
  try { const { CONTACT_EMAIL } = await import("../../config/site.mjs"); if (CONTACT_EMAIL) sujet = `mailto:${CONTACT_EMAIL}`; } catch {}
  return (sujet ??= "https://quandacheter.com/contact/");
}

// Jeton VAPID : aud = origine du service push, exp à 12 h. Gardé une heure par origine.
let cle = null; const jetons = new Map();
async function cleVapid(env) {
  if (cle?.d === env.VAPID_PRIVATE) return cle.k;
  if (!vapidPresent(env)) throw new Error("clés VAPID absentes ou mal formées");
  const p = deB64u(env.VAPID_PUBLIC), d = deB64u(env.VAPID_PRIVATE);
  const k = await crypto.subtle.importKey("jwk", { kty: "EC", crv: "P-256", x: b64u(p.slice(1, 33)), y: b64u(p.slice(33)), d: b64u(d), ext: true },
    { name: "ECDSA", namedCurve: "P-256" }, false, ["sign"]);
  cle = { d: env.VAPID_PRIVATE, k }; jetons.clear(); return k;
}
export async function jwtVapid(aud, env, maintenant = Date.now()) {
  const k = await cleVapid(env), s = Math.floor(maintenant / 1000), deja = jetons.get(aud);
  if (deja && deja.exp - s > 11 * 3600) return deja.t;
  const exp = s + 12 * 3600, partie = (o) => b64u(te.encode(JSON.stringify(o)));
  const corps = `${partie({ typ: "JWT", alg: "ES256" })}.${partie({ aud, exp, sub: await contact() })}`;
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, k, te.encode(corps))); // r||s, 64 octets : format JWS
  const t = `${corps}.${b64u(sig)}`; jetons.set(aud, { t, exp }); return t;
}

// Chiffrement aes128gcm (RFC 8291 §3, RFC 8188 §2) : en-tête sel(16) | rs(4) | idlen(1) | clé publique éphémère(65), puis un seul enregistrement.
// « essai » (tests seulement) : sel et paire de clés imposés, pour retrouver le vecteur de l'annexe A de RFC 8291.
export async function chiffrer(charge, p256dh, auth, essai = {}) {
  const ua = deB64u(p256dh), secret = deB64u(auth), clair = typeof charge === "string" ? te.encode(charge) : charge;
  if (!ua || ua.length !== 65 || !secret || secret.length !== 16) throw new Error("clés d'abonnement mal formées");
  const sel = essai.sel ?? crypto.getRandomValues(new Uint8Array(16));
  const paire = essai.paire ?? await crypto.subtle.generateKey({ name: "ECDH", namedCurve: "P-256" }, true, ["deriveBits"]);
  const asPub = new Uint8Array(await crypto.subtle.exportKey("raw", paire.publicKey));
  const uaCle = await crypto.subtle.importKey("raw", ua, { name: "ECDH", namedCurve: "P-256" }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: "ECDH", public: uaCle }, paire.privateKey, 256));
  const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: "HKDF", hash: "SHA-256", salt, info },
    await crypto.subtle.importKey("raw", ikm, "HKDF", false, ["deriveBits"]), n * 8));
  const ikm = await hkdf(secret, ecdh, concat(te.encode("WebPush: info\0"), ua, asPub), 32);
  const cek = await hkdf(sel, ikm, te.encode("Content-Encoding: aes128gcm\0"), 16), nonce = await hkdf(sel, ikm, te.encode("Content-Encoding: nonce\0"), 12);
  const chiffre = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, await crypto.subtle.importKey("raw", cek, "AES-GCM", false, ["encrypt"]), concat(clair, [2])));
  const tete = new Uint8Array(21); tete.set(sel); new DataView(tete.buffer).setUint32(16, 4096); tete[20] = 65;
  return concat(tete, asPub, chiffre);
}

// Envoie une notification. abonnement = { endpoint, p256dh, auth } ; charge = objet JSON (moins de 3 000 octets une fois écrit).
// → { statut } : code HTTP du service push (201 = acceptée ; 404 ou 410 = abonnement mort), 0 si le réseau a échoué, 400 si refusée ici.
export async function envoyer(abonnement, charge, env, { topic, ttl = 86400, urgence = "normal" } = {}) {
  const e = endpointValide(abonnement?.endpoint), txt = te.encode(JSON.stringify(charge));
  if (!e || txt.length > 3000) return { statut: 400 };
  let corps; try { corps = await chiffrer(txt, abonnement.p256dh, abonnement.auth); } catch { return { statut: 400 }; }
  const h = { TTL: String(ttl), Urgency: urgence, "Content-Encoding": "aes128gcm", "Content-Type": "application/octet-stream",
    Authorization: `vapid t=${await jwtVapid(new URL(e).origin, env)}, k=${b64u(deB64u(env.VAPID_PUBLIC))}` };
  if (typeof topic === "string" && /^[A-Za-z0-9_-]{1,32}$/.test(topic)) h.Topic = topic; // remplace une notification non lue du même sujet
  try {
    const r = await fetch(e, { method: "POST", headers: h, body: corps, redirect: "manual", signal: AbortSignal.timeout(10000) });
    try { await r.body?.cancel(); } catch {}
    return { statut: r.status };
  } catch { return { statut: 0 }; }
}
