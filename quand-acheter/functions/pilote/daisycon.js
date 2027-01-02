// Daisycon en direct : connexion OAuth (PKCE) puis programmes acceptés et commissions, pour la page pilote.
// Protégé par _middleware.js (mot de passe du pilote). Les deux secrets du Worker viennent de GitHub
// (DAISYCON_CLIENT_ID, DAISYCON_CLIENT_SECRET, copiés par le workflow « Secrets des Workers »).
// Les jetons d'accès ne passent jamais par GitHub : Daisycon les renvoie ici, ils restent dans la base D1 privée « clics ».
// Le jeton de renouvellement doit servir au moins une fois tous les 30 jours : le relevé du matin s'en charge.
//   GET ?connecter=1          → part chez Daisycon pour autoriser l'accès (bouton de l’admin, onglet Ventes)
//   GET ?code=…&state=…       → retour de Daisycon : échange le code contre les jetons, puis revient au pilote
//   GET (sans paramètre)      → programmes et ventes des 30 derniers jours (JSON, gardé 30 minutes ; ?frais=1 pour relire)
import { origines } from "../../config/origines.mjs";
const EDITEUR = 501549, MEDIA = 458049;
const AUTORISER = "https://login.daisycon.com/oauth/authorize", JETON = "https://login.daisycon.com/oauth/access-token";
const API = `https://services.daisycon.com/publishers/${EDITEUR}`;
const CACHE_MS = 30 * 60e3, ETAT_MS = 10 * 60e3, JOURS = 30;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (status, o) => new Response(JSON.stringify(o), { status, headers: H });
const TABLES = [
  "CREATE TABLE IF NOT EXISTS daisycon_etat (etat TEXT PRIMARY KEY, verificateur TEXT NOT NULL, cree INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS daisycon_jetons (id INTEGER PRIMARY KEY CHECK (id = 1), acces TEXT NOT NULL, expire INTEGER NOT NULL, renouveler TEXT NOT NULL, maj TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS daisycon_cache (id INTEGER PRIMARY KEY CHECK (id = 1), donnees TEXT NOT NULL, maj INTEGER NOT NULL)",
];

const b64url = (octets) => btoa(String.fromCharCode(...octets)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const hasard = (n) => b64url(crypto.getRandomValues(new Uint8Array(n)));
const defi = async (v) => b64url(new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(v))));
const retour = (u) => `${u.origin}/pilote/daisycon`;
const versPilote = (u, etat) => Response.redirect(`${u.origin}/pilote/admin?daisycon=${etat}#ventes`, 303);
const tables = (db) => db.batch(TABLES.map((t) => db.prepare(t)));

async function demanderJetons(env, corps) {
  const r = await fetch(JETON, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ ...corps, client_id: env.DAISYCON_CLIENT_ID, client_secret: env.DAISYCON_CLIENT_SECRET }) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok || !j.access_token) throw new Error(`jetons Daisycon refusés (${r.status})`);
  return j;
}

async function garderJetons(db, j, ancien) {
  // Daisycon peut renvoyer un nouveau jeton de renouvellement à chaque fois : on garde toujours le dernier.
  const expire = Date.now() + (Number(j.expires_in) > 0 ? Number(j.expires_in) : 3600) * 1000;
  await db.prepare(`INSERT INTO daisycon_jetons (id, acces, expire, renouveler, maj) VALUES (1, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET acces = excluded.acces, expire = excluded.expire, renouveler = excluded.renouveler, maj = excluded.maj`)
    .bind(j.access_token, expire, j.refresh_token || ancien || "", new Date().toISOString()).run();
  return j.access_token;
}

async function acces(env, u) {
  const db = env.CLICS, t = await db.prepare("SELECT * FROM daisycon_jetons WHERE id = 1").first();
  if (!t?.renouveler) return null;
  if (t.expire - Date.now() > 120e3) return t.acces;
  const j = await demanderJetons(env, { grant_type: "refresh_token", refresh_token: t.renouveler, redirect_uri: retour(u) });
  return garderJetons(db, j, t.renouveler);
}

async function lire(jeton, chemin, params) {
  const r = await fetch(`${API}/${chemin}?${new URLSearchParams(params)}`, { headers: { Authorization: `Bearer ${jeton}`, Accept: "application/json" } });
  if (r.status === 204) return [];
  if (!r.ok) throw new Error(`Daisycon ${chemin} : ${r.status}`);
  const j = await r.json();
  return Array.isArray(j) ? j : [];
}

const STATUTS = { open: "enAttente", approved: "acceptees", disapproved: "refusees" };
const somme = () => ({ n: 0, commission: 0 });
const arrondi = (x) => Math.round(x * 100) / 100;
const horodatage = (d) => d.toISOString().slice(0, 19).replace("T", " ");

