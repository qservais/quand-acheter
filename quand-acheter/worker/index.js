// Point d'entrée Cloudflare Workers (remplace Cloudflare Pages, limité à 20 000 fichiers).
// Les pages statiques (out/) sont servies directement par Cloudflare ; ce script ne reçoit que les adresses
// sans fichier : les fonctions de functions/ (mêmes fichiers que sous Pages) et, sinon, la page 404.
import * as alerte from "../functions/api/alerte.js";
import * as assistantIa from "../functions/api/assistant-ia.js";
import * as clic from "../functions/api/clic.js";
import * as bol from "../functions/api/bol.js";
import * as demande from "../functions/api/demande.js";
import * as newsletter from "../functions/api/newsletter.js";
import * as rappel from "../functions/api/rappel.js";
import * as usage from "../functions/api/usage.js";
import * as push from "../functions/api/push.js";
import * as pushLot from "../functions/api/push-lot.js";
import * as garde from "../functions/pilote/_middleware.js";
import * as pilote from "../functions/pilote/index.js";
import * as stats from "../functions/pilote/stats.js";
import * as admin from "../functions/pilote/admin.js";
import * as decision from "../functions/pilote/decision.js";
import * as ventesBol from "../functions/pilote/bol.js";
import * as usagePilote from "../functions/pilote/usage.js";
import * as daisycon from "../functions/pilote/daisycon.js";
import * as awinPilote from "../functions/pilote/awin.js";
import * as effinityPilote from "../functions/pilote/effinity.js";
import * as abonnesPilote from "../functions/pilote/abonnes.js";
import * as amazonPilote from "../functions/pilote/amazon.js";
import * as message from "../functions/pilote/message.js";
import retires from "./retires.json";

const ROUTES = { "/api/alerte": alerte, "/api/assistant-ia": assistantIa, "/api/clic": clic, "/api/bol": bol, "/api/demande": demande, "/api/newsletter": newsletter, "/api/rappel": rappel, "/api/usage": usage, "/api/push": push, "/api/push/lot": pushLot, "/pilote": pilote, "/pilote/stats": stats, "/pilote/admin": admin, "/pilote/awin": awinPilote, "/pilote/effinity": effinityPilote, "/pilote/abonnes": abonnesPilote, "/pilote/amazon": amazonPilote, "/pilote/decision": decision, "/pilote/bol": ventesBol, "/pilote/usage": usagePilote, "/pilote/daisycon": daisycon, "/pilote/message": message };
// Comme Pages Functions : onRequestGet, onRequestPost… sinon onRequest ; HEAD se sert du GET.
// Fiches retirées (worker/retires.json) : redirection permanente, dans la langue et la variante du site. Seules les adresses sans fichier arrivent ici.
// - slugs : les jeux PC Steam (Steam ne rémunère pas les liens) et leur ancien rayon, vers le rayon jeux vidéo ;
// - fiches : adresses de fiches qui n'existent plus (slug changé, fiche réunie à celle d'un autre magasin, fiche bol absente de la variante France).
//   Vanden Borre, retiré le 15 décembre 2026, est revenu le 21 : ses fiches de nouveau en ligne ne sont plus listées. Par site (be : quandacheter.com,
//   nl : wanneerkopen.com, france : exceptions de la variante /fr/, sinon be) : texte = adresse de la fiche du même produit, nombre = rang du rayon
//   dans rayons (rayonsNl pour wanneerkopen.com ; rayon vide : tous les produits).
const RETIRES = new Set(retires.slugs), F = retires.fiches ?? { be: {}, nl: {}, france: {}, rayons: [], rayonsNl: [] };
const retire = (p, env) => {
  const nl = env.LANGUE === "nl", fr = env.PAYS === "FR" ? "/fr" : "", rayon = nl ? "/beste-moment-om-te-kopen/videogames/" : `${fr}/meilleur-moment-pour-acheter/jeux-video/`;
  const m = p.match(/^(?:\/fr)?\/(?:produit|product)\/([^/]+)\/?$/);
  if (m && RETIRES.has(m[1])) return rayon;
  if (m) {
    const c = nl ? F.nl[m[1]] : (fr && m[1] in F.france ? F.france[m[1]] : F.be[m[1]]);
    if (typeof c === "string") return nl ? `/product/${c}/` : `${fr}/produit/${c}/`;
    if (typeof c === "number") { const r = (nl ? F.rayonsNl : F.rayons)[c]; return nl ? (r ? `/beste-moment-om-te-kopen/${r}/` : "/producten/") : r ? `${fr}/meilleur-moment-pour-acheter/${r}/` : `${fr}/produits/`; }
  }
  return /^(?:\/fr)?\/(?:meilleur-moment-pour-acheter\/jeux-pc|beste-moment-om-te-kopen\/pc-games)\/?$/.test(p) ? rayon : null;
};
const gestion = (m, mod) => mod[`onRequest${m[0]}${m.slice(1).toLowerCase()}`] ?? (m === "HEAD" ? mod.onRequestGet : undefined) ?? mod.onRequest;

