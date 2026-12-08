// Prix du jour des produits suivis, dans le navigateur : on ne télécharge que les paquets (/api/prix/<k>.json, ~30 Ko)
// qui contiennent ces produits, gardés 15 minutes dans l'onglet (sessionStorage). Personne ne suit rien : aucun téléchargement.
// Rien n'est envoyé : ce sont des fichiers publics, les mêmes pour tout le monde.
import { aSignaler, paquet, type Entree } from "../../config/prix.mjs";
import { reference, type Suivi } from "./suivi";
export type { Entree };
type Paquet = Record<string, Entree>;
const DUREE = 15 * 60 * 1000, CLE = "qa-prix-", enCours = new Map<number, Promise<Paquet>>();
const entreeOk = (e: unknown): e is Entree => Array.isArray(e) && typeof e[0] === "number" && (e[1] === 0 || e[1] === 1) && typeof e[2] === "number" && typeof e[3] === "string";
function lireCache(k: number): Paquet | null {
  try { const c = JSON.parse(sessionStorage.getItem(CLE + k) ?? "null"); return c && typeof c.t === "number" && Date.now() - c.t < DUREE && c.d && typeof c.d === "object" ? c.d : null; } catch { return null; }
}
function charger(k: number): Promise<Paquet> {
  const c = lireCache(k); if (c) return Promise.resolve(c);
  let p = enCours.get(k);
  if (!p) {
    p = fetch(`/api/prix/${k}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(String(r.status))))).then((d: Paquet) => {
      try { sessionStorage.setItem(CLE + k, JSON.stringify({ t: Date.now(), d })); } catch {} return d;
    }).finally(() => enCours.delete(k));
    enCours.set(k, p);
  }
  return p;
}
// Prix du jour pour ces adresses (celles qu'on ne trouve pas sont absentes). Un paquet qui ne charge pas est ignoré.
export async function prix(slugs: readonly string[]): Promise<Map<string, Entree>> {
  const m = new Map<string, Entree>(); if (!slugs.length) return m;
  const ks = [...new Set(slugs.map(paquet))], ps = await Promise.all(ks.map((k) => charger(k).catch(() => null)));
  const tous = Object.assign({}, ...ps.filter(Boolean)) as Paquet;
  for (const s of slugs) { const e = tous[s]; if (entreeOk(e)) m.set(s, e); }
  return m;
}
// Baisse « non lue » : vraie baisse sous le prix de référence (prix au suivi ou dernier prix vu, le plus bas des deux).
export const nouvelle = (x: Suivi, e: Entree | undefined) => aSignaler(reference(x), e);
export const nouvelles = (l: readonly Suivi[], m: ReadonlyMap<string, Entree>) => l.filter((x) => nouvelle(x, m.get(x.s)));
// Prix du jour seul (pour marquerVus).
export const prixDuJour = (m: ReadonlyMap<string, Entree>) => new Map([...m].map(([s, e]) => [s, e[0]]));
