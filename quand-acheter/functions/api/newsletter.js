// Inscription à la lettre du jeudi : POST /api/newsletter { email, rayons: ["high-tech", …], source?: "encart" }.
// L'adresse part chez Brevo en double opt-in : rien n'est envoyé tant que la personne n'a pas cliqué le lien de confirmation.
// Se réinscrire avec d'autres rayons les remplace, après une nouvelle confirmation. Rien n'est gardé de notre côté sur la personne :
// seule une demande réussie est comptée par jour, site et provenance (« lettre-encart » ou « lettre-page ») dans la table D1 « fidelite », lue par le pilote.
import { LETTRE } from "../../config/lettre.mjs";
const MAX_OCTETS = 2000, MAX_IP = 6;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
// Compteur par adresse IP (empreinte du jour, jamais l'adresse elle-même), dans le cache Cloudflare : une heure.
async function tropDeDemandes(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "", jour = new Date().toISOString().slice(0, 13);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${jour}|${ip}`)), h = [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const k = new Request(`${new URL(request.url).origin}/api/newsletter-ip/${h}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_IP) return true;
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } })); return false;
}
let table = false;
async function compter(env, request, evenement) {
  try {
    const db = env.CLICS; if (!db) return;
    if (!table) { await db.prepare("CREATE TABLE IF NOT EXISTS fidelite (jour TEXT NOT NULL, site TEXT NOT NULL, evenement TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, evenement))").run(); table = true; }
    await db.prepare("INSERT INTO fidelite (jour, site, evenement, n) VALUES (?, ?, ?, 1) ON CONFLICT (jour, site, evenement) DO UPDATE SET n = n + 1")
      .bind(new Date().toISOString().slice(0, 10), new URL(request.url).hostname.replace(/^www\./, ""), evenement).run();
  } catch (e) { console.error("fidelite", String(e).slice(0, 160)); }
}
export async function onRequestPost({ request, env, waitUntil }) {
  try {
    const langue = env.LANGUE === "nl" ? "nl" : "fr", cfg = LETTRE[langue];
    if (!env.BREVO_API_KEY || !cfg.liste || !cfg.modele) return rep(503, { etat: "ferme" });
    const u = new URL(request.url);
    if (request.headers.get("Origin") !== u.origin) return rep(403, { etat: "origine" });
    const site = request.headers.get("Sec-Fetch-Site"); if (site && site !== "same-origin") return rep(403, { etat: "origine" });
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return rep(415, { etat: "format" });
    const txt = await request.text(); if (txt.length > MAX_OCTETS) return rep(413, { etat: "taille" });
    let b; try { b = JSON.parse(txt); } catch { return rep(400, { etat: "format" }); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return rep(400, { etat: "format" });
    if (b.site) return rep(202, { etat: "ok" }); // champ piège rempli : robot
    const email = String(b.email ?? "").trim().toLowerCase();
    if (email.length > 254 || !EMAIL.test(email)) return rep(400, { etat: "email" });
    const rayons = Array.isArray(b.rayons) ? [...new Set(b.rayons.map(String))].filter((r) => /^[a-z0-9-]{2,40}$/.test(r)).slice(0, 20) : [];
    if (!rayons.length) return rep(400, { etat: "rayons" });
    if (await tropDeDemandes(request)) return rep(429, { etat: "limite" });
    const r = await fetch("https://api.brevo.com/v3/contacts/doubleOptinConfirmation", {
      method: "POST", headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" },
      // « |a|b| » : la lettre teste {% if "|a|" in contact.RAYONS %} pour chaque univers.
      body: JSON.stringify({ email, attributes: { RAYONS: `|${rayons.join("|")}|`, LANGUE: langue }, includeListIds: [cfg.liste], templateId: cfg.modele, redirectionUrl: `${u.origin}${langue === "nl" ? "/nieuwsbrief/" : "/newsletter/"}?confirme=1` }),
    });
    if (!r.ok) { console.error("brevo", r.status, (await r.text()).slice(0, 300)); return rep(502, { etat: "brevo" }); }
    const c = compter(env, request, b.source === "encart" ? "lettre-encart" : "lettre-page"); if (waitUntil) waitUntil(c); else await c;
    return rep(200, { etat: "ok" });
  } catch (e) { console.error("newsletter", String(e)); return rep(500, { etat: "erreur" }); }
}
export const onRequestGet = () => new Response(JSON.stringify({ etat: "methode" }), { status: 405, headers: { ...H, Allow: "POST" } });
