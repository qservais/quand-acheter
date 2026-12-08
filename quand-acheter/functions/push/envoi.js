// Décision et envoi des notifications de baisse, sans rien savoir du stockage (scripts/push-envoi.mjs les lance chaque matin sur le serveur OVH).
// Pour chaque abonné : prix du jour de son site (/api/prix/<paquet>.json), règle aSignaler (config/prix.mjs), une notification au plus
// (un produit : sa fiche ; plusieurs : « Mes produits »). Rend ce qu'il faut écrire : références annoncées, abonnements morts, compteurs.
import { envoyer } from "./webpush.js";
import { aSignaler, paquet } from "../../config/prix.mjs";
import { SEGMENTS } from "../../config/adresses-nl.mjs";
export const SITES = ["quandacheter.com", "wanneerkopen.com"];
const PARALLELE = 6, UTM = "utm_source=push&utm_medium=notification&utm_campaign=baisse";

export async function enParallele(l, n, f) { let i = 0; await Promise.all(Array.from({ length: Math.min(n, l.length) }, async () => { while (i < l.length) await f(l[i++]); })); }
const hex = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].map((x) => x.toString(16).padStart(2, "0")).join("");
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

// abonnes = [{ id, site, endpoint, p256dh, auth, produits: [[adresse, référence]] }] ; lire(site, chemin) → objet JSON ou null.
// → [{ abonne, baisses, charge, topic }] : une entrée par abonné qui a au moins une vraie baisse. Un paquet manquant : pas de notification pour ses produits.
export async function decider(abonnes, lire) {
  const envois = [];
  for (const site of SITES) {
    const ab = abonnes.filter((a) => a.site === site && Array.isArray(a.produits)); if (!ab.length) continue;
    const paquets = new Map(), ks = [...new Set(ab.flatMap((a) => a.produits.map(([s]) => paquet(s))))];
    await enParallele(ks, PARALLELE, async (k) => { const j = await lire(site, `/api/prix/${k}.json`); if (j) paquets.set(k, j); });
    const entree = (s) => { const e = paquets.get(paquet(s)); return e && Object.hasOwn(e, s) && Array.isArray(e[s]) ? e[s] : null; };
    const liste = ab.map((a) => ({ abonne: a, baisses: a.produits.filter(([s, ref]) => aSignaler(ref, entree(s))).map(([s]) => [s, entree(s), ""]) })).filter((x) => x.baisses.length);
    // Noms des produits, par rayon (seulement ceux qui figurent dans un texte).
    const rayons = new Map(), rs = [...new Set(liste.flatMap((x) => x.baisses.slice(0, 3).map((b) => b[1][3])).filter((r) => typeof r === "string" && /^[a-z0-9-]{1,80}$/.test(r)))];
    await enParallele(rs, PARALLELE, async (r) => {
      const j = await lire(site, `/api/rayon/${r}.json`);
      if (Array.isArray(j?.produits)) rayons.set(r, new Map(j.produits.filter((p) => Array.isArray(p) && typeof p[0] === "string" && typeof p[1] === "string").map((p) => [p[0], p[1]])));
    });
    for (const x of liste) {
      for (const b of x.baisses) b[2] = rayons.get(b[1][3])?.get(b[0]) ?? "";
      x.topic = x.baisses.length === 1 ? `p${(await hex(x.baisses[0][0])).slice(0, 24)}` : "baisses"; // remplace une notification non lue du même sujet
      x.charge = { ...message(site, x.baisses), g: x.topic };
      envois.push(x);
    }
  }
  return envois;
}

// Envoie (6 à la fois). → { maj: [[id, [[adresse, prix annoncé]]]], morts: [id], compteurs: { site: { "push-envoi", "push-mort" } }, echecs }.
// 2xx : la référence devient le prix annoncé ; 404 ou 410 : abonnement mort ; autre réponse : réessayé au prochain passage.
export async function envoyerTout(envois, env) {
  const maj = [], morts = [], compteurs = {}; let echecs = 0;
  const plus = (site, ev) => { const c = (compteurs[site] ??= { "push-envoi": 0, "push-mort": 0 }); c[ev]++; };
  await enParallele(envois, PARALLELE, async ({ abonne: a, baisses, charge, topic }) => {
    const { statut } = await envoyer(a, charge, env, { topic });
    if (statut === 404 || statut === 410) { morts.push(a.id); plus(a.site, "push-mort"); }
    else if (statut >= 200 && statut <= 299) { maj.push([a.id, baisses.map((b) => [b[0], b[1][0]])]); plus(a.site, "push-envoi"); }
    else echecs++;
  });
  return { maj, morts, compteurs, echecs };
}
