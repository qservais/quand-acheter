// Lettre du jeudi : lit /api/lettre.json de chaque site, compose l'e-mail, crée la campagne Brevo et l'envoie.
// Un seul e-mail par langue : chaque univers est entouré de {% if "|univers|" in contact.RAYONS %}, Brevo n'en montre
// à chacun que les rayons choisis. Le haut (« À la une ») est commun à tous.
// ESSAI=apercu : écrit lettre-fr.html / lettre-nl.html sans rien envoyer. ESSAI=<adresse> : campagne créée, envoyée en test à cette adresse seulement.
import fs from "node:fs/promises";
import { LETTRE } from "../config/lettre.mjs";
const KEY = process.env.BREVO_API_KEY, ESSAI = process.env.ESSAI ?? "";
// Premier jour des soldes belges : 3 janvier et 1er juillet, la veille si c'est un dimanche (src/lib/events.ts).
const auj = new Date().toLocaleDateString("sv-SE", { timeZone: "Europe/Brussels" }), jeudi = new Date(`${auj}T12:00:00Z`).getUTCDay() === 4;
const debutSoldes = (y, m, d) => { const x = new Date(Date.UTC(y, m - 1, d)); if (x.getUTCDay() === 0) x.setUTCDate(d - 1); return x.toISOString().slice(0, 10); };
const an = Number(auj.slice(0, 4)), SOLDES = process.env.EDITION === "soldes" || [debutSoldes(an, 1, 3), debutSoldes(an, 7, 1)].includes(auj);
// Horaires de la lettre : chaque jeudi, plus les jours où les soldes peuvent commencer ; un passage programmé hors de ces deux cas ne fait rien.
if (process.env.PROGRAMME && !jeudi && !SOLDES) { console.log(`[lettre] ${auj} : ni jeudi ni premier jour des soldes, pas de lettre`); process.exit(0); }
const SITES = { fr: process.env.SITE_FR || "https://quandacheter.com", nl: process.env.SITE_NL || "https://wanneerkopen.com" };
const T = {
  fr: { nom: "QuandAcheter", logo: ["quand", "acheter"], une: "À la une cette semaine", plusBas: "Au plus bas", en7: "en 7 jours", voir: "Voir le prix", avant: "avant",
    sujet: (x, n) => `−${x.baisse} % sur ${x.nom}${n > 1 ? ` et ${n - 1} autres baisses` : ""}`, apercu: "Les prix qui ont le plus baissé cette semaine, dans vos rayons.",
    intro: "Les prix qui ont le plus baissé en 7 jours dans les rayons que vous suivez, relevés chaque jour en Belgique.", vide: "Pas de baisse marquante cette semaine dans vos rayons. Les plus fortes, tous rayons confondus, sont ci-dessus.",
    soldes: { une: "Les plus fortes baisses", sujet: (x) => `Les soldes commencent : −${x.baisse} % sur ${x.nom}`, apercu: "Premier jour des soldes : les vraies baisses, pas les prix barrés.",
      intro: "Les soldes commencent aujourd’hui. Voici les prix qui ont vraiment baissé, relevés chaque jour en Belgique : comparés à leur prix des jours précédents, pas à un prix barré.", bouton: "Toutes les vraies remises des soldes", page: "/soldes/" },
    pied: "Vous recevez cette lettre parce que vous vous êtes inscrit sur", rayons: "Changer de rayons", desinscrire: "Se désinscrire", page: "/newsletter/", prix: (n) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR" }) },
  nl: { nom: "WanneerKopen", logo: ["wanneer", "kopen"], une: "Uitgelicht deze week", plusBas: "Laagste prijs ooit", en7: "in 7 dagen", voir: "Bekijk de prijs", avant: "eerst",
    sujet: (x, n) => `−${x.baisse}% op ${x.nom}${n > 1 ? ` en ${n - 1} andere prijsdalingen` : ""}`, apercu: "De grootste prijsdalingen van de week, in jouw categorieën.",
    intro: "De prijzen die de afgelopen 7 dagen het sterkst gedaald zijn in de categorieën die je volgt, elke dag gemeten in België.", vide: "Deze week geen opvallende daling in jouw categorieën. De grootste, over alle categorieën, staan hierboven.",
    soldes: { une: "De grootste prijsdalingen", sujet: (x) => `De solden beginnen: −${x.baisse}% op ${x.nom}`, apercu: "Eerste soldendag: de echte prijsdalingen, geen doorstreepte prijzen.",
      intro: "De solden beginnen vandaag. Dit zijn de prijzen die echt gedaald zijn, elke dag gemeten in België: vergeleken met hun prijs van de voorbije dagen, niet met een doorstreepte prijs.", bouton: "Alle echte soldenkortingen", page: "/solden/" },
    pied: "Je ontvangt deze nieuwsbrief omdat je je hebt ingeschreven op", rayons: "Categorieën wijzigen", desinscrire: "Uitschrijven", page: "/nieuwsbrief/", prix: (n) => n.toLocaleString("nl-BE", { style: "currency", currency: "EUR" }) },
};
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const semaine = () => { const d = new Date(), j = new Date(Date.UTC(d.getUTCFullYear(), 0, 1)); return `${d.getUTCFullYear()}-s${String(Math.ceil(((d - j) / 864e5 + j.getUTCDay() + 1) / 7)).padStart(2, "0")}`; };
async function brevo(method, path, body) {
  const r = await fetch(`https://api.brevo.com/v3${path}`, { method, headers: { "api-key": KEY, "Content-Type": "application/json", Accept: "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text(); if (!r.ok) throw new Error(`brevo ${method} ${path} : ${r.status} ${t.slice(0, 300)}`); return t ? JSON.parse(t) : {};
}
// Une carte produit : photo, nom, prix, ancien prix barré, baisse.
const carte = (x, t, utm) => `<td width="50%" valign="top" style="padding:6px"><a href="${esc(x.url + utm)}" style="display:block;text-decoration:none;color:#0d0d0d;background:#f4f4f5;border-radius:16px;padding:16px">
  <div style="height:150px;text-align:center;background:#ffffff;border-radius:12px;padding:10px"><img src="${esc(x.image)}" alt="" height="130" style="height:130px;max-width:100%;object-fit:contain;border:0"></div>
  <div style="margin-top:12px;font-size:15px;line-height:1.35;font-weight:600;height:40px;overflow:hidden">${esc(x.nom)}</div>
  <div style="margin-top:8px"><span style="font-size:20px;font-weight:700">${t.prix(x.prix)}</span> <span style="font-size:13px;color:#5c5c63;text-decoration:line-through">${t.prix(x.avant)}</span></div>
  <div style="margin-top:8px"><span style="display:inline-block;padding:3px 10px;border-radius:99px;background:#e8190c;color:#fff;font-size:13px;font-weight:600">−${x.baisse} % ${t.en7}</span>${x.plusBas ? ` <span style="display:inline-block;padding:3px 10px;border-radius:99px;background:#0b7048;color:#fff;font-size:13px;font-weight:600">${t.plusBas}</span>` : ""}</div></a></td>`;
const grille = (l, t, utm) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${Array.from({ length: Math.ceil(l.length / 2) }, (_, i) => `<tr>${carte(l[2 * i], t, utm)}${l[2 * i + 1] ? carte(l[2 * i + 1], t, utm) : '<td width="50%"></td>'}</tr>`).join("")}</table>`;
function composer(langue, d) {
  const t = SOLDES ? { ...T[langue], ...T[langue].soldes, page: T[langue].page } : T[langue], site = d.site || SITES[langue], utm = `?utm_source=lettre&utm_medium=email&utm_campaign=${SOLDES ? `soldes-${auj}` : semaine()}`;
  const tous = d.univers.flatMap((u) => u.items).sort((a, b) => b.baisse - a.baisse), une = tous.slice(0, 2), vus = new Set(une.map((x) => x.slug));
  const blocs = d.univers.map((u) => ({ ...u, items: u.items.filter((x) => !vus.has(x.slug)).slice(0, 4) })).filter((u) => u.items.length);
  const aucun = blocs.map((u) => `"|${u.slug}|" in contact.RAYONS`).join(" or ") || "false";
  const html = `<!DOCTYPE html><html lang="${langue}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.nom)}</title></head>
<body style="margin:0;padding:0;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0d0d0d">
<div style="display:none;max-height:0;overflow:hidden">${esc(t.apercu)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%">
<tr><td style="padding:8px 6px 20px"><a href="${esc(site + "/" + utm)}" style="text-decoration:none;font-size:26px;font-weight:700;letter-spacing:-.02em"><span style="color:#0d0d0d">${t.logo[0]}</span><span style="color:#e8190c">${t.logo[1]}</span></a></td></tr>
<tr><td style="padding:0 6px 8px;font-size:16px;line-height:1.5;color:#5c5c63">${esc(t.intro)}</td></tr>
${SOLDES ? `<tr><td style="padding:12px 6px 4px"><a href="${esc(site + T[langue].soldes.page + utm)}" style="display:inline-block;padding:14px 24px;border-radius:99px;background:#e8190c;color:#ffffff;font-size:16px;font-weight:700;text-decoration:none">${esc(t.bouton)} →</a></td></tr>` : ""}
<tr><td style="padding:20px 6px 4px;font-size:22px;font-weight:700">${esc(t.une)}</td></tr>
<tr><td>${grille(une, t, utm)}</td></tr>
${blocs.map((u) => `<tr style="display:none"><td>{% if "|${u.slug}|" in contact.RAYONS %}</td></tr><tr><td style="padding:28px 6px 4px;font-size:22px;font-weight:700">${esc(u.nom)}</td></tr><tr><td>${grille(u.items, t, utm)}</td></tr><tr style="display:none"><td>{% endif %}</td></tr>`).join("\n")}
<tr style="display:none"><td>{% if not (${aucun}) %}</td></tr><tr><td style="padding:24px 6px 0;font-size:15px;line-height:1.5;color:#5c5c63">${esc(t.vide)}</td></tr><tr style="display:none"><td>{% endif %}</td></tr>
<tr><td style="padding:36px 6px 8px;font-size:13px;line-height:1.6;color:#5c5c63;border-top:1px solid #e4e4e7">${esc(t.pied)} <a href="${esc(site)}" style="color:#5c5c63">${esc(site.replace(/^https:\/\//, ""))}</a>.<br>
<a href="${esc(site + t.page)}" style="color:#0d0d0d">${esc(t.rayons)}</a> · <a href="{{ unsubscribe }}" style="color:#0d0d0d">${esc(t.desinscrire)}</a></td></tr>
</table></td></tr></table></body></html>`;
  return { html, sujet: une.length ? t.sujet(une[0], tous.length) : t.apercu, n: tous.length, apercu: t.apercu };
}
for (const langue of ["fr", "nl"]) {
  const cfg = LETTRE[langue];
  if (!cfg.liste && ESSAI !== "apercu") { console.log(`[lettre] ${langue} : pas de liste Brevo (config/lettre.mjs), rien à envoyer`); continue; }
  const d = await (await fetch(`${SITES[langue]}/api/lettre.json`, { signal: AbortSignal.timeout(30000) })).json();
  const { html, sujet, n, apercu } = composer(langue, d);
  if (!n) { console.log(`[lettre] ${langue} : aucune baisse cette semaine, pas d'envoi`); continue; }
  if (ESSAI === "apercu") { await fs.writeFile(`lettre-${langue}.html`, html); console.log(`[lettre] ${langue} : aperçu écrit (${n} baisses) — « ${sujet} »`); continue; }
  if (!KEY) { console.log("[lettre] BREVO_API_KEY manquante : rien n'est envoyé"); break; }
  if (!cfg.expediteur) { console.log(`[lettre] ${langue} : expéditeur manquant (config/lettre.mjs)`); continue; }
  // Attributs de contact de la lettre : créés au premier passage, ignorés ensuite.
  for (const a of ["RAYONS", "LANGUE"]) await brevo("POST", `/contacts/attributes/normal/${a}`, { type: "text" }).catch(() => {});
  // Vrai envoi seulement : une liste sans inscrit ferait échouer la campagne (400). Lecture ratée → on continue comme avant.
  if (!ESSAI) {
    const l = await brevo("GET", `/contacts/lists/${cfg.liste}`).catch(() => null);
    if (l && (l.totalSubscribers ?? l.uniqueSubscribers) === 0) { console.log(`[lettre] ${langue} : liste Brevo vide, pas d'envoi`); continue; }
  }
  // Une seule lettre par nom : l'horloge de secours puis le planificateur GitHub servent parfois le même horaire (deux envois le 17 décembre 2026).
  const nom = SOLDES ? `Lettre ${langue} soldes ${auj}` : `Lettre ${langue} ${semaine()}`;
  if (!ESSAI) {
    const l = await brevo("GET", "/emailCampaigns?type=classic&limit=100&sort=desc&excludeHtmlContent=true").catch((e) => { console.log(`::warning::[lettre] ${langue} : campagnes Brevo illisibles (${e.message}), envoi sans contrôle de doublon`); return null; });
    if (l?.campaigns?.some((x) => x.name === nom && ["sent", "queued", "in_process"].includes(x.status))) { console.log(`[lettre] ${langue} : « ${nom} » déjà partie, pas de second envoi`); continue; }
  }
  const c = await brevo("POST", "/emailCampaigns", { name: nom, subject: sujet, previewText: apercu, sender: { name: T[langue].nom, email: cfg.expediteur }, htmlContent: html, recipients: { listIds: [cfg.liste] } }).catch((e) => { if (/no contacts associated/.test(String(e))) return null; throw e; });
  if (!c) { console.log(`[lettre] ${langue} : aucun abonné dans la liste, pas d'envoi`); continue; }
  if (ESSAI) { await brevo("POST", `/emailCampaigns/${c.id}/sendTest`, { emailTo: [ESSAI] }); console.log(`[lettre] ${langue} : test envoyé (campagne ${c.id})`); continue; }
  await brevo("POST", `/emailCampaigns/${c.id}/sendNow`); console.log(`[lettre] ${langue} : campagne ${c.id} envoyée — « ${sujet} »`);
}
