// Nom et prix par fiche, pour /api/bol : 64 petits paquets (même calcul que functions/api/bol.js).
import { live } from "@/lib/data";
import { bolJuste, sansBol } from "@/lib/market";
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => Array.from({ length: 64 }, (_, k) => ({ k: `${k}.json` }));
const paquet = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h % 64; };
let tous: Map<number, unknown[][]> | null = null;
export async function GET(_: Request, { params }: { params: Promise<{ k: string }> }) {
  tous ??= live().filter((p) => !sansBol(p.category)).reduce((m, p) => { const k = paquet(p.slug); m.set(k, [...(m.get(k) ?? []), [p.slug, p.gtin && bolJuste(p.gtin) ? [p.name, p.history.at(-1)!.p, p.gtin] : [p.name, p.history.at(-1)!.p]]]); return m; }, new Map<number, unknown[][]>());
  return Response.json(Object.fromEntries((tous.get(Number.parseInt((await params).k)) ?? []) as [string, unknown][]));
}
