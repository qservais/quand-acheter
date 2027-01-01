// Liste des flux produits d'Effinity (lue par scripts/effinity.mjs), dans les deux versions de l'API.
// L'ancienne (apiv2.effiliation.com) s'arrêterait le 11 janvier 2027 : annonce lue dans le projet public open4goods (PR 3465 et 3466), pas chez Effinity.
// Tant qu'elle répond, elle fait foi et la nouvelle (api.effinity.fr/apiv3, même clé) est seulement comparée ; dès qu'elle ne répond plus, la nouvelle prend la suite.
// La documentation v3 ne dit pas quel champ porte l'adresse du flux : trackedLink d'après open4goods, sinon les autres noms plausibles.
// Le journal du dépôt est public : jamais une adresse de flux ni une valeur ici, des nombres et des noms de champs seulement.
const V2 = "https://apiv2.effiliation.com/apiv2", V3 = "https://api.effinity.fr/apiv3";
const hote = (u) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
const https = (u) => (typeof u === "string" && /^https:\/\//.test(u) ? u : "");

/** Flux v3 → la forme de la v2 : { id_affilieur, nomprogramme, url_affilieur, code, id_compteur }. */
export const depuisV3 = (x) => ({
  id_affilieur: x.merchantId ?? x.merchant?.id ?? null, nomprogramme: x.merchantName ?? x.merchant?.name ?? x.linkName ?? "",
  url_affilieur: x.merchantUrl ?? x.merchant?.url ?? "", id_compteur: null,
  code: https(x.trackedLink) || https(x.feedUrl) || https(x.downloadUrl) || https(x.url) || https(x.link),
});
/** Marchand d'un flux : numéro de l'annonceur, sinon adresse de son site (la v3 peut avoir d'autres numéros). */
export const marchandDuFlux = (f, marchands) => {
  const l = marchands.filter((m) => m.effinity && !m.disabled);
  return l.find((m) => String(m.effinity) === String(f.id_affilieur)) ?? l.find((m) => hote(m.origin) && hote(m.origin) === hote(f.url_affilieur));
};

async function lireJson(url, lire) {
  let t = "", etat = 0;
  try { const r = await lire(url, { signal: AbortSignal.timeout(60000) }); etat = r.status; t = await r.text(); } catch (e) { return { etat, erreur: e.name || "panne" }; }
  try { return { etat, j: JSON.parse(t) }; } catch { return { etat, erreur: "réponse illisible" }; }
}
async function listeV2(cle, lire) {
  const { etat, j, erreur } = await lireJson(`${V2}/productfeeds.json?filter=mines&key=${encodeURIComponent(cle)}`, lire);
  return Array.isArray(j?.feeds) ? { liste: j.feeds } : { erreur: `${etat} ${erreur ?? "sans liste"}` };
}
async function listeV3(cle, lire) {
  const bruts = [];
  for (let page = 1; page <= 20; page++) {
    const { etat, j, erreur } = await lireJson(`${V3}/${encodeURIComponent(cle)}/publisher/links/productfeeds?page=${page}&perPage=1000`, lire);
    const l = Array.isArray(j) ? j : [j?.data, j?.links, j?.items, j?.productfeeds].find(Array.isArray);
    // Une page manquante : liste incomplète, donc refusée en entier.
    if (!l) return { erreur: `${etat} ${erreur ?? `sans liste (champs : ${Object.keys(j ?? {}).join(", ")})`}` };
    bruts.push(...l); if (!l.length || page >= (Number(j.pagination?.lastPage) || 1)) break;
  }
  return { liste: bruts.map(depuisV3), champs: Object.keys(bruts[0] ?? {}) };
}

/** Flux du compte : { liste | null, version, journal: [lignes à afficher] }. */
export async function listeFlux(cle, marchands, lire = fetch) {
  const [v2, v3] = [await listeV2(cle, lire), await listeV3(cle, lire)], journal = [];
  const utiles = (r) => (r.liste ?? []).filter((f) => marchandDuFlux(f, marchands) && https(f.code)).length;
  journal.push(v3.liste ? `API v3 : ${v3.liste.length} flux, ${utiles(v3)} utilisables (v2 : ${v2.liste ? utiles(v2) : "aucune réponse"}) ; champs : ${v3.champs.join(", ")}` : `API v3 : pas de liste (${v3.erreur})`);
  if (v2.liste) {
    if (utiles(v3) < utiles(v2)) journal.push(`::warning::[effinity] la nouvelle API ne donne pas encore tous les flux de l'ancienne, annoncée arrêtée le 11/01/2027 (scripts/effinity-api.mjs)`);
    return { liste: v2.liste, version: 2, journal };
  }
  if (v3.liste) return { liste: v3.liste, version: 3, journal: [...journal, `ancienne API sans réponse (${v2.erreur}) : nouvelle API utilisée`] };
  return { liste: null, version: 0, journal: [...journal, `::warning::[effinity] liste des flux indisponible (v2 : ${v2.erreur} ; v3 : ${v3.erreur})`] };
}
