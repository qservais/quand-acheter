// Retire les fichiers de navigation interne de Next (*.txt) : le site n'utilise que des liens classiques.
import fs from "node:fs";
import path from "node:path";
let n = 0; const keep = /^(robots|llms|llms-full|[0-9a-f]{32})\.txt$/;
const walk = (d, root) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const f = path.join(d, e.name); if (e.isDirectory()) walk(f, false); else if (e.name.endsWith(".txt") && !(root && keep.test(e.name)) && !d.includes("_next") && !d.endsWith(".well-known")) { fs.unlinkSync(f); n++; } } };
walk("out", true); console.log(`${n} fichiers internes retirés`);
