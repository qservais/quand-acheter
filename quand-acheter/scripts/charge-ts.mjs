// Lit les règles du site (src/lib/*.ts, *.tsx) depuis un script Node, sans construire le site : node --import ./scripts/charge-ts.mjs <script>
// « @/… » et les imports sans extension sont résolus depuis le dossier courant (le site belge, .france ou .nl).
import { register } from "node:module";
const crochets = `
import { existsSync, readFileSync } from "node:fs"; import { fileURLToPath, pathToFileURL } from "node:url"; import path from "node:path"; import { createRequire } from "node:module";
const ts = createRequire(${JSON.stringify(import.meta.url)})("typescript");
export async function resolve(s, c, suite) {
  if (s.startsWith("@/")) s = pathToFileURL(path.join(process.cwd(), "src", s.slice(2))).href;
  if (/^(\\.|file:)/.test(s) && !/\\.(mjs|js|json|ts|tsx|css)$/.test(s)) for (const e of [".ts", ".tsx", "/index.ts"]) { const u = new URL(s + e, c.parentURL); if (existsSync(fileURLToPath(u))) return suite(u.href, c); }
  return suite(s, c);
}
export async function load(u, c, suite) {
  if (!/\\.tsx?$/.test(u)) return suite(u, c);
  return { format: "module", shortCircuit: true, source: ts.transpileModule(readFileSync(fileURLToPath(u), "utf8"), { fileName: fileURLToPath(u), compilerOptions: { module: "ESNext", target: "ES2023", jsx: "react-jsx", resolveJsonModule: true } }).outputText };
}`;
register("data:text/javascript," + encodeURIComponent(crochets), import.meta.url);
