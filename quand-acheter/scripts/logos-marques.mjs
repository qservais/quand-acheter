// Fabrique src/lib/logos-marques.ts : le logo Simple Icons (CC0) de chaque marque du catalogue qui en a un.
// À relancer quand de nouvelles marques arrivent : node scripts/logos-marques.mjs
import fs from "node:fs";
import * as si from "simple-icons";
const slugify = (t) => t.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[’']/g, "-").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const net = (t) => slugify(t).replace(/-/g, "");
// Noms trompeurs : même nom, autre entreprise.
const ECARTES = new Set(["peugeot", "sage"]); // moulins Peugeot et Sage (Breville) : le logo trouvé est celui de l’automobile et du logiciel
const icones = new Map(Object.values(si).filter((x) => x?.path).map((x) => [net(x.title), x]));
const d = "data/products/", n = new Map();
for (const f of fs.readdirSync(d)) { const b = JSON.parse(fs.readFileSync(d + f, "utf8")).brand?.trim(); if (b) n.set(slugify(b), (n.get(slugify(b)) ?? 0) + 1); }
// Une couleur trop claire disparaît sur fond blanc : on prend alors l'encre.
const clair = (h) => { const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255); return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6; };
// Boîte du tracé (points de contrôle compris, arcs approchés par des points de l'ellipse) : sert à recadrer les logos en lettres, plus larges que hauts.
const boite = (d) => {
  const t = d.match(/[a-zA-Z]|-?(?:\d*\.\d+|\d+\.?)(?:e-?\d+)?/g); let i = 0, c = "", x = 0, y = 0, x0 = 0, y0 = 0; const X = [], Y = [];
  const n = () => parseFloat(t[i++]), fl = () => { const s = t[i]; if (s.length > 1) { t[i] = s.slice(1); return +s[0]; } i++; return +s; }, pt = (a, b) => { X.push(a); Y.push(b); };
  const arc = (x1, y1, rx, ry, phi, fa, fs, x2, y2) => { // centre de l'ellipse (SVG, annexe F.6), puis points de l'arc tous les 5°
    if (!rx || !ry) return pt(x2, y2); rx = Math.abs(rx); ry = Math.abs(ry); const f = (phi * Math.PI) / 180, co = Math.cos(f), si_ = Math.sin(f);
    const dx = (x1 - x2) / 2, dy = (y1 - y2) / 2, xp = co * dx + si_ * dy, yp = -si_ * dx + co * dy; const l = (xp * xp) / (rx * rx) + (yp * yp) / (ry * ry); if (l > 1) { rx *= Math.sqrt(l); ry *= Math.sqrt(l); }
    const num = rx * rx * ry * ry - rx * rx * yp * yp - ry * ry * xp * xp, k = (fa === fs ? -1 : 1) * Math.sqrt(Math.max(0, num / (rx * rx * yp * yp + ry * ry * xp * xp)));
    const cxp = (k * rx * yp) / ry, cyp = (-k * ry * xp) / rx, cx = co * cxp - si_ * cyp + (x1 + x2) / 2, cy = si_ * cxp + co * cyp + (y1 + y2) / 2;
    const ang = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy); const a1 = ang(1, 0, (xp - cxp) / rx, (yp - cyp) / ry); let da = ang((xp - cxp) / rx, (yp - cyp) / ry, (-xp - cxp) / rx, (-yp - cyp) / ry);
    if (!fs && da > 0) da -= 2 * Math.PI; if (fs && da < 0) da += 2 * Math.PI; const m = Math.max(2, Math.ceil(Math.abs(da) / (Math.PI / 36)));
    for (let j = 0; j <= m; j++) { const a = a1 + (da * j) / m; pt(cx + rx * Math.cos(a) * co - ry * Math.sin(a) * si_, cy + rx * Math.cos(a) * si_ + ry * Math.sin(a) * co); } };
  while (i < t.length) {
    if (/[a-zA-Z]/.test(t[i])) c = t[i++]; const r = c === c.toLowerCase(), C = c.toUpperCase(), bx = r ? x : 0, by = r ? y : 0;
    if (C === "Z") { x = x0; y = y0; continue; }
    if (C === "H") { x = n() + (r ? x : 0); pt(x, y); continue; } if (C === "V") { y = n() + (r ? y : 0); pt(x, y); continue; }
    if (C === "A") { const [rx, ry, f, fa, fs] = [n(), n(), n(), fl(), fl()], nx = n() + bx, ny = n() + by; arc(x, y, rx, ry, f, fa, fs, nx, ny); x = nx; y = ny; continue; }
    const k = { M: 1, L: 1, T: 1, Q: 2, S: 2, C: 3 }[C]; for (let j = 0; j < k; j++) { const a = n() + bx, b = n() + by; pt(a, b); if (j === k - 1) { x = a; y = b; } }
    if (C === "M") { x0 = x; y0 = y; c = r ? "l" : "L"; }
  }
  const r2 = (v) => Math.round(v * 100) / 100; return [Math.min(...X), Math.min(...Y), Math.max(...X) - Math.min(...X), Math.max(...Y) - Math.min(...Y)].map(r2);
};
// Un logo en lettres (Samsung, Sony…) est recadré sur son tracé pour s'afficher en largeur ; un logo carré garde son cadre 24×24.
const large = (d) => { const b = boite(d); return b[2] / b[3] >= 1.6 ? b.join(" ") : "0 0 24 24"; };
const out = {};
for (const [slug, k] of [...n].sort()) { if (k < 4 || ECARTES.has(slug)) continue; const x = icones.get(slug.replace(/-/g, "")); if (x) out[slug] = { d: x.path, hex: clair(x.hex) ? "1d1d1f" : x.hex, t: x.title, v: large(x.path) }; }
const lignes = Object.entries(out).map(([s, x]) => `  ${JSON.stringify(s)}: { d: ${JSON.stringify(x.d)}, hex: "${x.hex}", v: "${x.v}" }, // ${x.t}`);
fs.writeFileSync("src/lib/logos-marques.ts", `// Logos des marques (tracé SVG monochrome, couleur de la marque et cadre serré du tracé), par slug de page marque. Source : Simple Icons (CC0).\n// Fichier fabriqué par scripts/logos-marques.mjs : ne pas modifier à la main.\nexport const LOGOS_MARQUES: Record<string, { d: string; hex: string; v: string }> = {\n${lignes.join("\n")}\n};\n`);
console.log(`${Object.keys(out).length} logos sur ${[...n].filter(([, k]) => k >= 4).length} marques`); console.log(Object.values(out).map((x) => x.t).join(", "));
