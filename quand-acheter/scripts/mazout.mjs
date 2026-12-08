// Prix maximum officiel du mazout de chauffage (gasoil chauffage H0/H7), publié chaque jour par le SPF Économie.
// Source : be.STAT (Statbel / SPF Économie), données ouvertes sans compte, licence CC BY 4.0. Écrit data/mazout.json.
// La vue quotidienne ne couvre que 365 jours : les jours déjà connus sont gardés, l'historique s'allonge de lui-même.
import fs from "node:fs";
import path from "node:path";
const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), ".."), FICHIER = path.join(RACINE, "data", "mazout.json");
const VUE = (id) => `https://bestat.economie.fgov.be/bestat/api/views/${id}/result/CSV`;
const JOURS = "939c67bb-39fa-4f49-9d05-c446187bef1d", ANNEES = "74d181b1-7074-4c9f-9a71-85303980d41f";
const MOIS = { JAN: "01", FEB: "02", MAR: "03", APR: "04", MAY: "05", JUN: "06", JUL: "07", AUG: "08", SEP: "09", OCT: "10", NOV: "11", DEC: "12" };
const csv = (t) => t.trim().split(/\r?\n/).map((l) => { const o = []; let x = "", q = false;
  for (let i = 0; i < l.length; i++) { const c = l[i]; if (q) { if (c === '"' && l[i + 1] === '"') { x += '"'; i++; } else if (c === '"') q = false; else x += c; } else if (c === '"') q = true; else if (c === ",") { o.push(x); x = ""; } else x += c; }
  o.push(x); return o.map((s) => s.trim()); });
const jour = (s) => { const m = s.match(/^(\d{2})([A-Z]{3})(\d{2})$/); return m && MOIS[m[2]] ? `20${m[3]}-${MOIS[m[2]]}-${m[1]}` : null; };
// Le serveur coupe parfois une connexion : trois essais, espacés.
async function lire(id) { for (let k = 1; ; k++) { try { const r = await fetch(VUE(id), { signal: AbortSignal.timeout(60000) }); if (!r.ok) throw new Error(`${id} : HTTP ${r.status}`); return csv(await r.text()); } catch (e) { if (k === 3) throw e; await new Promise((f) => setTimeout(f, 8000 * k)); } } }
// « Gasoil chauffage (H0/H7) (moins de 2000 l) » : le tarif affiché par le SPF. L'ancienne série « Gasoil Diesel Chauffage » a les mêmes prix et remonte à 2019.
const serie = (nom, taille) => /chauffage/i.test(nom) && !/pompe/i.test(nom) && (taille === "petit" ? /moins de 2000/i : /partir de 2000/i).test(nom);
let ancien = {}; try { ancien = JSON.parse(fs.readFileSync(FICHIER, "utf8")); } catch {}
try {
  const l = await lire(JOURS), t = l[0].findIndex((x) => /^Produit$/i.test(x)), j = l[0].findIndex((x) => /^Jour$/i.test(x)), p = l[0].length - 1;
  if (t < 0 || j < 0) throw new Error(`colonnes inattendues : ${l[0].join(" | ")}`);
  const prendre = (taille) => { const m = new Map((ancien[taille] ?? []).map(([d, v]) => [d, v]));
    // H0/H7 d'abord ; l'autre nom ne complète que les jours manquants.
    for (const h0 of [false, true]) for (const r of l.slice(1)) { const d = jour(r[j]), v = Number(r[p]); if (d && v > 0.2 && v < 5 && serie(r[t], taille) && /H0\/H7/.test(r[t]) === h0) m.set(d, Math.round(v * 1000) / 1000); }
    return [...m].sort((a, b) => a[0].localeCompare(b[0])); };
  const petit = prendre("petit"), grand = prendre("grand");
  if (petit.length < 30) throw new Error(`seulement ${petit.length} jours lus`);
  let annees = ancien.annees ?? [];
  try { const a = await lire(ANNEES), ta = a[0].findIndex((x) => /^Produit$/i.test(x)), ya = a[0].findIndex((x) => /^Ann/i.test(x));
    const v = a.slice(1).filter((r) => /Gasoil Diesel Chauffage/i.test(r[ta]) && /moins de 2000/i.test(r[ta]) && Number(r.at(-1)) > 0).map((r) => [r[ya], Number(r.at(-1))]);
    if (v.length) annees = v.sort((x, y) => x[0].localeCompare(y[0])); } catch (e) { console.log(`[mazout] moyennes annuelles : ${String(e).slice(0, 160)}`); }
  const sortie = { source: "SPF Économie, Statbel (be.STAT), licence CC BY 4.0", url: "https://economie.fgov.be/fr/themes/energie/prix-de-lenergie/prix-maximum-des-produits/tarif-officiel-des-produits", lu: new Date().toISOString(), petit, grand, annees };
  const avant = JSON.stringify({ ...ancien, lu: "" }), apres = JSON.stringify({ ...sortie, lu: "" });
  if (avant === apres) console.log(`[mazout] rien de neuf (dernier prix : ${petit.at(-1).join(" ")})`);
  else { fs.writeFileSync(FICHIER, JSON.stringify(sortie) + "\n"); console.log(`[mazout] ${petit.length} jours, dernier prix ${petit.at(-1)[1]} €/L le ${petit.at(-1)[0]}`); }
} catch (e) { console.log(`[mazout] relevé impossible, données gardées : ${String(e).slice(0, 300)}`); }
