// Alertes de baisse de prix : POST /api/alerte { email, produits: [{ s: "tv-oled-lg-c4", p: 1299 }], retour: "/produit/…/" }.
// L'adresse reste chez Brevo, dans la liste des alertes, avec l'attribut ALERTES « |slug:prix:AAAA-MM|… » (config/alertes.mjs).
// Chaque jour, scripts/alertes.mjs compare aux prix publiés et n'écrit qu'en cas de vraie baisse. Rien n'est gardé de notre côté.
// Première alerte d'une adresse : confirmation par e-mail (double opt-in). Ensuite, les produits s'ajoutent directement.
// La réponse est la même dans les deux cas : elle ne dit pas si une adresse est déjà connue.
// Désinscription sans adresse dans le lien : ?stop=<id Brevo>.<signature> (tout) ou ?retirer=<id>.<produit>.<signature> (un produit).
// GET montre une page avec un bouton ; seul le POST agit (une messagerie qui ouvre le lien ne désinscrit personne).
// Le POST « List-Unsubscribe=One-Click » (RFC 8058) des messageries arrive sur la même adresse : signature exigée, pas d'Origin.
import { LETTRE } from "../../config/lettre.mjs";
import { SLUG, mois, lire, fusionner, ecrire, verifier, texteStop, texteRetirer } from "../../config/alertes.mjs";
const MAX_OCTETS = 6000, MAX_IP = 10, MAX_PRODUITS = 20;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'", "Referrer-Policy": "no-referrer" };
const rep = (status, body) => new Response(JSON.stringify(body), { status, headers: H });
const EMAIL = /^[^\s@<>()[\]\\,;:"]{1,64}@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;
const config = (env) => { const langue = env.LANGUE === "nl" ? "nl" : "fr"; return { langue, cfg: LETTRE[langue].alerte ?? {} }; };
const brevo = (env, path, init = {}) => fetch(`https://api.brevo.com/v3${path}`, { ...init, headers: { "api-key": env.BREVO_API_KEY, "Content-Type": "application/json", Accept: "application/json" } });
// Compteur par adresse IP (empreinte de l'heure, jamais l'adresse elle-même), dans le cache Cloudflare : une heure.
async function tropDeDemandes(request) {
  const ip = request.headers.get("CF-Connecting-IP") ?? "", heure = new Date().toISOString().slice(0, 13);
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`alerte|${heure}|${ip}`)), h = [...new Uint8Array(b)].slice(0, 12).map((x) => x.toString(16).padStart(2, "0")).join("");
  const k = new Request(`${new URL(request.url).origin}/api/alerte-ip/${h}`), n = Number(await (await caches.default.match(k))?.text()) || 0;
  if (n >= MAX_IP) return true;
  await caches.default.put(k, new Response(String(n + 1), { headers: { "Cache-Control": "public, max-age=3600" } })); return false;
}
// Mesure agrégée (jour, site, événement) dans D1, sans rien sur la personne. Une erreur ici ne gêne jamais la requête.
let table = false;
async function compter(env, request, evenement) {
  try {
    const db = env.CLICS; if (!db) return;
    if (!table) { await db.prepare("CREATE TABLE IF NOT EXISTS fidelite (jour TEXT NOT NULL, site TEXT NOT NULL, evenement TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 0, PRIMARY KEY (jour, site, evenement))").run(); table = true; }
    await db.prepare("INSERT INTO fidelite (jour, site, evenement, n) VALUES (?, ?, ?, 1) ON CONFLICT (jour, site, evenement) DO UPDATE SET n = n + 1")
      .bind(new Date().toISOString().slice(0, 10), new URL(request.url).hostname.replace(/^www\./, ""), evenement).run();
  } catch (e) { console.error("fidelite", String(e).slice(0, 160)); }
}

