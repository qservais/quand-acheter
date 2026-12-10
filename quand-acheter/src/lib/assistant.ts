// Assistant d'achat : les données d'un rayon pour le moteur sans IA (besoin-tout.ts), calculées à la publication.
// Seulement des offres en stock chez un marchand partenaire (lien affilié), jamais Amazon ; les prix viennent de nos relevés.
import { byCategory, category, inStock, navCategories, withVerdict } from "./data";
import { offers } from "./offers";
import { chefs, groupe } from "./variantes";
import { facing } from "./facings";
import { etiquettes } from "./facings/types";
import { verdictMois } from "./verdict-mois";
import type { Face, ItemT } from "./besoin-tout";

export type ItemA = ItemT & { u: string; v: string };
export type RayonA = { s: string; n: string; mois: { bon: boolean; texte: string } | null; why: string; bas: number; total: number; items: ItemA[]; faces: Face[]; marques: string[] };

const sans = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
const affilie = (p: Parameters<typeof offers>[0]) => offers(p).find((o) => o.stock && o.aff && !/amazon/i.test(o.id + o.url));

export function rayonA(slug: string): RayonA | null {
  const c = category(slug); if (!c) return null;
  const f = facing(slug), ps = byCategory(slug).map(withVerdict).filter(inStock);
  const cartes = f?.rang ? chefs(ps, f.rang) : chefs(ps);
  const faces = (f?.reperes?.(slug) ?? []).map((r) => ({ id: r.id, nom: r.nom, opts: r.opts.filter((o) => cartes.filter((p) => o.t(p.name, p)).length >= 3).map(({ v, l }) => ({ v, l })) })).filter((r) => r.opts.length > 1);
  const ok = new Set(faces.flatMap((r) => r.opts.map((o) => `${r.id}:${o.v}`))), gs = new Map<unknown, number>();
  const items: ItemA[] = [];
  for (const p of ps) {
    const o = affilie(p); if (!o || items.length >= 300) continue;
    const hi = Math.max(0, ...p.history.map((h) => h.p));
    items.push({ s: p.slug, n: p.name, i: (p.image ?? "").replace("/500x500/", "/300x300/"), p: o.price, m: o.name, u: o.url, v: p.v.label, bas: p.v.tone === "good", b: p.brand ?? "",
      f: f ? etiquettes(f, slug, { ...p, id: `${p.id}~seul` }).split(" ").filter((k) => ok.has(k)) : [], d: hi ? Math.round((o.price / hi - 1) * 1000) : 0, r: items.length,
      g: (() => { const k = groupe(p) ?? p.id; if (!gs.has(k)) gs.set(k, gs.size); return gs.get(k)!; })() });
  }
  if (items.length < 3) return null;
  const marques = [...new Set(items.map((i) => i.b).filter(Boolean))];
  return { s: slug, n: c.name, mois: verdictMois(c.bestMonths), why: c.why, bas: items.filter((i) => i.bas).length, total: items.length, items, faces, marques };
}

// Pour reconnaître le rayon dans la phrase du visiteur : son nom, ses filtres, ses marques et les mots fréquents des noms de ses produits.
export function rayonsA() {
  return navCategories.map((c) => rayonA(c.slug)).filter((r): r is RayonA => !!r).map((r) => {
    const n = new Map<string, number>();
    for (const i of r.items) for (const w of new Set(sans(i.n).split(/[^a-z0-9]+/))) if (w.length >= 4 && !/^\d+$/.test(w)) n.set(w, (n.get(w) ?? 0) + 1);
    const freq = [...n].filter(([, k]) => k >= Math.max(2, r.items.length * 0.04)).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([w]) => w);
    const propres = [r.n, c1(r.s), ...r.faces.flatMap((f) => f.opts.map((o) => o.l))].flatMap((t) => sans(t).split(/[^a-z0-9]+/)).filter((w) => w.length >= 3);
    return { s: r.s, n: r.n, nom: [...new Set(propres)], mots: freq, marques: r.marques.map(sans) };
  });
}
const c1 = (slug: string) => category(slug)?.one ?? "";
