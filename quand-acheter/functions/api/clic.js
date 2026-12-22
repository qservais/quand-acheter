// Compte les clics vers les marchands. Rien qui identifie la personne : ni cookie, ni adresse IP, ni navigateur.
// Une ligne par clic : jour, site, page, marchand, endroit du bouton. Base D1 « CLICS » ; sans elle, ne fait rien.
const MAX_JOUR = 5000, MAX_OCTETS = 600;
// Robots qui exécutent le JavaScript : outils déclarés, et faux iPhone « iOS 15.0 » (pic de déc. 2026, surtout depuis les États-Unis).
// shortcut: liste fixe d'empreintes, à revoir si un nouveau pic de clics sans visites belges apparaît.
export const robot = (ua) => !ua || /bot|crawl|spider|headless|lighthouse|preview/i.test(ua) || /OS 15_0 like Mac OS X/.test(ua);
const fini = () => new Response(null, { status: 204, headers: { "Cache-Control": "no-store" } });
export async function onRequestPost({ request, env }) {
  try {
    const db = env.CLICS, u = new URL(request.url); if (!db) return fini();
    const o = request.headers.get("Origin"), s = request.headers.get("Sec-Fetch-Site");
    if ((o && o !== u.origin) || (s && s !== "same-origin")) return fini();
    if (robot(request.headers.get("User-Agent"))) return fini();
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_OCTETS) return fini();
    const t = await request.text(); if (t.length > MAX_OCTETS) return fini();
    const b = JSON.parse(t), m = String(b?.m ?? ""), p = String(b?.p ?? ""), z = String(b?.z ?? "");
    if (!/^[\p{L}\p{N} .&'’()/+-]{1,40}$/u.test(m) || !/^\/[\w\-/.%]{0,180}$/.test(p) || !/^[a-z0-9-]{0,24}$/.test(z)) return fini();
    const jour = new Date().toISOString().slice(0, 10);
    if ((await db.prepare("SELECT COUNT(*) AS n FROM clics WHERE jour = ?").bind(jour).first("n")) >= MAX_JOUR) return fini();
    await db.prepare("INSERT INTO clics (jour, site, page, marchand, zone) VALUES (?, ?, ?, ?, ?)").bind(jour, u.hostname.replace(/^www\./, ""), p, m, z).run();
  } catch { /* un clic perdu ne doit jamais gêner la visite */ }
  return fini();
}
