// Awin en direct pour la page pilote (protégée par _middleware.js) : clics, ventes et commissions par annonceur sur 30 jours,
// lus par le rapport « advertiser » de l'API Awin. Le jeton (secret AWIN_API_TOKEN, copié par « Secrets des Workers ») ne quitte pas le Worker.
// Si Awin échoue, la réponse d'erreur est gardée 5 min : Awin n'est rappelé qu'une fois toutes les 5 min au plus.
// Awin range chaque annonceur sous une seule région et n'en rend qu'une par appel : Joybuy (Benelux) et Simbye manquaient quand seule la Belgique était lue.
// La Belgique doit répondre ; une autre région muette est signalée (regionsMuettes), pas cachée.
const REGIONS = ["BE", "NL", "FR", "DE", "GB"];
const EDITEUR = 3171293, JOURS = 30, CACHE_S = 1800, CACHE_ERREUR_S = 300;
const H = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const json = (status, o) => new Response(JSON.stringify(o), { status, headers: H });
const r2 = (x) => Math.round((Number(x) || 0) * 100) / 100;

// Rapport par annonceur, toutes régions : { lignes (réponse brute d'Awin), regionsMuettes } ou { erreur } si la Belgique ne répond pas.
export async function rapportAwin(jetonAwin, debut, fin) {
  const reps = await Promise.all(REGIONS.map((region) => fetch(`https://api.awin.com/publishers/${EDITEUR}/reports/advertiser?startDate=${debut}&endDate=${fin}&region=${region}&timezone=UTC`,
    { headers: { Authorization: `Bearer ${jetonAwin}` } }).catch(() => null))), r = reps[0];
  if (!r?.ok) return { erreur: r ? `Awin ${r.status}` : "Awin injoignable" };
  const vus = new Map(), regionsMuettes = [];
  for (const [i, x] of reps.entries()) {
    const l = x?.ok ? await x.json().catch(() => null) : null;
    if (!Array.isArray(l)) { regionsMuettes.push(REGIONS[i]); continue; }
    for (const a of l) if (!vus.has(a.advertiserId)) vus.set(a.advertiserId, a); // un annonceur rendu par deux régions ne compte qu'une fois
  }
  return { lignes: [...vus.values()], regionsMuettes };
}

export async function onRequestGet({ request, env }) {
  if (!env.AWIN_API_TOKEN) return json(200, { configure: false });
  const frais = new URL(request.url).searchParams.has("frais"), c = caches.default, cle = new Request("https://cache.local/pilote/awin");
  if (!frais) { const hit = await c.match(cle); if (hit) return new Response(hit.body, { headers: H }); }
  const fin = new Date(), debut = new Date(fin.getTime() - (JOURS - 1) * 864e5), j = (d) => d.toISOString().slice(0, 10);
  const { lignes: brutes, regionsMuettes, erreur } = await rapportAwin(env.AWIN_API_TOKEN, j(debut), j(fin));
  if (erreur) {
    const err = new Response(JSON.stringify({ configure: true, erreur }), { headers: { ...H, "Cache-Control": `max-age=${CACHE_ERREUR_S}` } });
    await c.put(cle, err.clone()); return new Response(err.body, { headers: H });
  }
  const lignes = brutes.map((x) => ({ nom: String(x.advertiserName ?? x.advertiserId), clics: Number(x.clicks) || 0, ventes: Number(x.totalNo) || 0,
    enAttente: r2(x.pendingComm), acceptees: r2(x.confirmedComm), refusees: r2(x.declinedComm), commission: r2(x.totalComm), montant: r2(x.totalValue) }))
    .filter((x) => x.clics || x.ventes).sort((a, b) => b.commission - a.commission || b.clics - a.clics);
  const somme = (k) => r2(lignes.reduce((t, x) => t + x[k], 0));
  const o = { configure: true, maj: fin.toISOString(), debut: j(debut), fin: j(fin), clics: somme("clics"), ventes: somme("ventes"), commission: somme("commission"),
    enAttente: somme("enAttente"), acceptees: somme("acceptees"), refusees: somme("refusees"), parAnnonceur: lignes, regionsMuettes };
  const rep = new Response(JSON.stringify(o), { headers: { ...H, "Cache-Control": `max-age=${CACHE_S}` } });
  await c.put(cle, rep.clone()); return new Response(rep.body, { headers: H });
}
