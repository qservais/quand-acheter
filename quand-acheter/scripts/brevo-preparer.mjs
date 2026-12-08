// Prépare Brevo pour la lettre (à lancer une fois, workflow « Lettre du jeudi » avec preparer=1) :
// attributs RAYONS, LANGUE, RAPPELS et ALERTES, dossier, listes de la lettre, des rappels et des alertes FR/NL, e-mails de confirmation (double opt-in).
// N'efface rien ; ce qui existe déjà sous le même nom est réutilisé. Affiche les identifiants à reporter dans config/lettre.mjs.
import { LETTRE } from "../config/lettre.mjs";
const KEY = process.env.BREVO_API_KEY;
const EXP = (lg) => process.env.EXPEDITEUR || LETTRE[lg].expediteur;
if (!KEY) { console.log("BREVO_API_KEY manquante"); process.exit(1); }
async function brevo(method, path, body) {
  const r = await fetch(`https://api.brevo.com/v3${path}`, { method, headers: { "api-key": KEY, "Content-Type": "application/json", Accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`${method} ${path} : ${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {};
}
const compte = await brevo("GET", "/account"); console.log(`Compte Brevo : ${compte.companyName ?? "?"} (offre ${compte.plan?.map((p) => p.type).join(", ")})`);
const exps = (await brevo("GET", "/senders")).senders ?? []; console.log(`Expéditeurs : ${exps.map((s) => `${s.email}${s.active ? "" : " (inactif)"}`).join(", ") || "aucun"}`);
for (const a of ["RAYONS", "LANGUE", "RAPPELS", "ALERTES"]) { try { await brevo("POST", `/contacts/attributes/normal/${a}`, { type: "text" }); console.log(`Attribut ${a} créé`); } catch (e) { console.log(`Attribut ${a} : déjà là (${String(e).slice(0, 80)})`); } }
const dossiers = (await brevo("GET", "/contacts/folders?limit=50")).folders ?? [];
const dossier = dossiers.find((f) => f.name === "Lettre du jeudi")?.id ?? (await brevo("POST", "/contacts/folders", { name: "Lettre du jeudi" })).id;
const listes = (await brevo("GET", "/contacts/lists?limit=50")).lists ?? [];
const liste = async (nom) => listes.find((l) => l.name === nom)?.id ?? (await brevo("POST", "/contacts/lists", { name: nom, folderId: dossier })).id;
const ids = { fr: { liste: await liste("Lettre FR") }, nl: { liste: await liste("Nieuwsbrief NL") } };
const logo = { fr: ["quand", "acheter"], nl: ["wanneer", "kopen"] }, nomSite = { fr: "QuandAcheter", nl: "WanneerKopen" };
const MODELES = {
  lettre: {
    fr: { sujet: "Confirmez votre inscription à la lettre du jeudi", titre: "Encore un clic", texte: "Confirmez votre adresse pour recevoir chaque jeudi les prix qui ont le plus baissé dans vos rayons.", bouton: "Confirmer mon inscription", pied: "Vous n’avez rien demandé ? Ignorez cet e-mail : vous ne recevrez rien." },
    nl: { sujet: "Bevestig je inschrijving op de nieuwsbrief", titre: "Nog één klik", texte: "Bevestig je adres om elke donderdag de grootste prijsdalingen in jouw categorieën te ontvangen.", bouton: "Inschrijving bevestigen", pied: "Niets aangevraagd? Negeer deze e-mail: je ontvangt niets." },
  },
  rappel: {
    fr: { sujet: "Confirmez votre rappel", titre: "Confirmez votre rappel", texte: "Un seul e-mail, au bon mois, rien d’autre. Confirmez votre adresse pour que nous puissions vous prévenir.", bouton: "Confirmer mon rappel", pied: "Vous n’avez rien demandé ? Ignorez cet e-mail : vous ne recevrez rien." },
    nl: { sujet: "Bevestig je herinnering", titre: "Bevestig je herinnering", texte: "Eén e-mail, in de juiste maand, niets anders. Bevestig je adres zodat we je kunnen verwittigen.", bouton: "Herinnering bevestigen", pied: "Niets aangevraagd? Negeer deze e-mail: je ontvangt niets." },
  },
  alerte: {
    fr: { sujet: "Confirmez vos alertes de prix", titre: "Confirmez vos alertes", texte: "Confirmez votre adresse : nous vous écrirons seulement quand un produit que vous suivez baisse vraiment de prix.", bouton: "Confirmer mes alertes", pied: "Vous n’avez rien demandé ? Ignorez cet e-mail : vous ne recevrez rien." },
    nl: { sujet: "Bevestig je prijsalerts", titre: "Bevestig je prijsalerts", texte: "Bevestig je adres: we mailen je alleen als een product dat je volgt echt in prijs daalt.", bouton: "Prijsalerts bevestigen", pied: "Niets aangevraagd? Negeer deze e-mail: je ontvangt niets." },
  },
};
const modeles = (await brevo("GET", "/smtp/templates?limit=100")).templates ?? [];
async function modele(nom, lg, m) {
  const deja = modeles.find((t) => t.name === nom); if (deja) return deja.id;
  if (!EXP(lg)) { console.log(`Modèle « ${nom} » non créé : expéditeur manquant`); return 0; }
  const html = `<!DOCTYPE html><html><body style="margin:0;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0d0d0d"><div style="max-width:520px;margin:0 auto">
<p style="font-size:26px;font-weight:700;letter-spacing:-.02em;margin:0 0 28px"><span>${logo[lg][0]}</span><span style="color:#e8190c">${logo[lg][1]}</span></p>
<h1 style="font-size:24px;margin:0 0 12px">${m.titre}</h1><p style="font-size:16px;line-height:1.5;color:#5c5c63;margin:0 0 28px">${m.texte}</p>
<a href="{{ doubleoptin }}" style="display:inline-block;padding:16px 28px;border-radius:99px;background:#0d0d0d;color:#fff;text-decoration:none;font-weight:600">${m.bouton}</a>
<p style="font-size:13px;color:#5c5c63;margin:32px 0 0">${m.pied}</p></div></body></html>`;
  return (await brevo("POST", "/smtp/templates", { templateName: nom, subject: m.sujet, sender: { name: nomSite[lg], email: EXP(lg) }, htmlContent: html, isActive: true, tag: "optin" })).id;
}
const listesRappel = { fr: "Rappels FR", nl: "Herinneringen NL" }, listesAlerte = { fr: "Alertes FR", nl: "Prijsalerts NL" };
for (const lg of ["fr", "nl"]) {
  ids[lg].modele = await modele(`Lettre ${lg.toUpperCase()} — confirmation`, lg, MODELES.lettre[lg]);
  ids[lg].rappel = { liste: await liste(listesRappel[lg]), modele: await modele(`Rappel ${lg.toUpperCase()} — confirmation`, lg, MODELES.rappel[lg]) };
  ids[lg].alerte = { liste: await liste(listesAlerte[lg]), modele: await modele(`Alerte ${lg.toUpperCase()} — confirmation`, lg, MODELES.alerte[lg]) };
}
console.log(`\nÀ reporter dans config/lettre.mjs :\n${JSON.stringify(ids, null, 2)}`);