async function releve(jeton) {
  const fin = new Date(), debut = new Date(fin.getTime() - JOURS * 864e5);
  const [abonnements, transactions] = await Promise.all([
    lire(jeton, "subscriptions", { media_id: MEDIA, per_page: 1000 }),
    lire(jeton, "transactions", { media_id: MEDIA, start: horodatage(debut), end: horodatage(fin), per_page: 1000 }),
  ]);
  // Clics vus par Daisycon, par programme (statistics/program) : bruts et uniques. Une erreur ici n'empêche pas le reste.
  const jourIso = (d) => d.toISOString().slice(0, 10);
  const stats = await lire(jeton, "statistics/program", { start: jourIso(debut), end: jourIso(fin), currency_code: "EUR", media_id: MEDIA, per_page: 1000 }).catch(() => null);
  const clics = stats ? { bruts: stats.reduce((t, x) => t + (Number(x.click_raw) || 0), 0), uniques: stats.reduce((t, x) => t + (Number(x.click_unique) || 0), 0),
    parProgramme: stats.map((x) => ({ id: Number(x.program_id), nom: String(x.program_name ?? x.program_id), bruts: Number(x.click_raw) || 0, uniques: Number(x.click_unique) || 0 }))
      .filter((x) => x.bruts > 0).sort((a, b) => b.bruts - a.bruts) } : null;
  const statutProg = new Map();
  for (const a of abonnements) for (const id of [].concat(a.program_ids ?? a.program_id ?? [])) statutProg.set(Number(id), String(a.status ?? ""));
  const ids = [...statutProg.keys()];
  const fiches = ids.length ? await lire(jeton, "programs", { program_id: ids.join(","), placeholder_media_id: MEDIA, per_page: 1000 }).catch(() => []) : [];
  const fiche = new Map(fiches.map((p) => [Number(p.id), p]));
  const programmes = ids.map((id) => {
    const p = fiche.get(id) ?? {};
    return { id, nom: String(p.name ?? `Programme ${id}`), statut: statutProg.get(id), lien: statutProg.get(id) === "approved" && p.url ? String(p.url) : null,
      liensProfonds: p.deeplink === true || p.deeplink === "true" };
  }).sort((a, b) => a.nom.localeCompare(b.nom, "fr"));

  const total = { n: 0, commission: 0, enAttente: somme(), acceptees: somme(), refusees: somme() }, parProg = new Map();
  for (const t of transactions) {
    const id = Number(t.program_id);
    if (!parProg.has(id)) parProg.set(id, { id, nom: String(t.program_name ?? fiche.get(id)?.name ?? id), n: 0, commission: 0, enAttente: somme(), acceptees: somme(), refusees: somme() });
    const p = parProg.get(id);
    for (const part of t.parts ?? []) {
      const c = Number(part.commission) || 0, cle = STATUTS[part.status] ?? "enAttente";
      for (const x of [total, p]) { x.n++; x.commission += c; x[cle].n++; x[cle].commission += c; }
    }
  }
  // Provenance posée au clic (public/clics.js, paramètre ws), rendue dans « subid ».
  const parOrigine = origines(transactions.flatMap((t) => (t.parts ?? []).map((x) => [x.subid || t.subid, 1])));
  const net = (x) => ({ ...x, commission: arrondi(x.commission), enAttente: { ...x.enAttente, commission: arrondi(x.enAttente.commission) },
    acceptees: { ...x.acceptees, commission: arrondi(x.acceptees.commission) }, refusees: { ...x.refusees, commission: arrondi(x.refusees.commission) } });
  return {
    connecte: true, maj: fin.toISOString(), media: MEDIA, programmes, clics,
    ventes: { jours: JOURS, debut: debut.toISOString().slice(0, 10), fin: fin.toISOString().slice(0, 10), ...net(total), parOrigine,
      parProgramme: [...parProg.values()].map(net).sort((a, b) => b.commission - a.commission) },
  };
}

export async function onRequestGet({ request, env }) {
  const u = new URL(request.url), db = env.CLICS, q = u.searchParams;
  if (!env.DAISYCON_CLIENT_ID || !env.DAISYCON_CLIENT_SECRET) return json(200, { connecte: false, configure: false });
  await tables(db);

  if (q.has("connecter")) {
    if (request.headers.get("Sec-Fetch-Site") === "cross-site") return json(403, { erreur: "origine" });
    const etat = hasard(24), verificateur = hasard(48);
    await db.batch([db.prepare("DELETE FROM daisycon_etat WHERE cree < ?").bind(Date.now() - ETAT_MS),
      db.prepare("INSERT INTO daisycon_etat (etat, verificateur, cree) VALUES (?, ?, ?)").bind(etat, verificateur, Date.now())]);
    const p = new URLSearchParams({ response_type: "code", client_id: env.DAISYCON_CLIENT_ID, redirect_uri: retour(u),
      code_challenge: await defi(verificateur), code_challenge_method: "S256", state: etat });
    return Response.redirect(`${AUTORISER}?${p}`, 302);
  }

  if (q.has("code") || q.has("error")) {
    const etat = q.get("state") ?? "";
    const ligne = await db.prepare("SELECT verificateur, cree FROM daisycon_etat WHERE etat = ?").bind(etat).first();
    await db.prepare("DELETE FROM daisycon_etat WHERE etat = ?").bind(etat).run();
    if (!ligne || Date.now() - ligne.cree > ETAT_MS || !q.get("code")) return versPilote(u, "refus");
    try {
      const j = await demanderJetons(env, { grant_type: "authorization_code", code: q.get("code"), code_verifier: ligne.verificateur, redirect_uri: retour(u) });
      await garderJetons(db, j);
      await db.prepare("DELETE FROM daisycon_cache").run();
      return versPilote(u, "ok");
    } catch { return versPilote(u, "erreur"); }
  }

  if (!q.has("frais")) {
    const c = await db.prepare("SELECT donnees, maj FROM daisycon_cache WHERE id = 1").first();
    if (c && Date.now() - c.maj < CACHE_MS) return json(200, JSON.parse(c.donnees));
  }
  let jeton;
  try { jeton = await acces(env, u); } catch (e) { return json(200, { connecte: false, configure: true, erreur: String(e.message) }); }
  if (!jeton) return json(200, { connecte: false, configure: true });
  try {
    const d = await releve(jeton);
    await db.prepare("INSERT INTO daisycon_cache (id, donnees, maj) VALUES (1, ?, ?) ON CONFLICT(id) DO UPDATE SET donnees = excluded.donnees, maj = excluded.maj")
      .bind(JSON.stringify(d), Date.now()).run();
    return json(200, d);
  } catch (e) { return json(200, { connecte: true, configure: true, erreur: String(e.message) }); }
}