// Page de désinscription : textes fixes (rien de la requête n'y est recopié), CSP stricte, pas d'indexation.
const P = {
  fr: { nom: "QuandAcheter", logo: ["quand", "acheter"], accueil: "Retour au site",
    stop: ["Arrêter les alertes de prix", "Vous ne recevrez plus aucune alerte de baisse de prix. Les autres e-mails que vous avez demandés (lettre du jeudi, rappels) ne changent pas.", "Arrêter les alertes"],
    retirer: ["Ne plus suivre ce produit", "Vous ne recevrez plus d’alerte pour ce produit. Vos autres alertes continuent.", "Ne plus suivre ce produit"],
    stopFait: ["C’est fait", "Vous ne recevrez plus d’alertes de prix."], retirerFait: ["C’est fait", "Ce produit n’est plus suivi."],
    invalide: ["Lien non valide", "Ce lien ne fonctionne pas. Pour arrêter les alertes, utilisez le lien en bas du dernier e-mail reçu."],
    erreur: ["Un problème est survenu", "Rien n’a été modifié. Réessayez dans quelques minutes."] },
  nl: { nom: "WanneerKopen", logo: ["wanneer", "kopen"], accueil: "Terug naar de site",
    stop: ["Prijsalerts stopzetten", "Je ontvangt geen prijsalerts meer. Andere e-mails die je hebt aangevraagd (nieuwsbrief, herinneringen) blijven zoals ze zijn.", "Prijsalerts stopzetten"],
    retirer: ["Dit product niet meer volgen", "Je ontvangt geen prijsalert meer voor dit product. Je andere alerts blijven lopen.", "Niet meer volgen"],
    stopFait: ["Klaar", "Je ontvangt geen prijsalerts meer."], retirerFait: ["Klaar", "Dit product wordt niet meer gevolgd."],
    invalide: ["Ongeldige link", "Deze link werkt niet. Gebruik de link onderaan de laatste e-mail om de prijsalerts stop te zetten."],
    erreur: ["Er ging iets mis", "Er is niets gewijzigd. Probeer het over enkele minuten opnieuw."] },
};
const CSS = "body{margin:0;padding:48px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Helvetica,Arial,sans-serif;color:#0d0d0d;background:#fff}main{max-width:460px;margin:0 auto}.logo{font-size:24px;font-weight:700;letter-spacing:-.02em;margin:0 0 32px;color:#0d0d0d}.logo b{color:#e8190c}h1{font-size:24px;margin:0 0 12px}p{font-size:16px;line-height:1.5;color:#5c5c63;margin:0 0 24px}button{font:inherit;font-weight:600;padding:14px 26px;border:0;border-radius:99px;background:#0d0d0d;color:#fff;cursor:pointer}a{color:#0d0d0d}";
let hashCss;
async function page(langue, status, [titre, texte, bouton]) {
  hashCss ??= btoa(String.fromCharCode(...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(CSS)))));
  const t = P[langue];
  const corps = `<!DOCTYPE html><html lang="${langue}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex,nofollow"><title>${titre} · ${t.nom}</title><style>${CSS}</style></head>
<body><main><p class="logo">${t.logo[0]}<b>${t.logo[1]}</b></p><h1>${titre}</h1><p>${texte}</p>${bouton ? `<form method="post"><input type="hidden" name="confirmer" value="1"><button type="submit">${bouton}</button></form>` : `<p><a href="/">${t.accueil}</a></p>`}</main></body></html>`;
  return new Response(corps, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff", "X-Robots-Tag": "noindex, nofollow", "Referrer-Policy": "no-referrer",
    "Content-Security-Policy": `default-src 'none'; style-src 'sha256-${hashCss}'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'` } });
}
// Lien de désinscription : null s'il n'y en a pas, { type: "invalide" } si la signature ne correspond pas.
async function lien(u, env, langue) {
  const stop = u.searchParams.get("stop"), retirer = u.searchParams.get("retirer");
  if (stop !== null) { const m = /^(\d{1,12})\.([\w-]{22})$/.exec(stop); return m && await verifier(env.BREVO_API_KEY, texteStop(langue, m[1]), m[2]) ? { type: "stop", id: m[1] } : { type: "invalide" }; }
  if (retirer !== null) { const m = /^(\d{1,12})\.([a-z0-9-]{3,160})\.([\w-]{22})$/.exec(retirer); return m && await verifier(env.BREVO_API_KEY, texteRetirer(langue, m[1], m[2]), m[3]) ? { type: "retirer", id: m[1], slug: m[2] } : { type: "invalide" }; }
  return null;
}
// Désinscription (POST signé) : retire le contact de la liste des alertes et vide ALERTES, ou retire un seul produit.
// Un contact introuvable compte comme fait : la page ne dit jamais rien de plus que « c'est fait ».
async function desinscrire(request, env, l) {
  const { langue, cfg } = config(env), c = `/contacts/${l.id}?identifierType=contact_id`;
  const g = await brevo(env, c);
  if (g.status !== 404) {
    if (!g.ok) { console.error("brevo alerte stop", g.status); return page(langue, 502, P[langue].erreur); }
    const x = await g.json(), dans = (x.listIds ?? []).includes(cfg.liste);
    const reste = l.type === "retirer" ? lire(x.attributes?.ALERTES).filter((a) => a.s !== l.slug) : [];
    const r = await brevo(env, c, { method: "PUT", body: JSON.stringify({ attributes: { ALERTES: ecrire(reste) }, ...(!reste.length && dans ? { unlinkListIds: [cfg.liste] } : {}) }) });
    if (!r.ok) { console.error("brevo alerte stop", r.status); return page(langue, 502, P[langue].erreur); }
  }
  if (l.type === "stop") await compter(env, request, "alerte-arret");
  return page(langue, 200, P[langue][l.type === "stop" ? "stopFait" : "retirerFait"]);
}

