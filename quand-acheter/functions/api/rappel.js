// Rappel par e-mail au bon mois : POST /api/rappel { email, id, mois: "2027-01", retour: "/produit/…/" }.
// L'adresse reste chez Brevo, dans la liste des rappels, avec l'attribut RAPPELS « |2027-01:tv-oled|… ».
// Le 1er de chaque mois, scripts/rappels.mjs envoie les rappels échus puis les efface. Rien n'est gardé de notre côté.
// Premier rappel d'une adresse : confirmation par e-mail (double opt-in). Ensuite, les rappels s'ajoutent directement.
// La réponse est la même dans les deux cas : elle ne dit pas si une adresse est déjà connue.
import { LETTRE } from "../../config/lettre.mjs";
const MAX_OCTETS = 2000, MAX_IP = 8, MAX_RAPPELS = 12;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const ENTREE = /^20\d\d-(?:0[1-9]|1[0-2]):[a-z0-9-]{2,80}$/;
// Compteur par adresse IP (empreinte de l'heure, jamais l'adresse elle-même), dans le cache Cloudflare : une heure.
async function tropDeDemandes(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "", heure = new Date().toISOString().slice(0, 13);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`rappel|${heure}|${ip}`)), h = [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const k = new Request(`${new URL(request.url).origin}/api/rappel-ip/${h}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_IP) return true;
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } })); return false;
}
// Mois accepté : de ce mois-ci à treize mois plus tard.
function moisValide(m) {
  if (!/^20\d\d-(?:0[1-9]|1[0-2])$/.test(m)) return false;
  const d = new Date(), a = d.getUTCFullYear() * 12 + d.getUTCMonth(), x = Number(m.slice(0, 4)) * 12 + Number(m.slice(5)) - 1;
  return x >= a && x <= a + 13;
}
export async function onRequestPost({ request, env }) {
  try {
    const langue = env.LANGUE === "nl" ? "nl" : "fr", cfg = LETTRE[langue].rappel ?? {};
    if (!env.BREVO_API_KEY || !cfg.liste || !cfg.modele) return rep(503, { etat: "ferme" });
    const u = new URL(request.url);
    if (request.headers.get("Origin") !== u.origin) return rep(403, { etat: "origine" });
    const site = request.headers.get("Sec-Fetch-Site"); if (site && site !== "same-origin") return rep(403, { etat: "origine" });
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return rep(415, { etat: "format" });
    const txt = await request.text(); if (txt.length > MAX_OCTETS) return rep(413, { etat: "taille" });
    let b; try { b = JSON.parse(txt); } catch { return rep(400, { etat: "format" }); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return rep(400, { etat: "format" });
    if (b.site) return rep(202, { etat: "ok" }); // champ piège rempli : robot
    const email = String(b.email ?? "").trim().toLowerCase(), id = String(b.id ?? ""), mois = String(b.mois ?? ""), retour = String(b.retour ?? "/");
    if (email.length > 254 || !EMAIL.test(email)) return rep(400, { etat: "email" });
    if (!/^[a-z0-9-]{2,80}$/.test(id) || !moisValide(mois) || !/^\/[a-z0-9/-]{0,300}$/.test(retour)) return rep(400, { etat: "format" });
    if (await tropDeDemandes(request)) return rep(429, { etat: "limite" });
    const brevo = (path, init = {}) => fetch(`https://api.brevo.com/v3${path}`, { ...init, headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" } });
    // Rappels déjà demandés par cette adresse : le nouveau s'y ajoute (sans doublon, douze au plus).
    const g = await brevo(`/contacts/${encodeURIComponent(email)}`);
    let avant = "", inscrit = false;
    if (g.ok) { const c = await g.json(); avant = String(c.attributes?.RAPPELS ?? ""); inscrit = (c.listIds ?? []).includes(cfg.liste) && !c.emailBlacklisted; }
    else if (g.status !== 404) { console.error("brevo contact", g.status, (await g.text()).slice(0, 300)); return rep(502, { etat: "brevo" }); }
    const l = new Set(avant.split("|").filter((x) => ENTREE.test(x))); l.add(`${mois}:${id}`);
    const RAPPELS = `|${[...l].sort().slice(0, MAX_RAPPELS).join("|")}|`;
    const r = inscrit
      ? await brevo(`/contacts/${encodeURIComponent(email)}`, { method: "PUT", body: JSON.stringify({ attributes: { RAPPELS } }) })
      : await brevo("/contacts/doubleOptinConfirmation", { method: "POST", body: JSON.stringify({ email, attributes: { RAPPELS }, includeListIds: [cfg.liste], templateId: cfg.modele, redirectionUrl: `${u.origin}${retour}?rappel=confirme` }) });
    if (!r.ok) { console.error("brevo rappel", r.status, (await r.text()).slice(0, 300)); return rep(502, { etat: "brevo" }); }
    return rep(200, { etat: "ok" });
  } catch (e) { console.error("rappel", String(e)); return rep(500, { etat: "erreur" }); }
}
export const onRequestGet = () => new Response(JSON.stringify({ etat: "methode" }), { status: 405, headers: { ...H, Allow: "POST" } });
