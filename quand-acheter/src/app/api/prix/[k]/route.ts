// Prix du jour en 64 petits paquets (config/prix.mjs) : le navigateur ne charge que ceux des produits suivis,
// les alertes (e-mail, notifications) les lisent tous. Entrée : adresse → [prix, en stock, vraie baisse en %, rayon].
import { live, withVerdict } from "@/lib/data";
import { best } from "@/lib/offers";
import { off } from "@/lib/collections";
import { PAQUETS, paquet, type Entree } from "../../../../../config/prix.mjs";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Array.from({ length: PAQUETS }, (_, k) => ({ k: `${k}.json` }));
let tous: Map<number, [string, Entree][]> | null = null;
export async function GET(_: Request, { params }: { params: Promise<{ k: string }> }) {
  tous ??= live().map(withVerdict).reduce((m, p) => { const o = best(p), b = off(p), k = paquet(p.slug);
    m.set(k, [...(m.get(k) ?? []), [p.slug, [o.stock ? o.price : p.v.current, o.stock ? 1 : 0, b >= 0.05 ? Math.round(b * 100) : 0, p.category]]]); return m; }, new Map<number, [string, Entree][]>());
  return Response.json(Object.fromEntries(tous.get(Number.parseInt((await params).k)) ?? []));
}
