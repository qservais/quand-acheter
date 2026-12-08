// Demandes libres du propriétaire au pilote, écrites sur la page pilote (protégée par _middleware.js).
// POST : enregistre une demande dans la table D1 « demandes ». GET : les 30 dernières.
// Le workflow « pilote-decisions.yml » ouvre un ticket « demande » pour chacune et la note dans
// quand-acheter/pilote/decisions.json (champ « demandes »), que le pilote lit à chaque passage.
const H = { "Content-Type": "application/json; charset=utf-8" };
const json = (status, o) => new Response(JSON.stringify(o), { status, headers: H });
const TABLE = "CREATE TABLE IF NOT EXISTS demandes (id INTEGER PRIMARY KEY AUTOINCREMENT, cree TEXT NOT NULL, texte TEXT NOT NULL)";
const MAX_JOUR = 30, MAX_OCTETS = 8000, MAX_TEXTE = 3000;

export async function onRequestGet({ env }) {
  const db = env.CLICS;
  await db.prepare(TABLE).run();
  const { results } = await db.prepare("SELECT id, cree, texte FROM demandes ORDER BY id DESC LIMIT 30").all();
  return json(200, results);
}

export async function onRequestPost({ request, env }) {
  const db = env.CLICS, u = new URL(request.url);
  // Le navigateur renvoie le mot de passe tout seul : on n'accepte que les envois faits depuis la page elle-même.
  if (request.headers.get("Origin") !== u.origin || (request.headers.get("Sec-Fetch-Site") ?? "same-origin") !== "same-origin") return json(403, { erreur: "origine" });
  if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) return json(415, { erreur: "format" });
  const t = await request.text(); if (t.length > MAX_OCTETS) return json(413, { erreur: "trop long" });
  let b; try { b = JSON.parse(t); } catch { return json(400, { erreur: "format" }); }
  const texte = String(b?.texte ?? "").replace(/\r\n?/g, "\n").trim();
  if (texte.length < 3) return json(400, { erreur: "message vide" });
  if (texte.length > MAX_TEXTE) return json(413, { erreur: `${MAX_TEXTE} caractères au plus` });
  await db.prepare(TABLE).run();
  const jour = new Date().toISOString().slice(0, 10);
  if ((await db.prepare("SELECT COUNT(*) AS n FROM demandes WHERE cree >= ?").bind(jour).first("n")) >= MAX_JOUR) return json(429, { erreur: "trop de messages aujourd'hui" });
  const r = await db.prepare("INSERT INTO demandes (cree, texte) VALUES (?, ?) RETURNING id").bind(new Date().toISOString(), texte).first();
  return json(200, { id: r.id });
}
