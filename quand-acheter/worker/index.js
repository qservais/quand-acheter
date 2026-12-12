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
import * as abonnesPilote from "../functions/pilote/abonnes.js";
import * as amazonPilote from "../functions/pilote/amazon.js";
import * as message from "../functions/pilote/message.js";
import retires from "./retires.json";

const ROUTES = { "/api/alerte": alerte, "/api/assistant-ia": assistantIa, "/api/clic": clic, "/api/bol": bol, "/api/demande": demande, "/api/newsletter": newsletter, "/api/rappel": rappel, "/api/usage": usage, "/api/push": push, "/api/push/lot": pushLot, "/pilote": pilote, "/pilote/stats": stats, "/pilote/admin": admin, "/pilote/awin": awinPilote, "/pilote/abonnes": abonnesPilote, "/pilote/amazon": amazonPilote, "/pilote/decision": decision, "/pilote/bol": ventesBol, "/pilote/usage": usagePilote, "/pilote/daisycon": daisycon, "/pilote/message": message };
// Comme Pages Functions : onRequestGet, onRequestPost… sinon onRequest ; HEAD se sert du GET.
// Fiches retirées (worker/retires.json : les jeux PC Steam, qui ne rémunèrent pas les liens) et leur ancien rayon : redirection permanente
// vers le rayon jeux vidéo, dans la langue et la variante du site. Seules les adresses sans fichier arrivent ici.
const RETIRES = new Set(retires.slugs);
const retire = (p, env) => {
  const nl = env.LANGUE === "nl", fr = env.PAYS === "FR" ? "/fr" : "", rayon = nl ? "/beste-moment-om-te-kopen/videogames/" : `${fr}/meilleur-moment-pour-acheter/jeux-video/`;
  const m = p.match(/^(?:\/fr)?\/(?:produit|product)\/([^/]+)\/?$/);
  if (m && RETIRES.has(m[1])) return rayon;
  return /^(?:\/fr)?\/(?:meilleur-moment-pour-acheter\/jeux-pc|beste-moment-om-te-kopen\/pc-games)\/?$/.test(p) ? rayon : null;
};
const gestion = (m, mod) => mod[`onRequest${m[0]}${m.slice(1).toLowerCase()}`] ?? (m === "HEAD" ? mod.onRequestGet : undefined) ?? mod.onRequest;

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url), chemin = u.pathname.replace(/\/+$/, "") || "/", mod = ROUTES[chemin];
    if (!mod) { const r = retire(u.pathname, env); return r ? Response.redirect(new URL(r, u).href, 301) : env.ASSETS.fetch(request); }
    const h = gestion(request.method, mod);
    const contexte = { request, env, params: {}, data: {}, waitUntil: (p) => ctx.waitUntil(p), passThroughOnException: () => {},
      next: async () => (h ? h(contexte) : new Response("Méthode non permise.", { status: 405, headers: { Allow: "GET, POST" } })) };
    return chemin.startsWith("/pilote") ? garde.onRequest(contexte) : contexte.next();
  },
  // Déclencheur (wrangler.jsonc, « triggers ») : ventes bol lues par l'API de rapports, sur quandacheter.com seulement (ni wanneerkopen.com ni la variante France).
  async scheduled(event, env, ctx) {
    if (env.LANGUE !== "nl" && env.PAYS !== "FR") ctx.waitUntil(ventesBol.synchroBol(env));
  },
};
