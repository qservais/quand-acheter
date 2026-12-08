// Envoi quotidien des notifications de baisse (déclencheur « 30 7 * * * » du Worker quandacheter.com, pour les deux sites).
// Pour chaque abonné : prix du jour lus dans /api/prix/<paquet>.json de son site, règle aSignaler (config/prix.mjs),
// une notification au plus (un produit : sa fiche ; plusieurs : « Mes produits »). Après l'envoi, la référence devient le prix annoncé.
// Abonnement mort (404, 410) : supprimé. Abonnement non mis à jour depuis 400 jours : supprimé.
import { envoyer, vapidPresent } from "./webpush.js";
import { preparer, compter } from "../api/push.js";
import { aSignaler, paquet } from "../../config/prix.mjs";
import { SEGMENTS } from "../../config/adresses-nl.mjs";
export const SITES = ["quandacheter.com", "wanneerkopen.com"];
const MAX_ABONNES = 2000, PARALLELE = 6, MAX_REQUETES = 900, GARDE = 400;
const UTM = "utm_source=push&utm_medium=notification&utm_campaign=baisse";

async function enParallele(l, n, f) { let i = 0; await Promise.all(Array.from({ length: Math.min(n, l.length) }, async () => { while (i < l.length) await f(l[i++]); })); }
const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
const lireProduits = (t) => { try { const l = JSON.parse(t); return Array.isArray(l) ? l.filter((x) => Array.isArray(x) && typeof x[0] === "string" && x[1] > 0) : []; } catch { return []; } };
const prix = (p, nl) => `${p.toLocaleString(nl ? "nl-BE" : "fr-BE", { minimumFractionDigits: Number.isInteger(p) ? 0 : 2, maximumFractionDigits: 2 })} €`;
const court = (s, n = 80) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);

// Texte d'une notification. baisses = [[adresse, entrée, nom ou ""]].
export function message(site, baisses) {
  const nl = site === "wanneerkopen.com", seg = (x) => (nl ? SEGMENTS[x] : x);
  if (baisses.length === 1) {
    const [slug, e, nom] = baisses[0], pct = Math.round(e[2]);
    return {
      t: nom ? (nl ? `${court(nom)} is in prijs gedaald` : `${court(nom)} a baissé`) : (nl ? "Een van je producten is in prijs gedaald" : "Un de vos produits a baissé"),
      b: nl ? `${prix(e[0], nl)}, de laagste prijs die we hebben gezien (−${pct} % onder de gewone prijs).`
        : `${prix(e[0], nl)}, le prix le plus bas que nous ayons relevé (−${pct} % sous son prix habituel).`,
      u: `https://${site}/${seg("produit")}/${slug}/?${UTM}`,
    };
  }
  const noms = baisses.map((x) => x[2]).filter(Boolean).slice(0, 3).map((x) => court(x, 40)), suite = baisses.length > noms.length ? "…" : "";
  return {
    t: nl ? `${baisses.length} van je producten zijn in prijs gedaald` : `${baisses.length} de vos produits ont baissé`,
    b: noms.length ? (nl ? `Tegen de laagste prijs die we hebben gezien: ${noms.join(", ")}${suite}` : `Au prix le plus bas que nous ayons relevé : ${noms.join(", ")}${suite}`)
      : (nl ? "Bekijk ze bij Mijn producten." : "Voyez lesquels dans Mes produits."),
    u: `https://${site}/${seg("mes-produits")}/?${UTM}`,
  };
}

