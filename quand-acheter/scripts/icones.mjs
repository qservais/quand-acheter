// Assemble config/icons.mjs en un seul fichier, mis en cache une fois pour tout le site.
import fs from "node:fs";
import { ICONS } from "../config/icons.mjs";
const C = "transform-box:fill-box;transform-origin:center;";
const M = { draw: () => "stroke-dasharray:1;stroke-dashoffset:calc(1 - var(--t,1))", spin: (o) => `${at(o)}transform:rotate(calc(var(--t,1)*360deg))`, swing: (o) => `${at(o)}transform:rotate(calc(var(--b,0)*13deg))`, up: () => `${C}transform:translateY(calc(var(--b,0)*-2.500px))`, right: () => `${C}transform:translateX(calc(var(--b,0)*2.500px))`, pop: () => `${C}transform:scale(calc(1 + var(--b,0)*.18))`, blink: () => "opacity:calc(1 - var(--b,0)*.75)" };
function at(o) { return o ? `transform-box:view-box;transform-origin:${o};` : C; }
const sym = ([id, [base, acc]]) => `<symbol id="${id}" viewBox="0 0 32 32">${base.map((d) => `<path d="${d}"/>`).join("")}${acc.map(([d, m, o]) => `<path d="${d}"${m === "draw" ? ' pathLength="1"' : ""} style="stroke:var(--ic2,#e8190c);${M[m](o).replaceAll(".500px", ".5px")}"/>`).join("")}</symbol>`;
const out = `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(ICONS).map(sym).join("")}</svg>\n`.replace(/(\d)\.(\d)00(?=\D)/g, "$1.$2");
fs.writeFileSync(new URL("../public/icones.svg", import.meta.url), out); console.log(`${Object.keys(ICONS).length} icônes, ${out.length} octets`);
