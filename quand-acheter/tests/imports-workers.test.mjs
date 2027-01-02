// Les Workers de la France et du site néerlandais sont construits depuis une copie (scripts/france.mjs, scripts/nl.mjs) qui ne prend que certains dossiers.
// Le 2/01/2027, un import vers pilote/ a bloqué leur dépôt alors que la Belgique passait.
import test from "node:test"; import assert from "node:assert/strict"; import { existsSync, readdirSync, readFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const R = fileURLToPath(new URL("..", import.meta.url));
test("chaque import des Workers reste dans un dossier copié pour les trois sites", () => {
  const copies = ["nl.mjs", "france.mjs"].map((f) => { const m = readFileSync(path.join(R, "scripts", f), "utf8").match(/!\/\^\((src\|[^)]*)\)\$\/\.test/); assert.ok(m, f); return m[1].replaceAll("\\", "").split("|"); });
  const vus = []; for (const d of ["functions", "worker"]) for (const f of readdirSync(path.join(R, d), { recursive: true })) { if (!/\.m?js$/.test(f)) continue; const ici = path.join(R, d, f);
    for (const [, i] of readFileSync(ici, "utf8").matchAll(/(?:from|import)\s*\(?\s*["'](\.[^"']+)["']/g)) { const c = path.join(path.dirname(ici), i), r = path.relative(R, c); vus.push(r);
      assert.ok(existsSync(c), `${d}/${f} : ${i} absent`); for (const l of copies) assert.ok(l.includes(r.split(path.sep)[0]), `${d}/${f} importe ${r}, non copié pour tous les sites`); } }
  assert.ok(vus.length > 10);
});