export async function envoiPush(env) {
  const db = env.CLICS;
  if (!vapidPresent(env)) { console.log("push : clés VAPID absentes, aucun envoi"); return null; }
  if (!db) return null;
  await preparer(db);
  await db.prepare("DELETE FROM push_abonnes WHERE maj < ?").bind(new Date(Date.now() - GARDE * 864e5).toISOString()).run();
  // Fichiers du site : le sien par ASSETS (une requête vers son propre domaine ne repasserait pas par lui), l'autre par fetch.
  const propre = env.LANGUE === "nl" ? "wanneerkopen.com" : "quandacheter.com";
  let requetes = 0;
  const lire = async (site, chemin) => {
    if (requetes >= MAX_REQUETES) return null; requetes++;
    try {
      const url = `https://${site}${chemin}`, init = { signal: AbortSignal.timeout(10000), redirect: "manual" };
      const r = site === propre && env.ASSETS ? await env.ASSETS.fetch(new Request(url, init)) : await fetch(url, init);
      if (!r.ok) return null;
      const j = await r.json(); return j && typeof j === "object" && !Array.isArray(j) ? j : null;
    } catch { return null; }
  };
  const bilan = {};
  const { results: presents = [] } = await db.prepare("SELECT DISTINCT site FROM push_abonnes").all();
  for (const site of SITES.filter((s) => presents.some((x) => x.site === s))) {
    // Au plus MAX_ABONNES par passage, à partir d'un point tiré au hasard : tous finissent par passer.
    const depart = await hex(String(Math.random()));
    let { results: abonnes = [] } = await db.prepare("SELECT id, endpoint, p256dh, auth, produits FROM push_abonnes WHERE site = ? AND id >= ? ORDER BY id LIMIT ?").bind(site, depart, MAX_ABONNES).all();
    if (abonnes.length < MAX_ABONNES) abonnes = abonnes.concat((await db.prepare("SELECT id, endpoint, p256dh, auth, produits FROM push_abonnes WHERE site = ? AND id < ? ORDER BY id LIMIT ?").bind(site, depart, MAX_ABONNES - abonnes.length).all()).results ?? []);
    for (const a of abonnes) a.liste = lireProduits(a.produits);
    // Paquets de prix nécessaires (un paquet manquant : pas de notification pour ses produits).
    const paquets = new Map(), ks = [...new Set(abonnes.flatMap((a) => a.liste.map(([s]) => paquet(s))))];
    await enParallele(ks, PARALLELE, async (k) => { const j = await lire(site, `/api/prix/${k}.json`); if (j) paquets.set(k, j); });
    const entree = (s) => { const e = paquets.get(paquet(s)); return e && Object.hasOwn(e, s) && Array.isArray(e[s]) ? e[s] : null; };
    const aEnvoyer = abonnes.map((a) => ({ a, baisses: a.liste.filter(([s, ref]) => aSignaler(ref, entree(s))).map(([s]) => [s, entree(s), ""]) })).filter((x) => x.baisses.length);
    // Noms des produits, par rayon.
    const rayons = new Map(), rs = [...new Set(aEnvoyer.flatMap((x) => x.baisses.slice(0, 3).map((b) => b[1][3])).filter((r) => typeof r === "string" && /^[a-z0-9-]{1,80}$/.test(r)))];
    await enParallele(rs, PARALLELE, async (r) => {
      const j = await lire(site, `/api/rayon/${r}.json`);
      if (Array.isArray(j?.produits)) rayons.set(r, new Map(j.produits.filter((p) => Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "string").map((p) => [p[0], p[1]])));
    });
    for (const x of aEnvoyer) for (const b of x.baisses) b[2] = rayons.get(b[1][3])?.get(b[0]) ?? "";
    let envois = 0, morts = 0;
    await enParallele(aEnvoyer, PARALLELE, async ({ a, baisses }) => {
      if (requetes >= MAX_REQUETES) return; requetes++;
      const topic = baisses.length === 1 ? `p${(await hex(baisses[0][0])).slice(0, 24)}` : "baisses";
      const { statut } = await envoyer(a, { ...message(site, baisses), g: topic }, env, { topic });
      if (statut === 404 || statut === 410) { await db.prepare("DELETE FROM push_abonnes WHERE id = ?").bind(a.id).run(); morts++; return; }
      if (statut < 200 || statut > 299) return; // réessayé demain
      envois++;
      const annonces = new Map(baisses.map((b) => [b[0], b[1][0]]));
      await db.prepare("UPDATE push_abonnes SET produits = ? WHERE id = ?").bind(JSON.stringify(a.liste.map(([s, ref]) => [s, annonces.get(s) ?? ref])), a.id).run();
    });
    await compter(db, site, "push-envoi", envois); await compter(db, site, "push-mort", morts);
    bilan[site] = { abonnes: abonnes.length, baisses: aEnvoyer.length, envois, morts };
  }
  console.log("push", JSON.stringify(bilan));
  return bilan;
}