// Fiche retirée : 301 gardé une heure seulement par le navigateur (sans Cache-Control, il peut le garder des mois), car une fiche peut revenir
// (Vanden Borre, retiré le 15 décembre 2026, est revenu le 21).
const CACHE_RETRAIT = "public, max-age=3600";
// Images de partage des fiches (og:image) : sur R2 depuis le 23 décembre 2026 (scripts/partage-r2.mjs), pour rester sous le plafond de fichiers
// de Workers. Image absente ou R2 en panne : celle de l'accueil, gardée peu de temps.
const IMAGE = /^\/(?:partage|delen)\/(produit-[^/]+\.png)$/;
async function image(nom, u, request, env) {
  const o = await env.PARTAGE.get(`${env.LANGUE === "nl" ? "nl" : "be"}/${nom}`).catch((e) => { console.error(JSON.stringify({ m: "partage", nom, e: String(e) })); return null; });
  const secours = o ? null : await env.ASSETS.fetch(new Request(new URL(u.pathname.replace(nom, "accueil.png"), u)));
  if (secours && secours.status !== 200) return new Response(null, { status: 404 });
  const h = { "Content-Type": "image/png", "Cache-Control": `public, max-age=${o ? 86400 : 600}`, "X-Content-Type-Options": "nosniff" }; if (o) h.ETag = o.httpEtag;
  return new Response(request.method === "HEAD" ? null : (o ?? secours).body, { headers: h });
}
async function repondre(request, env, ctx) {
    const u = new URL(request.url), chemin = u.pathname.replace(/\/+$/, "") || "/", mod = ROUTES[chemin];
    if (!mod) {
      const r = retire(u.pathname, env); if (r) return new Response(null, { status: 301, headers: { Location: new URL(r, u).href, "Cache-Control": CACHE_RETRAIT } });
      // Variante France : une jumelle fermée par un seuil (moins de 3 fiches livrables en France, src/lib/france.ts) mène à la page belge au lieu d'un 404.
      // /fr/quand-acheter/ps5/, que Google servait à la France depuis le 16/12/2026, répondait 404. En 302 : la jumelle peut rouvrir.
      const j = env.PAYS === "FR" && u.pathname.match(/^\/fr(\/(?:quand-acheter|comparer|produit)\/[a-z0-9-]+)\/?$/); if (j) return Response.redirect(new URL(`${j[1]}/`, u).href, 302);
      const img = u.pathname.match(IMAGE); if (img && env.PARTAGE && /^(GET|HEAD)$/.test(request.method)) return image(img[1], u, request, env);
      // Aucun fichier à cette adresse (wrangler.jsonc : pas de not_found_handling, sinon Cloudflare sert la page 404 sans appeler ce script,
      // et les redirections ci-dessus ne partent jamais) : notre page 404 (celle de /fr/ sur la variante France), avec le code 404.
      const rep = await env.ASSETS.fetch(request); if (rep.status !== 404) return rep;
      for (const f of [...(u.pathname.startsWith("/fr/") ? ["/fr/404"] : []), "/404"]) { const p404 = await env.ASSETS.fetch(new Request(new URL(f, u), { headers: request.headers })); if (p404.status === 200) return new Response(request.method === "HEAD" ? null : p404.body, { status: 404, headers: p404.headers }); }
      return rep;
    }
    const h = gestion(request.method, mod);
    const contexte = { request, env, params: {}, data: {}, waitUntil: (p) => ctx.waitUntil(p), passThroughOnException: () => {},
      next: async () => (h ? h(contexte) : new Response("Méthode non permise.", { status: 405, headers: { Allow: "GET, POST" } })) };
    return chemin.startsWith("/pilote") ? garde.onRequest(contexte) : contexte.next();
}

export default {
  // Une exception (fonction, garde du pilote, base D1, fichiers) laisse une trace dans les journaux Workers (wrangler.jsonc, observability)
  // au lieu d'une page d'erreur Cloudflare 1101 sans rien d'écrit.
  async fetch(request, env, ctx) {
    try { return await repondre(request, env, ctx); }
    catch (e) {
      console.error(JSON.stringify({ m: "worker", chemin: new URL(request.url).pathname, methode: request.method, e: String(e?.stack ?? e) }));
      return new Response("Erreur.", { status: 500, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
    }
  },
  // Déclencheur (wrangler.jsonc, « triggers ») : ventes bol lues par l'API de rapports, sur quandacheter.com seulement (ni wanneerkopen.com ni la variante France).
  async scheduled(event, env, ctx) {
    if (env.LANGUE !== "nl" && env.PAYS !== "FR") ctx.waitUntil(ventesBol.synchroBol(env));
  },
};
