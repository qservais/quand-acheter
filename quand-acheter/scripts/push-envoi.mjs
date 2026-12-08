// Notifications de baisse (Web Push), chaque matin sur le serveur OVH (serveur/alertes.sh, avec VAPID_PUBLIC, VAPID_PRIVATE et PUSH_LOT_CLE de son .env).
// Lit les abonnés des deux sites par /api/push/lot (Worker quandacheter.com), décide et envoie (functions/push/envoi.js),
// puis renvoie au Worker les références annoncées, les abonnements morts et les compteurs.
// APERCU=1 : résumé seulement, rien envoyé ni modifié. Jamais d'adresse d'abonnement dans le journal. Aucune dépendance (Node 22).
import { decider, envoyerTout } from "../functions/push/envoi.js";
import { vapidPresent } from "../functions/push/webpush.js";
const env = { VAPID_PUBLIC: process.env.VAPID_PUBLIC, VAPID_PRIVATE: process.env.VAPID_PRIVATE }, CLE = process.env.PUSH_LOT_CLE;
const APERCU = process.env.APERCU === "1" || process.env.APERCU === "true", LOT = "https://quandacheter.com/api/push/lot";
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

// Appel du lot, trois essais espacés (une réponse 4xx n'est pas réessayée).
async function lot(qs = "", corps) {
  for (let i = 1; ; i++) {
    try {
      const r = await fetch(LOT + qs, { method: corps ? "POST" : "GET", body: corps && JSON.stringify(corps), redirect: "error", signal: AbortSignal.timeout(30000),
        headers: { Authorization: `Bearer ${CLE}`, Accept: "application/json", ...(corps ? { "Content-Type": "application/json" } : {}) } });
      if (r.ok) return await r.json();
      if (r.status < 500 || i >= 3) throw new Error(`/api/push/lot : HTTP ${r.status}`);
    } catch (e) { if (i >= 3 || /HTTP 4/.test(e.message)) throw e; }
    await pause(5000 * i);
  }
}
// Fichier publié par un site (prix, rayon) : null s'il manque.
async function lire(site, chemin) {
  try { const r = await fetch(`https://${site}${chemin}`, { redirect: "error", signal: AbortSignal.timeout(20000) }); return r.ok ? await r.json() : null; } catch { return null; }
}

async function principal() {
  const abonnes = [];
  for (let apres = ""; ;) {
    const j = await lot(`?n=500${apres ? `&apres=${apres}` : ""}`);
    abonnes.push(...(j.abonnes ?? [])); apres = j.suite;
    if (!apres || abonnes.length >= 200000) break;
  }
  const envois = await decider(abonnes, lire);
  const parSite = (l) => Object.entries(l.reduce((m, x) => ({ ...m, [x]: (m[x] ?? 0) + 1 }), {})).map(([s, n]) => `${s} ${n}`).join(", ") || "aucun";
  console.log(`[push] ${abonnes.length} abonné(s) (${parSite(abonnes.map((a) => a.site))}), ${envois.length} notification(s) à envoyer (${parSite(envois.map((x) => x.abonne.site))})`);
  if (APERCU) { for (const x of envois.slice(0, 20)) console.log(`[push] aperçu ${x.abonne.site} : ${x.charge.t} | ${x.charge.b} | ${x.charge.u}`); console.log("[push] aperçu : rien envoyé ni modifié"); return; }
  if (!envois.length) return;
  const { maj, morts, compteurs, echecs } = await envoyerTout(envois, env);
  // Retour au Worker par tranches ; les compteurs partent avec la première.
  let nMaj = 0, nMorts = 0;
  for (let i = 0; i < Math.max(maj.length, morts.length); i += 200) {
    const r = await lot("", { maj: maj.slice(i, i + 200), morts: morts.slice(i, i + 200), ...(i ? {} : { compteurs }) });
    nMaj += r.maj ?? 0; nMorts += r.morts ?? 0;
  }
  console.log(`[push] ${maj.length} envoyée(s), ${morts.length} abonnement(s) mort(s), ${echecs} échec(s) réessayé(s) demain ; écrit : ${nMaj} mise(s) à jour, ${nMorts} suppression(s)`);
}

if (!vapidPresent(env) || !CLE) console.log("[push] clés absentes (VAPID_PUBLIC, VAPID_PRIVATE ou PUSH_LOT_CLE) : rien n'est envoyé");
else await principal().catch((e) => { console.error(`[push] échec : ${String(e?.message ?? e).slice(0, 200)}`); process.exitCode = 1; });
