// Garde de la page pilote (/pilote) : seulement sur quandacheter.com, et seulement avec le mot de passe
// rangé dans la variable secrète PILOTE_MOT_DE_PASSE du projet Cloudflare Pages. Sans ce secret, la page n'existe pas.
// Trop d'essais ratés dans la journée : la page se ferme jusqu'au lendemain (table D1 « pilote_essais »).
const MAX_ESSAIS = 30;
const H = { "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow", "X-Content-Type-Options": "nosniff", "Referrer-Policy": "no-referrer" };
const reponse = (status, texte, plus = {}) => new Response(texte, { status, headers: { ...H, "Content-Type": "text/plain; charset=utf-8", ...plus } });

async function egal(a, b) {
  const h = async (s) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  const [x, y] = await Promise.all([h(a), h(b)]);
  if (crypto.subtle.timingSafeEqual) return crypto.subtle.timingSafeEqual(x, y);
  let d = 0; for (let i = 0; i < x.length; i++) d |= x[i] ^ y[i]; return d === 0;
}

function motDePasse(request) {
  const a = request.headers.get("Authorization") ?? "";
  if (!a.startsWith("Basic ")) return null;
  try { const t = new TextDecoder().decode(Uint8Array.from(atob(a.slice(6)), (c) => c.charCodeAt(0))); return t.slice(t.indexOf(":") + 1); } catch { return null; }
}

export async function onRequest({ request, env, next }) {
  const u = new URL(request.url), secret = env.PILOTE_MOT_DE_PASSE, db = env.CLICS;
  if (u.hostname !== "quandacheter.com" || !secret || secret.length < 12 || !db) return reponse(404, "Page introuvable.");
  const jour = new Date().toISOString().slice(0, 10);
  await db.prepare("CREATE TABLE IF NOT EXISTS pilote_essais (jour TEXT PRIMARY KEY, n INTEGER NOT NULL)").run();
  const rates = (await db.prepare("SELECT n FROM pilote_essais WHERE jour = ?").bind(jour).first("n")) ?? 0;
  if (rates >= MAX_ESSAIS) return reponse(429, "Trop d'essais ratés aujourd'hui. La page rouvre demain.");
  // Porte des robots : le jeton PILOTE_JETON (secret GitHub, jamais affiché) n'ouvre que l'enregistrement d'un relevé Amazon,
  // envoyé par le workflow « Relevé Amazon ». Rien d'autre du pilote n'est lisible avec lui.
  const jeton = (request.headers.get("Authorization") ?? "").match(/^Bearer (.+)$/)?.[1];
  if (jeton && env.PILOTE_JETON?.length >= 32 && u.pathname.replace(/\/+$/, "") === "/pilote/amazon" && request.method === "POST") {
    if (await egal(jeton, env.PILOTE_JETON)) return next();
    await db.prepare("INSERT INTO pilote_essais (jour, n) VALUES (?, 1) ON CONFLICT(jour) DO UPDATE SET n = n + 1").bind(jour).run();
    return reponse(401, "Jeton refusé.");
  }
  const mdp = motDePasse(request);
  if (mdp === null || !(await egal(mdp, secret))) {
    if (mdp !== null) await db.prepare("INSERT INTO pilote_essais (jour, n) VALUES (?, 1) ON CONFLICT(jour) DO UPDATE SET n = n + 1").bind(jour).run();
    return reponse(401, "Mot de passe demandé.", { "WWW-Authenticate": 'Basic realm="Pilote QuandAcheter", charset="UTF-8"' });
  }
  const r = await next();
  const sortie = new Response(r.body, r);
  for (const [k, v] of Object.entries(H)) sortie.headers.set(k, v);
  return sortie;
}
