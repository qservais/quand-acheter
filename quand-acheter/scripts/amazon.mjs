// Page exacte d'un produit chez Amazon.fr (API Creators), pour que le lien « Amazon.fr » d'une fiche mène au produit et non à une recherche.
// node scripts/amazon.mjs   — clés AMAZON_CLIENT_ID et AMAZON_CLIENT_SECRET (secrets du dépôt) ; sans clé, rien n'est fait.
// Seule la référence Amazon (ASIN) est gardée : data/amazon.json { code-barres sans zéros de tête: [ASIN ou null, jour de la recherche] }.
// Ni prix, ni nom, ni photo : les règles du programme interdisent de les garder plus de 24 heures et refusent le suivi de prix sans leur accord
// (https://partenaires.amazon.fr/help/operating/policies). Ne pas demander d'offres (offersV2) ici.
// Une page n'est retenue que si Amazon lui donne le code-barres de la fiche ; sinon la fiche garde son lien de recherche.
import path from "node:path";
import fs from "node:fs/promises";
import { ecrire, lire } from "./fichiers.mjs";
import { code, DATA, DIR, json, sleep, today } from "./garder.mjs";
import { MARCHANDS_FR } from "../config/marchands-fr.mjs";
import { SEULS_NL } from "../config/langues.mjs";

const SITE = "www.amazon.fr", TAG = MARCHANDS_FR.find((m) => m.id === "amazonfr").tag, RELIRE = 30; // jours avant de rechercher à nouveau un produit absent
const FICHIER = path.join(DATA, "amazon.json");

// ASIN du premier résultat qui porte ce code-barres (EAN ou UPC), sinon null.
export const asinDe = (reponse, ean) => (reponse?.searchResult?.items ?? []).find((x) => /^[A-Z0-9]{10}$/.test(x.asin ?? "")
  && ["eans", "upcs"].some((k) => (x.itemInfo?.externalIds?.[k]?.displayValues ?? []).some((e) => code(e) === code(ean))))?.asin ?? null;
// Codes-barres à chercher : fiches relevées depuis moins de 10 jours, d'abord les produits vendus par le plus de magasins (ceux que Google garde).
export function aChercher(fiches, offres, faits, jour) {
  const age = (d) => (Date.parse(jour) - Date.parse(d)) / 864e5;
  return fiches.filter((p) => /^\d{12,13}$/.test(p.gtin ?? "") && p.category !== "jeux-pc" && !SEULS_NL.has(p.merchant) && age(p.lastSeen) <= 10)
    .filter((p) => { const f = faits[code(p.gtin)]; return !f || (!f[0] && age(f[1]) >= RELIRE); })
    .map((p) => ({ ean: p.gtin.padStart(13, "0"), n: Object.values(offres[p.id] ?? {}).filter((o) => o.s).length }))
    .sort((a, b) => b.n - a.n).map((x) => x.ean);
}

async function main() {
  const { AMAZON_CLIENT_ID: ID, AMAZON_CLIENT_SECRET: SECRET } = process.env, FIN = Date.now() + Number(process.env.AMAZON_MINUTES || 120) * 6e4;
  if (!ID || !SECRET) { console.log("::warning::[amazon] pas de clé AMAZON_CLIENT_ID ou AMAZON_CLIENT_SECRET : rien à lire"); return; }
  let jeton = "", expire = 0;
  const poster = (url, corps, entetes = {}) => fetch(url, { method: "POST", headers: { "content-type": "application/json", ...entetes }, body: JSON.stringify(corps), signal: AbortSignal.timeout(30000) });
  async function connecter() {
    const r = await poster("https://api.amazon.co.uk/auth/o2/token", { grant_type: "client_credentials", client_id: ID, client_secret: SECRET, scope: "creatorsapi::default" });
    const x = await r.json().catch(() => ({}));
    if (!x.access_token) throw new Error(`connexion refusée (${r.status} ${x.error ?? ""})`);
    jeton = x.access_token; expire = Date.now() + (x.expires_in - 120) * 1000;
  }
  async function chercher(ean) {
    for (let essai = 0; ; essai++) {
      if (Date.now() > expire) await connecter();
      const r = await poster("https://creatorsapi.amazon/catalog/v1/searchItems", { keywords: ean, condition: "New", itemCount: 10, marketplace: SITE, partnerTag: TAG, resources: ["itemInfo.externalIds"] }, { authorization: `Bearer ${jeton}`, "x-marketplace": SITE });
      const x = await r.json().catch(() => ({}));
      if (r.ok || r.status === 404) return asinDe(x, ean); // aucun résultat : réponse vide ou 404 selon le cas
      if (essai < 3 && (r.status === 429 || r.status >= 500)) { await sleep(5000 * 2 ** essai); continue; }
      throw new Error(`${r.status} ${x.type ?? ""} ${x.reason ?? ""} ${x.message ?? ""}`.trim());
    }
  }
  const faits = await lire(FICHIER, {}), offres = (await lire(path.join(DATA, "offers.json"), { offers: {} })).offers;
  const fiches = (await Promise.all((await fs.readdir(DIR)).map((f) => json(path.join(DIR, f))))).filter(Boolean);
  const liste = aChercher(fiches, offres, faits, today);
  const garder = () => ecrire(FICHIER, `{\n${Object.entries(faits).sort(([a], [b]) => a.localeCompare(b)).map(([e, x]) => `${JSON.stringify(e)}:${JSON.stringify(x)}`).join(",\n")}\n}\n`);
  let lus = 0, trouves = 0, panne = null;
  for (const ean of liste) {
    if (Date.now() > FIN) break;
    const debut = Date.now();
    try { const a = await chercher(ean); faits[code(ean)] = [a, today]; lus++; if (a) trouves++; } catch (e) { panne = e; break; }
    if (lus % 500 === 0) await garder();
    await sleep(Math.max(0, 1100 - (Date.now() - debut))); // limite d'Amazon : un appel par seconde
  }
  if (lus) await garder();
  console.log(`[amazon] ${lus} produits cherchés, ${trouves} pages trouvées, ${liste.length - lus} restants`);
  if (panne) { console.log(`::error::[amazon] arrêt : ${panne.message}`); process.exitCode = 1; }
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname) await main();
