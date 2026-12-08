// Point d'entrée Cloudflare Workers (remplace Cloudflare Pages, limité à 20 000 fichiers).
// Les pages statiques (out/) sont servies directement par Cloudflare ; ce script ne reçoit que les adresses
// sans fichier : les fonctions de functions/ (mêmes fichiers que sous Pages) et, sinon, la page 404.
import * as clic from "../functions/api/clic.js";
import * as bol from "../functions/api/bol.js";
import * as demande from "../functions/api/demande.js";
import * as newsletter from "../functions/api/newsletter.js";
import * as rappel from "../functions/api/rappel.js";
import * as usage from "../functions/api/usage.js";
import * as push from "../functions/api/push.js";
import { envoiPush } from "../functions/push/envoi.js";
import * as garde from "../functions/pilote/_middleware.js";
import * as pilote from "../functions/pilote/index.js";
import * as stats from "../functions/pilote/stats.js";
import * as decision from "../functions/pilote/decision.js";
import * as ventesBol from "../functions/pilote/bol.js";
import * as usagePilote from "../functions/pilote/usage.js";
import * as daisycon from "../functions/pilote/daisycon.js";
import * as message from "../functions/pilote/message.js";

const ROUTES = { "/api/clic": clic, "/api/bol": bol, "/api/demande": demande, "/api/newsletter": newsletter, "/api/rappel": rappel, "/api/usage": usage, "/api/push": push, "/pilote": pilote, "/pilote/stats": stats, "/pilote/decision": decision, "/pilote/bol": ventesBol, "/pilote/usage": usagePilote, "/pilote/daisycon": daisycon, "/pilote/message": message };
// Comme Pages Functions : onRequestGet, onRequestPost… sinon onRequest ; HEAD se sert du GET.
const gestion = (m, mod) => mod[`onRequest${m[0]}${m.slice(1).toLowerCase()}`] ?? (m === "HEAD" ? mod.onRequestGet : undefined) ?? mod.onRequest;

export default {
  async fetch(request, env, ctx) {
    const u = new URL(request.url), chemin = u.pathname.replace(/\/+$/, "") || "/", mod = ROUTES[chemin];
    if (!mod) return env.ASSETS.fetch(request);
    const h = gestion(request.method, mod);
    const contexte = { request, env, params: {}, data: {}, waitUntil: (p) => ctx.waitUntil(p), passThroughOnException: () => {},
      next: async () => (h ? h(contexte) : new Response("Méthode non permise.", { status: 405, headers: { Allow: "GET, POST" } })) };
    return chemin.startsWith("/pilote") ? garde.onRequest(contexte) : contexte.next();
  },
  // Déclencheurs (wrangler.jsonc, « triggers »), sur quandacheter.com seulement : à 7 h 30 UTC, notifications de baisse
  // pour les deux sites (functions/push/envoi.js) ; aux autres heures, ventes bol lues par l'API de rapports.
  async scheduled(event, env, ctx) {
    if (env.LANGUE === "nl") return;
    ctx.waitUntil(event.cron === "30 7 * * *" ? envoiPush(env) : ventesBol.synchroBol(env));
  },
};
