// Relevé Google Search Console, lancé chaque matin sur Francky (le serveur OVH) par gsc.sh. Écrit un seul fichier JSON (argument 1).
// Accès : compte de service Google en lecture seule (portée webmasters.readonly), clé JSON dans GSC_CLE (défaut ~/gsc-cle.json).
// La clé ne quitte jamais le serveur ; ce script ne l'affiche pas. Aucune dépendance npm.
// Contenu, par propriété (site) : 28 derniers jours de données disponibles comparés aux 28 d'avant (totaux, jours, requêtes, pages,
// pays, appareils) et des pistes pour le pilote : requêtes presque en première page, bien placées mais peu cliquées, nouvelles,
// pages en baisse. Que des totaux agrégés par Google (les requêtes rares sont déjà masquées par Google).
// Sans clé ou sans accès : écrit quand même le fichier, avec « manque » ou « erreurs ». Code de sortie 0.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { createSign } from "node:crypto";
import { homedir } from "node:os";

const sortie = process.argv[2] || "gsc.json";
const CLE = process.env.GSC_CLE || homedir() + "/gsc-cle.json";
const SITES = ["quandacheter.com", "wanneerkopen.com"];
const res = { genere: new Date().toISOString(), proprietes: {}, manque: [], erreurs: [] };
const ecrire = () => { writeFileSync(sortie, JSON.stringify(res, null, 1) + "\n"); console.log(`[gsc] ${Object.keys(res.proprietes).length} propriété(s), ${res.erreurs.length} erreur(s)${res.manque.length ? ", manque : " + res.manque.join(", ") : ""}`); };

const jour = (n) => new Date(Date.now() - n * 864e5).toISOString().slice(0, 10);
const b64 = (x) => Buffer.from(x).toString("base64url");
async function jeton() {
  const c = JSON.parse(readFileSync(CLE, "utf8"));
  if (!c.client_email || !c.private_key) throw new Error("clé incomplète (client_email ou private_key absent)");
  const t = Math.floor(Date.now() / 1000);
  const corps = b64(JSON.stringify({ alg: "RS256", typ: "JWT" })) + "." + b64(JSON.stringify({ iss: c.client_email, scope: "https://www.googleapis.com/auth/webmasters.readonly", aud: "https://oauth2.googleapis.com/token", iat: t, exp: t + 3600 }));
  const sig = createSign("RSA-SHA256").update(corps).sign(c.private_key, "base64url");
  const r = await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: corps + "." + sig }) });
  const j = await r.json(); if (!r.ok) throw new Error("jeton Google refusé : " + (j.error_description || j.error || r.status));
  return { jeton: j.access_token, compte: c.client_email };
}

let TOKEN;
async function api(chemin, corps) {
  const r = await fetch("https://www.googleapis.com/webmasters/v3/" + chemin, { method: corps ? "POST" : "GET",
    headers: { Authorization: "Bearer " + TOKEN, "Content-Type": "application/json" }, body: corps ? JSON.stringify(corps) : undefined });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`${r.status} ${j.error?.message ?? ""}`.slice(0, 200)); return j;
}
const r1 = (x) => Math.round(x * 10) / 10, r3 = (x) => Math.round(x * 1000) / 1000;
const ligne = (x) => ({ clics: x.clicks, impressions: x.impressions, ctr: r3(x.ctr), position: r1(x.position) });

