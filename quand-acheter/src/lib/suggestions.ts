// Suggestions d'après les fiches consultées sur cet appareil (lib/vus) : calculées dans le navigateur, une fois par page,
// pour la section « Pour vous » et la bannière de l'accueil. On ne télécharge que les petits fichiers des rayons concernés.
import { lire } from "./vus";
type Rayon = { nom: string; produits: [string, string, string, number, 0 | 1][]; baisses: [string, number, number][] };
export type Carte = { s: string; c: string; nom: string; img: string; prix: number; stock: boolean; rayon: string; tag?: string; avant?: number; pct?: number; baisse?: number };
export type Suggestions = { vus: Carte[]; baisses: Carte[] };
let attente: Promise<Suggestions | null> | null = null;
export const suggestions = () => (attente ??= calculer().catch(() => null));
async function calculer(): Promise<Suggestions | null> {
  const vus = lire(); if (!vus.length) return null;
  // Rayons pesés par la récence des visites ; les fiches affichées ont besoin de leur rayon.
  const poids = new Map<string, number>(); vus.forEach((v, i) => poids.set(v.c, (poids.get(v.c) ?? 0) + 1 / (1 + i)));
  const top = [...poids].sort((a, b) => b[1] - a[1]).map(([c]) => c), cats = [...new Set([...top.slice(0, 3), ...vus.slice(0, 8).map((v) => v.c)])].slice(0, 6);
  const rs = await Promise.all(cats.map((c) => fetch(`/api/rayon/${c}.json`).then((r) => (r.ok ? (r.json() as Promise<Rayon>) : null)).catch(() => null)));
  const par = new Map(cats.map((c, i) => [c, rs[i]])), fiche = new Map<string, [Rayon["produits"][number], string, string]>();
  rs.forEach((r, i) => r?.produits.forEach((x) => fiche.set(x[0], [x, r.nom, cats[i]])));
  const deja = new Set(vus.map((v) => v.s));
  const cartesVues = vus.slice(0, 8).flatMap((v): Carte[] => { const f = fiche.get(v.s); if (!f || !f[0][2]) return []; const [x, rayon, c] = f;
    const baisse = x[4] && v.p > 0 && x[3] < v.p - 0.5 ? Math.round((v.p - x[3]) * 100) / 100 : undefined;
    return [{ s: x[0], c, nom: x[1], img: x[2], prix: x[3], stock: !!x[4], rayon, baisse, avant: baisse ? v.p : undefined, tag: !x[4] ? "Indisponible" : baisse ? "Moins cher qu’à votre visite" : undefined }]; });
  // Une baisse de chaque rayon à tour de rôle, du rayon le plus consulté au moins consulté.
  const files = top.filter((c) => par.get(c)).map((c) => par.get(c)!.baisses.filter((b) => !deja.has(b[0]))), cartesBaisses: Carte[] = [];
  for (let i = 0; cartesBaisses.length < 10 && files.some((f) => f[i]); i++) for (const f of files) { const b = f[i], x = b && fiche.get(b[0]);
    if (x && x[0][2] && cartesBaisses.length < 10) cartesBaisses.push({ s: x[0][0], c: x[2], nom: x[0][1], img: x[0][2], prix: x[0][3], stock: true, rayon: x[1], avant: b[1], pct: b[2], tag: `−${b[2]} %` }); }
  return cartesVues.length || cartesBaisses.length ? { vus: cartesVues, baisses: cartesBaisses } : null;
}
