// Contrôle de tous les liens sortants du catalogue, sans réseau et sans rien écrire (aucun lien payé n'est ouvert) : node scripts/audit-liens.mjs [--csv fichier]
// Pour chaque version (be, fr, nl), la page du magasin est calculée par les mêmes règles que le site (lienRemunere, offreFr, offreNl, urlDe), puis vérifiée :
//   autreCompte, autreAnnonceur  lien de suivi, mais pas à notre nom ou pas pour ce magasin
//   nonPaye  le lien n'est pas un lien de suivi · domaine  la page n'est pas chez ce magasin · recherche  ce n'est pas une page produit
//   langue   page française sur wanneerkopen.com, ou néerlandaise sur les versions françaises alors que le magasin a les deux · perime  prix de plus de 8 jours (offre non montrée)
// Magasins d'une seule langue : UNE_LANGUE, comptés à part (uneLangue). Une erreur grave (toutes sauf langue et perime) fait sortir avec le code 1.
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { MERCHANTS, PAS_EN_FRANCE, SEULS_FR, estRemunere, estSuivi, lienRemunere } from "../config/merchants.mjs";
import { enNeerlandais, offreFr, offreNl, urlDe } from "../config/langues.mjs";
export const UNE_LANGUE = new Set(["conrad", "tink", "valhalla", "joybuy", "costway"]);
// Nos identifiants chez chaque réseau : un lien bien formé mais au nom d'un autre compte ne rapporte rien.
export const ANNONCEURS_AWIN = { coolblue: "85165" };
export const notreCompte = (u) => { let q; try { q = new URL(u); } catch { return false; } const g = (k) => q.searchParams.get(k);
  if (q.hostname === "www.awin1.com") return (g("awinaffid") ?? g("r")) === "3171293"; if (q.hostname === "partner.bol.com") return g("s") === "1565503";
  if (q.pathname === "/c/") return g("wi") === "458049" && !!g("li"); if (q.hostname === "track.effiliation.com") return ["23355714", "23355711"].includes(g("id_compteur"));
  if (q.hostname === "www.amazon.fr") return g("tag") === "quandachete0c-21"; return q.hostname === "sovrn.co"; };
