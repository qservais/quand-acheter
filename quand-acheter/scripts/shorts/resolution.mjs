// Crochet de résolution pour lancer src/lib en Node pur (types retirés par Node ≥ 22.18) : « @/… » vers src/,
// imports sans extension vers .ts / .tsx / .mjs. Utilisé par donnees.mjs seulement.
import { existsSync } from "node:fs";
import { pathToFileURL, fileURLToPath } from "node:url";
const SRC = fileURLToPath(new URL("../../src/", import.meta.url));
export async function resolve(spec, ctx, next) {
  let s = spec;
  if (s.startsWith("@/")) s = pathToFileURL(SRC + s.slice(2)).href;
  else if (s.startsWith(".") && ctx.parentURL) s = new URL(s, ctx.parentURL).href;
  if (!s.startsWith("file:")) return next(spec, ctx);
  const p = fileURLToPath(s);
  if (!existsSync(p) || !/\.[cm]?[jt]sx?$/.test(p)) for (const e of [".ts", ".tsx", ".mjs", "/index.ts"]) if (existsSync(p + e)) return next(pathToFileURL(p + e).href, ctx);
  return next(s, ctx);
}
