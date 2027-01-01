import { readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { empreinte, fichesIndex } from "@/lib/index-lignes";
import type { Codes } from "@/lib/index-recherche";
export const dynamic = "force-static";
// Références du fabricant relevées sur les fiches techniques (data/specs), par code-barres.
function references() {
  const d = path.join(process.cwd(), "data", "specs"), m = new Map<string, string>(); let fs: string[] = []; try { fs = readdirSync(d).filter((f) => /^\d\d\.json$/.test(f)); } catch { return m; }
  for (const f of fs) for (const [k, v] of Object.entries(JSON.parse(readFileSync(path.join(d, f), "utf8")) as Record<string, { w?: { mpn?: string; mo?: string } }>)) { const r = v.w?.mpn ?? v.w?.mo; if (r) m.set(k.replace(/^0+/, ""), String(r)); }
  return m;
}
// Codes de la recherche (code-barres, référence exacte) : à part de l'index, chargés seulement quand la demande ressemble à un code.
export function GET() {
  const ref = references(), ps = fichesIndex(), ean = (g: string | null) => (g ?? "").replace(/\D/g, "").replace(/^0+/, "");
  return Response.json({ v: empreinte(), eans: ps.map((p) => ean(p.gtin)).join(), refs: ps.map((p) => (p.mpn ?? ref.get(ean(p.gtin)) ?? "").replace(/\|/g, " ").trim()).map((r) => r.length <= 40 && /\d/.test(r) ? r : "").join("|") } satisfies Codes);
}