const HOTES = { lego: "www.lego.com" }, parId = new Map(MERCHANTS.map((m) => [m.id, m]));
const decode = (u) => { let x = u; for (let i = 0; i < 3; i++) try { const y = decodeURIComponent(x); if (y === x) break; x = y; } catch { break; } return x; };
export const langueDe = (u) => { const x = decode(u); return /[/_](?:nl)(?:-be)?\/|\/\/www\.alternate\.be|be_nl|\/nl-be\//.test(x) ? "nl" : /\/fr(?:-be)?\/|be_fr|\/\/fr\.|\/fr-be\//.test(x) ? "fr" : /\/\/brickworld\.be\//.test(x) ? "nl" : null; };
export function controler(id, page, version) {
  const m = parId.get(id), lien = lienRemunere(id, page), e = [];
  if (!estSuivi(lien)) e.push("nonPaye");
  else if (!notreCompte(lien)) e.push("autreCompte");
  const mid = m.awin && !/^d/.test(m.awin) ? m.awin : ANNONCEURS_AWIN[id]; if (mid && lien && /awin1/.test(lien) && new URL(lien).searchParams.get("awinmid") !== String(mid)) e.push("autreAnnonceur");
  const nu = decode(page), hote = (HOTES[id] ?? new URL(m.origin).hostname).replace(/^(www|fr)\./, "");
  if (!new RegExp(`https?://(?:[a-z]+\\.)?${hote.replace(/\./g, "\\.")}/`).test(nu)) e.push("domaine");
  if (/[?&](?:q|query|searchtext|search)=|\/(?:search|zoeken|recherche)(?:[/?]|$)/i.test(nu) || /^https?:\/\/[^/]+\/?(?:fr|nl)?\/?$/.test(nu)) e.push("recherche");
  const l = langueDe(page), v = version === "nl" ? "nl" : "fr";
  if (l && l !== v) e.push(UNE_LANGUE.has(id) ? "uneLangue" : "langue");
  return e;
}
export const ici = (id, version) => estRemunere(id) && (version === "fr" ? !PAS_EN_FRANCE.has(id) : !SEULS_FR.has(id));
export function auditer(produits, offres, nl, maintenant = Date.now()) {
  const r = {}, lignes = [], noter = (version, type, id, produit, page, date) => {
    const k = (r[version] ??= {}), c = (k[`${type}:${id}`] ??= { liens: 0, aJour: 0 }); c.liens++;
    const perime = maintenant - Date.parse(date) >= 8 * 864e5; if (perime) c.perime = (c.perime ?? 0) + 1; else c.aJour++;
    for (const e of controler(id, page, version)) { c[e] = (c[e] ?? 0) + 1; if (e !== "uneLangue") lignes.push([version, type, id, produit, e, perime ? "périmé" : "à jour", page]); }
  };
  for (const p of produits) for (const v of ["be", "fr", "nl"]) {
    if (!ici(p.merchant, v) || (v === "nl" && !enNeerlandais(p, nl))) continue;
    noter(v, "fiche", p.merchant, p.id, v === "nl" ? urlDe(p, nl) : offreFr(p.url), p.lastSeen);
    for (const [id, o] of Object.entries(offres[p.id] ?? {})) if (ici(id, v)) noter(v, "offre", id, p.id, v === "nl" ? offreNl(o.u, o.n) : offreFr(o.u), o.d);
  }
  return { r, lignes };
}
// Couverture par partenaire (pilote/metriques.mjs) : fiches et offres, à jour, en stock, et liens à revoir sur les trois versions.
export function couvertureParPartenaire(produits, offres, nl, maintenant = Date.now()) {
  const { r } = auditer(produits, offres, nl, maintenant), c = {}, jour = (d) => maintenant - Date.parse(d) < 8 * 864e5;
  const de = (id) => (c[id] ??= { fiches: 0, fichesAJour: 0, offres: 0, offresAJour: 0, offresEnStock: 0, liensARevoir: 0 });
  for (const p of produits) { if (estRemunere(p.merchant)) { const x = de(p.merchant); x.fiches++; if (jour(p.lastSeen)) x.fichesAJour++; }
    for (const [id, o] of Object.entries(offres[p.id] ?? {})) if (estRemunere(id)) { const x = de(id); x.offres++; if (jour(o.d)) { x.offresAJour++; if (o.s === 1) x.offresEnStock++; } } }
  for (const v of Object.values(r)) for (const [k, x] of Object.entries(v)) de(k.split(":")[1]).liensARevoir += (x.nonPaye ?? 0) + (x.domaine ?? 0) + (x.recherche ?? 0) + (x.langue ?? 0);
  return c;
}
export function lireCatalogue(data) {
  const J = (f) => JSON.parse(fs.readFileSync(path.join(data, f), "utf8"));
  return { produits: fs.readdirSync(path.join(data, "products")).filter((f) => f.endsWith(".json")).map((f) => J(path.join("products", f))), offres: J("offers.json").offers ?? {}, nl: J("nl.json") };
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { produits, offres, nl } = lireCatalogue(path.join(process.cwd(), "data")), { r, lignes } = auditer(produits, offres, nl);
  for (const [v, k] of Object.entries(r)) { console.log(`\n${v}`); console.table(k); }
  const i = process.argv.indexOf("--csv");
  if (i > 0) fs.writeFileSync(process.argv[i + 1], [["version", "type", "magasin", "produit", "erreur", "etat", "page"], ...lignes].map((l) => l.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n") + "\n");
  const graves = lignes.filter((l) => l[4] !== "langue").length; console.log(`\n${produits.length} fiches, ${graves} erreur(s) grave(s), ${lignes.length - graves} lien(s) dans l'autre langue`);
  if (graves) process.exitCode = 1;
}