async function propriete(site) {
  // Les données des 2-3 derniers jours sont partielles : la fenêtre s'arrête à J-3 (dataState « all » pour prendre ce qui existe).
  const fin = jour(3), debut = jour(30), finAvant = jour(31), debutAvant = jour(58);
  const q = (dimensions, d, f, rowLimit = 1000) => api(`sites/${encodeURIComponent(site)}/searchAnalytics/query`, { startDate: d, endDate: f, dimensions, rowLimit, dataState: "all" }).then((j) => j.rows ?? []);
  const [tot, totAvant, jours, req, reqAvant, pages, pagesAvant, pays, appareils, reqPage] = await Promise.all([
    q([], debut, fin), q([], debutAvant, finAvant), q(["date"], debut, fin), q(["query"], debut, fin, 5000), q(["query"], debutAvant, finAvant, 5000),
    q(["page"], debut, fin, 2000), q(["page"], debutAvant, finAvant, 2000), q(["country"], debut, fin, 15), q(["device"], debut, fin), q(["query", "page"], debut, fin, 5000)]);
  // Recherches venues de France et de Belgique, à part : ce que tapent les Français n'est pas ce que tapent les Belges.
  const filtre = (dimension, operator, expression) => ({ dimensionFilterGroups: [{ filters: [{ dimension, operator, expression }] }] });
  const qf = (dimensions, f, rowLimit) => api(`sites/${encodeURIComponent(site)}/searchAnalytics/query`, { startDate: debut, endDate: fin, dimensions, rowLimit, dataState: "all", ...f }).then((j) => j.rows ?? []);
  const [reqFra, reqBel, pagesFr] = await Promise.all([qf(["query", "page"], filtre("country", "equals", "fra"), 2000), qf(["query", "page"], filtre("country", "equals", "bel"), 2000), qf(["page"], filtre("page", "contains", "/fr/"), 200)]);
  const parImprQP = (rows) => [...rows].sort((a, b) => b.impressions - a.impressions).slice(0, 80).map((x) => ({ requete: x.keys[0], page: x.keys[1], ...ligne(x) }));
  const avant = new Map(reqAvant.map((x) => [x.keys[0], x])), pAvant = new Map(pagesAvant.map((x) => [x.keys[0], x]));
  // Page la mieux placée pour chaque requête (celle qui a le plus d'impressions).
  const meilleure = new Map(); for (const x of reqPage) { const [k, p] = x.keys, m = meilleure.get(k); if (!m || x.impressions > m.impressions) meilleure.set(k, { page: p, impressions: x.impressions }); }
  const avecAvant = (x) => { const a = avant.get(x.keys[0]); return { requete: x.keys[0], ...ligne(x), page: meilleure.get(x.keys[0])?.page ?? null, avant: a ? { clics: a.clicks, impressions: a.impressions, position: r1(a.position) } : null }; };
  const parImpr = [...req].sort((a, b) => b.impressions - a.impressions);
  return {
    periode: [debut, fin], periodeAvant: [debutAvant, finAvant],
    total: tot[0] ? ligne(tot[0]) : { clics: 0, impressions: 0, ctr: 0, position: null },
    totalAvant: totAvant[0] ? ligne(totAvant[0]) : { clics: 0, impressions: 0, ctr: 0, position: null },
    jours: jours.map((x) => ({ jour: x.keys[0], clics: x.clicks, impressions: x.impressions, position: r1(x.position) })),
    requetes: [...req].sort((a, b) => b.clicks - a.clicks || b.impressions - a.impressions).slice(0, 100).map(avecAvant),
    pages: pages.slice(0, 60).map((x) => { const a = pAvant.get(x.keys[0]); return { page: x.keys[0], ...ligne(x), avant: a ? { clics: a.clicks, impressions: a.impressions, position: r1(a.position) } : null }; }),
    pays: pays.map((x) => ({ pays: x.keys[0], ...ligne(x) })),
    parPays: { fra: parImprQP(reqFra), bel: parImprQP(reqBel) },
    pagesFr: pagesFr.slice(0, 60).map((x) => ({ page: x.keys[0], ...ligne(x) })),
    appareils: appareils.map((x) => ({ appareil: x.keys[0], ...ligne(x) })),
    // Recherches longues (4 mots ou plus) : des questions précises, à couvrir par une réponse en première ligne sur la page qui ressort.
    longues: parImpr.filter((x) => x.keys[0].trim().split(/\s+/).length >= 4).slice(0, 150).map(avecAvant),
    pistes: {
      // Presque en première page : beaucoup d'impressions, position moyenne entre 4 et 20.
      presque: parImpr.filter((x) => x.position >= 4 && x.position <= 20 && x.impressions >= 20).slice(0, 30).map(avecAvant),
      // Bien placées (top 5) mais peu cliquées : titre ou description à revoir.
      peuCliquees: parImpr.filter((x) => x.position < 5.5 && x.impressions >= 30 && x.ctr < 0.03).slice(0, 20).map(avecAvant),
      // Nouvelles requêtes : absentes des 28 jours d'avant.
      nouvelles: parImpr.filter((x) => !avant.has(x.keys[0]) && x.impressions >= 10).slice(0, 25).map(avecAvant),
      // Pages qui perdent le plus de clics.
      pagesEnBaisse: pagesAvant.map((a) => { const x = pages.find((p) => p.keys[0] === a.keys[0]); return { page: a.keys[0], clics: x?.clicks ?? 0, clicsAvant: a.clicks, position: x ? r1(x.position) : null, positionAvant: r1(a.position) }; })
        .filter((x) => x.clicsAvant - x.clics >= 3).sort((a, b) => (b.clicsAvant - b.clics) - (a.clicsAvant - a.clics)).slice(0, 15),
    },
  };
}

if (!existsSync(CLE)) { res.manque.push("clé du compte de service Google (" + CLE + ")"); ecrire(); process.exit(0); }
try {
  const j = await jeton(); TOKEN = j.jeton; res.compte = j.compte;
  const liste = (await api("sites")).siteEntry ?? [];
  // Une propriété par site : « sc-domain: » (tout le domaine) si elle existe, sinon l'adresse https.
  for (const s of SITES) {
    const e = liste.filter((x) => x.siteUrl === "sc-domain:" + s || new RegExp("^https?://(www\\.)?" + s.replace(".", "\\.") + "/$").test(x.siteUrl)).sort((a, b) => (b.siteUrl.startsWith("sc-domain:") ? 1 : 0) - (a.siteUrl.startsWith("sc-domain:") ? 1 : 0))[0];
    if (!e) { res.manque.push(`accès à la propriété ${s} (ajouter ${res.compte} dans la Search Console)`); continue; }
    try { res.proprietes[s] = { propriete: e.siteUrl, ...(await propriete(e.siteUrl)) }; } catch (err) { res.erreurs.push(`${s} : ${err.message}`); }
  }
} catch (err) { res.erreurs.push(String(err.message).slice(0, 300)); }
ecrire();