export async function onRequestGet({ request, env }) {
  try {
    const { langue, cfg } = config(env), u = new URL(request.url);
    if (!u.searchParams.has("stop") && !u.searchParams.has("retirer")) return new Response(JSON.stringify({ etat: "methode" }), { status: 405, headers: { ...H, Allow: "POST" } });
    if (!env.BREVO_API_KEY || !cfg.liste) return page(langue, 503, P[langue].erreur);
    const l = await lien(u, env, langue);
    return l.type === "invalide" ? page(langue, 400, P[langue].invalide) : page(langue, 200, P[langue][l.type]);
  } catch (e) { console.error("alerte", String(e).slice(0, 160)); return page(config(env).langue, 500, P[config(env).langue].erreur); }
}

export async function onRequestPost({ request, env }) {
  const { langue, cfg } = config(env), u = new URL(request.url);
  // Désinscription : depuis notre page ou une messagerie (One-Click), sans contrôle d'Origin mais avec signature.
  if (u.searchParams.has("stop") || u.searchParams.has("retirer")) {
    try {
      if (!env.BREVO_API_KEY || !cfg.liste) return page(langue, 503, P[langue].erreur);
      const l = await lien(u, env, langue);
      return l.type === "invalide" ? page(langue, 400, P[langue].invalide) : desinscrire(request, env, l);
    } catch (e) { console.error("alerte stop", String(e).slice(0, 160)); return page(langue, 500, P[langue].erreur); }
  }
  try {
    if (!env.BREVO_API_KEY || !cfg.liste || !cfg.modele) return rep(503, { etat: "ferme" });
    if (request.headers.get("Origin") !== u.origin) return rep(403, { etat: "origine" });
    const site = request.headers.get("Sec-Fetch-Site"); if (site && site !== "same-origin") return rep(403, { etat: "origine" });
    if (!/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return rep(415, { etat: "format" });
    if (Number(request.headers.get("Content-Length") ?? 0) > MAX_OCTETS) return rep(413, { etat: "taille" });
    const txt = await request.text(); if (txt.length > MAX_OCTETS) return rep(413, { etat: "taille" });
    let b; try { b = JSON.parse(txt); } catch { return rep(400, { etat: "format" }); }
    if (!b || typeof b !== "object" || Array.isArray(b)) return rep(400, { etat: "format" });
    if (b.site) return rep(200, { etat: "ok" }); // champ piège rempli : robot (même réponse qu'un succès)
    const email = String(b.email ?? "").trim().toLowerCase(), retour = String(b.retour ?? "/");
    if (email.length > 254 || !EMAIL.test(email)) return rep(400, { etat: "email" });
    // retour : un chemin du site seulement (jamais « //autre-site »), recollé derrière notre propre origine.
    if (!Array.isArray(b.produits) || b.produits.length < 1 || b.produits.length > MAX_PRODUITS || !/^\/(?!\/)[a-z0-9/-]{0,300}$/.test(retour)) return rep(400, { etat: "format" });
    const m = mois(), nouveaux = [];
    for (const x of b.produits) {
      const s = String(x?.s ?? ""), p = x?.p;
      if (!SLUG.test(s) || typeof p !== "number" || !Number.isFinite(p) || p <= 0 || p >= 100000 || Math.round(p * 100) < 1) return rep(400, { etat: "format" });
      nouveaux.push({ s, p: Math.round(p * 100) / 100, m, e: false });
    }
    if (await tropDeDemandes(request)) return rep(429, { etat: "limite" });
    // Produits déjà suivis par cette adresse : les nouveaux s'y ajoutent (le plus récent gagne, 20 au plus).
    const g = await brevo(env, `/contacts/${encodeURIComponent(email)}`);
    let avant = "", inscrit = false;
    if (g.ok) { const c = await g.json(); avant = String(c.attributes?.ALERTES ?? ""); inscrit = (c.listIds ?? []).includes(cfg.liste) && !c.emailBlacklisted; }
    else if (g.status !== 404) { console.error("brevo contact", g.status); return rep(502, { etat: "brevo" }); }
    const ALERTES = ecrire(fusionner(lire(avant), nouveaux));
    const r = inscrit
      ? await brevo(env, `/contacts/${encodeURIComponent(email)}`, { method: "PUT", body: JSON.stringify({ attributes: { ALERTES } }) })
      : await brevo(env, "/contacts/doubleOptinConfirmation", { method: "POST", body: JSON.stringify({ email, attributes: { ALERTES }, includeListIds: [cfg.liste], templateId: cfg.modele, redirectionUrl: `${u.origin}${retour}?alerte=confirme` }) });
    if (!r.ok) { console.error("brevo alerte", r.status); return rep(502, { etat: "brevo" }); }
    await compter(env, request, "alerte-demande");
    return rep(200, { etat: "ok" });
  } catch (e) { console.error("alerte", String(e).slice(0, 160)); return rep(500, { etat: "erreur" }); }
}
