// Alertes de baisse de prix (lancé chaque matin par .github/workflows/alertes.yml, avec BREVO_API_KEY des secrets du dépôt ; le serveur OVH ne le lance que si son .env a la clé) : compare les produits suivis (attribut ALERTES, functions/api/alerte.js) aux prix
// publiés par le site (/api/prix/<k>.json) et envoie au plus un e-mail par personne, seulement pour une vraie baisse (aSignaler).
// Après l'e-mail, la référence devient le prix annoncé : rien de plus tant que le prix ne rebaisse pas vraiment. Suivi gardé un an.
// APERCU=1 : affiche ce qui partirait, sans rien envoyer ni modifier. Jamais d'adresse e-mail dans le journal.
import { LETTRE } from "../config/lettre.mjs";
import { PAQUETS, paquet, aSignaler } from "../config/prix.mjs";
import { lire, ecrire, age, lienStop, lienRetirer } from "../config/alertes.mjs";
import { SEGMENTS } from "../config/adresses-nl.mjs";
const KEY = process.env.BREVO_API_KEY, APERCU = process.env.APERCU === "1" || process.env.APERCU === "true";
const SITES = { fr: process.env.SITE_FR || "https://quandacheter.com", nl: process.env.SITE_NL || "https://wanneerkopen.com" };
const PRODUIT = { fr: "produit", nl: SEGMENTS.produit };
const euros = (lg, n) => { const t = Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ","); return lg === "nl" ? `€ ${t}` : `${t} €`; };
const T = {
  fr: { nom: "QuandAcheter", logo: ["quand", "acheter"], domaine: "quandacheter.com",
    sujet1: (n) => `Le prix de ${n} a baissé`, sujetN: (k) => `${k} de vos produits ont baissé`,
    titre1: "Ce prix a baissé.", titreN: "Ces prix ont baissé.",
    intro1: "Vous suivez ce produit sur quandacheter.com. Voici son nouveau prix.", introN: "Vous suivez ces produits sur quandacheter.com. Voici leurs nouveaux prix.",
    ref: (p, e) => e ? `${p} lors de notre dernier e-mail` : `${p} quand vous l’avez suivi`,
    vrai: (x) => `C’est le prix le plus bas que nous ayons relevé, ${x} % sous son prix habituel.`,
    releve: "Prix relevé lors de notre dernière mise à jour ; il peut changer chez le marchand.",
    voir: "Voir le prix", retirer: "Ne plus suivre ce produit", stop: "Ne plus recevoir d’alertes",
    pied: "Vous recevez cet e-mail parce que vous avez demandé une alerte de prix sur quandacheter.com. Nous écrivons seulement quand un produit suivi atteint le prix le plus bas que nous ayons relevé." },
  nl: { nom: "WanneerKopen", logo: ["wanneer", "kopen"], domaine: "wanneerkopen.com",
    sujet1: (n) => `De prijs van ${n} is gedaald`, sujetN: (k) => `${k} van je producten zijn in prijs gedaald`,
    titre1: "Deze prijs is gedaald.", titreN: "Deze prijzen zijn gedaald.",
    intro1: "Je volgt dit product op wanneerkopen.com. Dit is de nieuwe prijs.", introN: "Je volgt deze producten op wanneerkopen.com. Dit zijn de nieuwe prijzen.",
    ref: (p, e) => e ? `${p} bij onze vorige e-mail` : `${p} toen je het begon te volgen`,
    vrai: (x) => `Dit is de laagste prijs die we hebben genoteerd, ${x} % onder de gebruikelijke prijs.`,
    releve: "Prijs bij onze laatste update; bij de winkel kan hij intussen veranderd zijn.",
    voir: "Bekijk de prijs", retirer: "Dit product niet meer volgen", stop: "Geen prijsalerts meer ontvangen",
    pied: "Je ontvangt deze e-mail omdat je een prijsalert hebt gevraagd op wanneerkopen.com. We mailen alleen als een product dat je volgt de laagste prijs bereikt die we hebben genoteerd." },
};
if (!KEY) { console.log("[alertes] BREVO_API_KEY manquante : rien n'est envoyé"); process.exit(0); }
// Une adresse e-mail glissée dans un message d'erreur de Brevo n'arrive jamais dans le journal.
const masque = (s) => String(s).replace(/[^\s"'<>(),;:@]+@[^\s"'<>(),;:]+/g, "…@…");
async function brevo(method, path, body) {
  const r = await fetch(`https://api.brevo.com/v3${path}`, { method, headers: { "api-key": KEY, "Content-Type": "application/json", Accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${path.replace(/\?.*$/, "")} : ${r.status} ${masque(t.slice(0, 200))}`); return t ? JSON.parse(t) : {};
}
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
async function json(url) {
  try { const r = await fetch(url, { signal: AbortSignal.timeout(20000) }); return r.ok ? await r.json() : null; }
  catch (e) { console.log(`[alertes] ${url} : ${String(e).slice(0, 120)}`); return null; }
}
// Les 64 paquets de prix du site, 8 à la fois. Un paquet absent : pas d'alerte pour ses produits aujourd'hui.
async function paquets(lg) {
  const p = new Array(PAQUETS).fill(null);
  for (let k = 0; k < PAQUETS; k += 8) await Promise.all(Array.from({ length: Math.min(8, PAQUETS - k) }, (_, i) => json(`${SITES[lg]}/api/prix/${k + i}.json`).then((x) => { p[k + i] = x && typeof x === "object" && !Array.isArray(x) ? x : null; })));
  const manque = p.filter((x) => !x).length; if (manque) console.log(`[alertes] ${lg} : ${manque} paquet(s) de prix manquant(s)`);
  return p;
}
// Nom et image d'un produit, lus dans le paquet de son rayon (gardé pour la durée du passage).
const rayons = new Map();
async function fiche(lg, rayon, slug) {
  if (!/^[a-z0-9-]{1,100}$/.test(String(rayon))) return null;
  const k = `${lg}:${rayon}`;
  if (!rayons.has(k)) { const d = await json(`${SITES[lg]}/api/rayon/${rayon}.json`); rayons.set(k, new Map((Array.isArray(d?.produits) ? d.produits : []).map((x) => [x[0], { nom: String(x[1] ?? ""), image: String(x[2] ?? "") }]))); }
  const f = rayons.get(k).get(slug); if (!f?.nom) return null;
  const image = /^https:\/\//.test(f.image) ? f.image : f.image.startsWith("/") ? `${SITES[lg]}${f.image}` : "";
  return { nom: f.nom, image };
}
const lienProduit = (lg, slug) => `${SITES[lg]}/${PRODUIT[lg]}/${slug}/?utm_source=alerte&utm_medium=email&utm_campaign=baisse`;
function html(lg, items, stop) {
  const t = T[lg], un = items.length === 1;
  return `<!DOCTYPE html><html lang="${lg}"><body style="margin:0;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0d0d0d"><div style="max-width:520px;margin:0 auto">
<p style="font-size:26px;font-weight:700;letter-spacing:-.02em;margin:0 0 28px"><span>${t.logo[0]}</span><span style="color:#e8190c">${t.logo[1]}</span></p>
<h1 style="font-size:26px;margin:0 0 12px">${un ? t.titre1 : t.titreN}</h1><p style="font-size:16px;line-height:1.5;color:#5c5c63;margin:0 0 24px">${un ? t.intro1 : t.introN}</p>
${items.map((x) => `<div style="border-top:1px solid #e6e6e9;padding:24px 0">
${x.f.image ? `<img src="${esc(x.f.image)}" alt="" width="120" style="display:block;width:120px;max-width:100%;height:auto;margin:0 0 16px">` : ""}<p style="font-size:18px;font-weight:600;margin:0 0 8px">${esc(x.f.nom)}</p>
<p style="font-size:24px;font-weight:700;margin:0 0 4px">${esc(euros(lg, x.e[0]))}</p><p style="font-size:15px;color:#5c5c63;margin:0 0 12px">${esc(t.ref(euros(lg, x.a.p), x.a.e))}</p>
<p style="font-size:15px;line-height:1.5;margin:0 0 20px">${esc(t.vrai(Math.round(x.e[2])))}</p>
<p style="margin:0 0 14px"><a href="${esc(lienProduit(lg, x.a.s))}" style="display:inline-block;padding:16px 28px;border-radius:99px;background:#0d0d0d;color:#fff;text-decoration:none;font-weight:600">${t.voir}</a></p>
<p style="font-size:13px;margin:0"><a href="${esc(x.retirer)}" style="color:#5c5c63">${t.retirer}</a></p></div>`).join("\n")}
<p style="font-size:13px;line-height:1.5;color:#5c5c63;margin:8px 0 12px">${t.releve}</p>
<p style="font-size:13px;line-height:1.5;color:#5c5c63;margin:0 0 12px">${t.pied}</p>
<p style="font-size:13px;margin:0"><a href="${esc(stop)}" style="color:#5c5c63">${t.stop}</a></p></div></body></html>`;
}
function texte(lg, items, stop) {
  const t = T[lg];
  return [items.length === 1 ? t.intro1 : t.introN, "", ...items.flatMap((x) => [x.f.nom, `${euros(lg, x.e[0])} (${t.ref(euros(lg, x.a.p), x.a.e)})`, t.vrai(Math.round(x.e[2])), lienProduit(lg, x.a.s), `${t.retirer} : ${x.retirer}`, ""]), t.releve, t.pied, `${t.stop} : ${stop}`].join("\n");
}
let envoyes = 0, erreurs = 0;
for (const lg of ["fr", "nl"]) {
  const cfg = LETTRE[lg].alerte; if (!cfg?.liste) { console.log(`[alertes] ${lg} : pas de liste (config/lettre.mjs)`); continue; }
  const tous = [];
  for (let offset = 0; ; offset += 500) { const p = await brevo("GET", `/contacts/lists/${cfg.liste}/contacts?limit=500&offset=${offset}`); tous.push(...(p.contacts ?? [])); if ((p.contacts ?? []).length < 500) break; }
  const suivis = tous.filter((c) => !c.emailBlacklisted && Number.isInteger(c.id) && lire(c.attributes?.ALERTES).length);
  console.log(`[alertes] ${lg} : ${tous.length} inscrit(s), ${suivis.length} avec des produits suivis`);
  if (!suivis.length) continue;
  const prix = await paquets(lg);
  let n = 0;
  for (const c of suivis) {
    n++;
    const l = lire(c.attributes.ALERTES), garde = l.filter((a) => age(a.m) < 12), items = [];
    for (const a of garde) {
      const e = prix[paquet(a.s)]?.[a.s];
      if (!Array.isArray(e) || !aSignaler(a.p, e)) continue;
      const f = await fiche(lg, e[3], a.s); if (f) items.push({ a, e, f });
    }
    if (!items.length && garde.length === l.length) continue;
    const sujet = items.length === 1 ? T[lg].sujet1(items[0].f.nom) : T[lg].sujetN(items.length);
    if (APERCU) {
      console.log(`[aperçu] ${lg} : personne n°${n} : ${items.length ? `${items.length} produit(s) — « ${sujet} »` : "aucun e-mail"}${garde.length < l.length ? `, ${l.length - garde.length} suivi(s) de plus d'un an retiré(s)` : ""}`);
      for (const x of items) console.log(`           ${x.a.s} : ${euros(lg, x.a.p)} → ${euros(lg, x.e[0])} (vraie baisse ${x.e[2]} %)`);
      continue;
    }
    try {
      if (items.length) {
        const stop = await lienStop(SITES[lg], lg, KEY, c.id);
        for (const x of items) x.retirer = await lienRetirer(SITES[lg], lg, KEY, c.id, x.a.s);
        await brevo("POST", "/smtp/email", { sender: { name: T[lg].nom, email: LETTRE[lg].expediteur }, to: [{ email: c.email }], subject: sujet, htmlContent: html(lg, items, stop), textContent: texte(lg, items, stop), tags: ["alerte"],
          headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } });
        envoyes++;
      }
      // Nouvelle référence = prix annoncé ; plus rien de suivi : la personne quitte la liste des alertes.
      const apres = garde.map((a) => { const x = items.find((i) => i.a === a); return x ? { ...a, p: x.e[0], e: true } : a; }), ALERTES = ecrire(apres);
      await brevo("PUT", `/contacts/${c.id}?identifierType=contact_id`, { attributes: { ALERTES }, ...(ALERTES ? {} : { unlinkListIds: [cfg.liste] }) });
    } catch (e) { erreurs++; console.log(`[alertes] ${lg} : personne n°${n} : échec (${masque(String(e).slice(0, 200))})`); }
  }
}
console.log(`[alertes] ${envoyes} e-mail(s) envoyé(s), ${erreurs} échec(s)${APERCU ? " (aperçu : rien envoyé)" : ""}`);
if (erreurs) process.exit(1);
