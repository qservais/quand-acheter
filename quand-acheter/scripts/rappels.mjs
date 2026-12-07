// Rappels « Me le rappeler en … » : le 1er de chaque mois, envoie par Brevo les rappels échus puis les efface.
// Chaque inscrit de la liste des rappels porte l'attribut RAPPELS « |2027-01:tv-oled|… » (functions/api/rappel.js).
// Le sujet et l'adresse viennent de l'événement de calendrier publié par le site (/rappel/<id>.ics), la même source que l'agenda.
// APERCU=1 : affiche ce qui serait envoyé, sans rien envoyer ni modifier.
import { LETTRE } from "../config/lettre.mjs";
const KEY = process.env.BREVO_API_KEY, APERCU = process.env.APERCU === "1" || process.env.APERCU === "true";
const SITES = { fr: process.env.SITE_FR || "https://quandacheter.com", nl: process.env.SITE_NL || "https://wanneerkopen.com" };
const ICS = { fr: "rappel", nl: "herinnering" };
const ENTREE = /^20\d\d-(?:0[1-9]|1[0-2]):[a-z0-9-]{2,80}$/;
const T = {
  fr: { nom: "QuandAcheter", logo: ["quand", "acheter"], titre: "C’est le moment.", texte: "Vous nous avez demandé de vous prévenir : ce mois-ci est historiquement l’un des moins chers de l’année.", voir: "Voir les prix du jour", pied: "Vous recevez cet e-mail parce que vous avez demandé ce rappel sur quandacheter.com. C’était le seul : nous ne vous écrirons plus à ce sujet." },
  nl: { nom: "WanneerKopen", logo: ["wanneer", "kopen"], titre: "Het is zover.", texte: "Je vroeg ons om je te verwittigen: deze maand is historisch een van de goedkoopste van het jaar.", voir: "Bekijk de prijzen van vandaag", pied: "Je ontvangt deze e-mail omdat je deze herinnering hebt aangevraagd op wanneerkopen.com. Het was de enige: we schrijven je hierover niet meer." },
};
if (!KEY) { console.log("[rappels] BREVO_API_KEY manquante : rien n'est envoyé"); process.exit(0); }
async function brevo(method, path, body) {
  const r = await fetch(`https://api.brevo.com/v3${path}`, { method, headers: { "api-key": KEY, "Content-Type": "application/json", Accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${path} : ${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {};
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const d = new Date(), MOIS = `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}`;
// Sujet et page d'un rappel, lus dans son .ics (gardés pour la durée du passage).
const fiches = new Map();
async function fiche(lg, id) {
  const k = `${lg}:${id}`; if (fiches.has(k)) return fiches.get(k);
  let v = null;
  try {
    const r = await fetch(`${SITES[lg]}/${ICS[lg]}/${id}.ics`, { signal: AbortSignal.timeout(20000) });
    if (r.ok) { const t = await r.text(), champ = (n) => t.match(new RegExp(`^${n}:(.*)$`, "m"))?.[1]?.trim().replace(/\\([,;\\])/g, "$1").replace(/\\n/gi, " ");
      const sujet = champ("SUMMARY"), url = champ("URL"); if (sujet && url && url.startsWith(SITES[lg])) v = { sujet, url }; }
  } catch (e) { console.log(`[rappels] ${k} : ${String(e).slice(0, 120)}`); }
  fiches.set(k, v); return v;
}
function html(lg, items) {
  const t = T[lg], suivi = (u) => `${u}${u.includes("?") ? "&" : "?"}utm_source=brevo&utm_medium=email&utm_campaign=rappel`;
  return `<!DOCTYPE html><html><body style="margin:0;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0d0d0d"><div style="max-width:520px;margin:0 auto">
<p style="font-size:26px;font-weight:700;letter-spacing:-.02em;margin:0 0 28px"><span>${t.logo[0]}</span><span style="color:#e8190c">${t.logo[1]}</span></p>
<h1 style="font-size:26px;margin:0 0 12px">${t.titre}</h1><p style="font-size:16px;line-height:1.5;color:#5c5c63;margin:0 0 24px">${t.texte}</p>
${items.map((x) => `<p style="font-size:18px;font-weight:600;margin:0 0 14px">${esc(x.sujet)}</p><p style="margin:0 0 28px"><a href="${esc(suivi(x.url))}" style="display:inline-block;padding:16px 28px;border-radius:99px;background:#0d0d0d;color:#fff;text-decoration:none;font-weight:600">${t.voir}</a></p>`).join("\n")}
<p style="font-size:13px;line-height:1.5;color:#5c5c63;margin:24px 0 0">${t.pied}</p></div></body></html>`;
}
let envoyes = 0, erreurs = 0;
for (const lg of ["fr", "nl"]) {
  const cfg = LETTRE[lg].rappel; if (!cfg?.liste) { console.log(`[rappels] ${lg} : pas de liste (config/lettre.mjs)`); continue; }
  const tous = [];
  for (let offset = 0; ; offset += 500) { const p = await brevo("GET", `/contacts/lists/${cfg.liste}/contacts?limit=500&offset=${offset}`); tous.push(...(p.contacts ?? [])); if ((p.contacts ?? []).length < 500) break; }
  console.log(`[rappels] ${lg} : ${tous.length} inscrits, mois ${MOIS}`);
  for (const c of tous) {
    if (c.emailBlacklisted) continue;
    const l = String(c.attributes?.RAPPELS ?? "").split("|").filter((x) => ENTREE.test(x)), dus = l.filter((x) => x.slice(0, 7) <= MOIS);
    if (!dus.length) continue;
    // Une page introuvable (site momentanément muet) : le rappel est retenté le mois suivant, abandonné après deux mois.
    const vus = await Promise.all(dus.map((x) => fiche(lg, x.slice(8)))), items = vus.filter(Boolean), vieux = (x) => Number(MOIS.slice(0, 4)) * 12 + Number(MOIS.slice(5)) - (Number(x.slice(0, 4)) * 12 + Number(x.slice(5, 7))) >= 2;
    const reste = l.filter((x) => !dus.includes(x) || (!vus[dus.indexOf(x)] && !vieux(x)));
    const sujet = items.length === 1 ? items[0].sujet : `${items[0]?.sujet ?? ""} (+${items.length - 1})`;
    if (APERCU) { console.log(`[aperçu] ${lg} : ${items.length} rappel(s) — « ${sujet} »${reste.length ? `, ${reste.length} restant(s)` : ""}`); continue; }
    try {
      if (items.length) { await brevo("POST", "/smtp/email", { sender: { name: T[lg].nom, email: LETTRE[lg].expediteur }, to: [{ email: c.email }], subject: sujet, htmlContent: html(lg, items), tags: ["rappel"] }); envoyes++; }
      if (reste.length) await brevo("PUT", `/contacts/${encodeURIComponent(c.email)}`, { attributes: { RAPPELS: `|${reste.join("|")}|` } });
      else { await brevo("PUT", `/contacts/${encodeURIComponent(c.email)}`, { attributes: { RAPPELS: "" } }); await brevo("POST", `/contacts/lists/${cfg.liste}/contacts/remove`, { emails: [c.email] }); }
    } catch (e) { erreurs++; console.log(`[rappels] ${lg} : échec (${String(e).slice(0, 160)})`); }
  }
}
console.log(`[rappels] ${envoyes} e-mail(s) envoyé(s), ${erreurs} échec(s)${APERCU ? " (aperçu : rien envoyé)" : ""}`);
if (erreurs) process.exit(1);
