// Amazon Partenaires n'a pas d'API de ventes : les chiffres du rapport sont saisis à la main dans la page pilote
// (protégée par _middleware.js) et gardés dans la base D1 privée « clics », jamais dans le dépôt public.
//   GET  → derniers relevés (le plus récent par magasin d'abord)
//   POST { magasin: "BE" | "FR", debut, fin, clics, articles, gains } → enregistre un relevé
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (status, o) => new Response(JSON.stringify(o), { status, headers: H });
const TABLE = "CREATE TABLE IF NOT EXISTS amazon_releves (id INTEGER PRIMARY KEY AUTOINCREMENT, magasin TEXT NOT NULL, debut TEXT NOT NULL, fin TEXT NOT NULL, clics INTEGER NOT NULL, articles INTEGER NOT NULL, gains REAL NOT NULL, saisi TEXT NOT NULL)";
const date = (s) => /^\d{4}-\d{2}-\d{2}$/.test(String(s)) ? String(s) : null;

export async function onRequestGet({ env }) {
  await env.CLICS.prepare(TABLE).run();
  const { results } = await env.CLICS.prepare("SELECT magasin, debut, fin, clics, articles, gains, saisi FROM amazon_releves ORDER BY saisi DESC LIMIT 20").all();
  return json(200, { releves: results });
}
export async function onRequestPost({ request, env }) {
  if (request.headers.get("Origin") !== new URL(request.url).origin) return json(403, { erreur: "origine" });
  const d = await request.json().catch(() => ({}));
  const magasin = d.magasin === "FR" ? "FR" : "BE", debut = date(d.debut), fin = date(d.fin), n = (x) => Math.max(0, Math.round(Number(x) || 0));
  const gains = Math.max(0, Math.round((Number(d.gains) || 0) * 100) / 100);
  if (!debut || !fin || debut > fin) return json(400, { erreur: "dates invalides" });
  await env.CLICS.prepare(TABLE).run();
  await env.CLICS.prepare("INSERT INTO amazon_releves (magasin, debut, fin, clics, articles, gains, saisi) VALUES (?, ?, ?, ?, ?, ?, ?)")
    .bind(magasin, debut, fin, n(d.clics), n(d.articles), gains, new Date().toISOString()).run();
  return json(200, { ok: true });
}
