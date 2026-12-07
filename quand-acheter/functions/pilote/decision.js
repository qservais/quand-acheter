// Décisions du propriétaire, prises sur la page pilote (protégée par _middleware.js).
// POST : enregistre une décision dans la table D1 « decisions ». GET : les 30 dernières.
// Le workflow « pilote-decisions.yml » les relit, les applique sur GitHub (commentaire, fusion, fermeture)
// et les note dans quand-acheter/pilote/decisions.json, que le pilote lit à chaque passage.
const H = { "Content-Type": "application/json; charset=utf-8" };
const json = (status, o) => new Response(JSON.stringify(o), { status, headers: H });
const TABLE = "CREATE TABLE IF NOT EXISTS decisions (id INTEGER PRIMARY KEY AUTOINCREMENT, cree TEXT NOT NULL, numero INTEGER NOT NULL, type TEXT NOT NULL, choix TEXT NOT NULL, texte TEXT NOT NULL DEFAULT '')";
const MAX_JOUR = 200, MAX_OCTETS = 4000;

export async function onRequestGet({ env }) {
  const db = env.CLICS;
  await db.prepare(TABLE).run();
  const { results } = await db.prepare("SELECT id, cree, numero, type, choix, texte FROM decisions ORDER BY id DESC LIMIT 30").all();
  return json(200, results);
}

export async function onRequestPost({ request, env }) {
  const db = env.CLICS, u = new URL(request.url);
  // Le navigateur renvoie le mot de passe tout seul : on n'accepte que les envois faits depuis la page elle-même.
  if (request.headers.get("Origin") !== u.origin || (request.headers.get("Sec-Fetch-Site") ?? "same-origin") !== "same-origin") return json(403, { erreur: "origine" });
  if (!(request.headers.get("Content-Type") ?? "").startsWith("application/json")) return json(415, { erreur: "format" });
  const t = await request.text(); if (t.length > MAX_OCTETS) return json(413, { erreur: "trop long" });
  let b; try { b = JSON.parse(t); } catch { return json(400, { erreur: "format" }); }
  const numero = Number(b?.numero), type = String(b?.type ?? ""), choix = String(b?.choix ?? ""), texte = String(b?.texte ?? "").trim().slice(0, 1500);
  if (!Number.isInteger(numero) || numero < 1 || numero > 1e6) return json(400, { erreur: "numéro" });
  if (!["pr", "ticket"].includes(type) || !["ok", "non", "reponse"].includes(choix)) return json(400, { erreur: "choix" });
  if (choix === "reponse" && !texte) return json(400, { erreur: "réponse vide" });
  await db.prepare(TABLE).run();
  const jour = new Date().toISOString().slice(0, 10);
  if ((await db.prepare("SELECT COUNT(*) AS n FROM decisions WHERE cree >= ?").bind(jour).first("n")) >= MAX_JOUR) return json(429, { erreur: "trop de décisions aujourd'hui" });
  const r = await db.prepare("INSERT INTO decisions (cree, numero, type, choix, texte) VALUES (?, ?, ?, ?, ?) RETURNING id")
    .bind(new Date().toISOString(), numero, type, choix, texte).first();
  return json(200, { id: r.id });
}
