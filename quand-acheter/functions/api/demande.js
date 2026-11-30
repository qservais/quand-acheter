// Réception des demandes de suivi. Ne lit jamais l'adresse reçue : elle est vérifiée, reconstruite puis mise en file.
// Stockage : espace KV « DEMANDES ». Aucun compte, aucun e-mail, aucun texte libre.
import { parseLink } from "../../config/links.mjs";
const MAX_FILE = 150, MAX_JOUR = 40, MAX_IP = 5, MAX_OCTETS = 1500;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer", "Strict-Transport-Security": "max-age=31536000; includeSubDomains" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });
const jour = () => new Date().toISOString().slice(0, 10);
const lire = async (kv, k, d) => { try { return (await kv.get(k, "json")) ?? d; } catch { return d; } };
// Lit le corps par morceaux et s'arrête dès que la limite est dépassée.
async function corps(request) {
  if (!request.body) return ""; const r = request.body.getReader(), parts = []; let n = 0;
  for (;;) { const { done, value } = await r.read(); if (done) break; n += value.byteLength; if (n > MAX_OCTETS) { await r.cancel().catch(() => {}); return null; } parts.push(value); }
  const all = new Uint8Array(n); let k = 0; for (const p of parts) { all.set(p, k); k += p.byteLength; } return new TextDecoder().decode(all);
}
// Empreinte de l'adresse IP, salée chaque jour et effacée après 24 heures : sert seulement à limiter les abus.
async function empreinte(kv, ip) {
  const k = `sel:${jour()}`; let sel = await kv.get(k);
  if (!sel) { sel = [...crypto.getRandomValues(new Uint8Array(24))].map((x) => x.toString(16).padStart(2, "0")).join(""); await kv.put(k, sel, { expirationTtl: 2 * 86400 }); }
  const net = ip.includes(":") ? ip.split(":").slice(0, 4).join(":") : ip; // une box IPv6 compte pour une personne
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${sel}|${net}`)); return `ip:${[...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("")}`;
}
export async function onRequest({ request, env }) {
  try {
    const kv = env.DEMANDES; if (!kv) return rep(503, { etat: "ferme" });
    if (request.method === "GET") {
      const c = caches.default, key = new Request(new URL("/api/demande", request.url).toString()), hit = await c.match(key); if (hit) return hit;
      const r = rep(200, { file: await lire(kv, "file", []) }); r.headers.set("Cache-Control", "public, max-age=120"); await c.put(key, r.clone()); return r;
    }
    if (request.method !== "POST") return new Response(JSON.stringify({ etat: "methode" }), { status: 405, headers: { ...H, Allow: "GET, POST" } });
    if (request.headers.get("Origin") !== new URL(request.url).origin) return rep(403, { etat: "origine" });
    const site = request.headers.get("Sec-Fetch-Site"); if (site && site !== "same-origin") return rep(403, { etat: "origine" });
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return rep(415, { etat: "format" });
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_OCTETS) return rep(413, { etat: "taille" });
    const txt = await corps(request); if (txt === null) return rep(413, { etat: "taille" });
    let b; try { b = JSON.parse(txt); } catch { return rep(400, { etat: "format" }); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return rep(400, { etat: "format" });
    if (b.site) return rep(202, { etat: "file" }); // champ piège rempli : robot
    const p = parseLink(b.url); if (!p.ok) return rep(400, { etat: p.why });
    const file = await lire(kv, "file", []), ici = Array.isArray(file) ? file : [];
    if (ici.some((x) => x.i === p.id)) return rep(200, { etat: "deja", id: p.id });
    if (ici.length >= MAX_FILE) return rep(429, { etat: "plein" });
    const kj = `jour:${jour()}`, nj = Number(await kv.get(kj)) || 0; if (nj >= MAX_JOUR) return rep(429, { etat: "plein" });
    const ki = await empreinte(kv, request.headers.get("CF-Connecting-IP") ?? "0"), ni = Number(await kv.get(ki)) || 0; if (ni >= MAX_IP) return rep(429, { etat: "trop" });
    const garde = ici.filter((x) => Date.now() - Date.parse(x.d) < 30 * 864e5);
    await Promise.all([kv.put("file", JSON.stringify([...garde, { i: p.id, u: p.url, d: jour() }])), kv.put(kj, String(nj + 1), { expirationTtl: 2 * 86400 }), kv.put(ki, String(ni + 1), { expirationTtl: 86400 })]);
    return rep(202, { etat: "file", id: p.id });
  } catch { return rep(500, { etat: "erreur" }); }
}
