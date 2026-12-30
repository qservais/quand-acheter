"use client";
import { useRef, useState } from "react";
// Tri du tableau « Prix par modèle » : déplace les groupes déjà dans la page (une ligne sans prix ou sans historique comparable reste en bas).
export default function TriModeles() {
  const [k, set] = useState(""), ordre = useRef<HTMLElement[] | null>(null);
  const tri = (c: string) => {
    const t = document.querySelector<HTMLTableElement>("#qa-table"); if (!t) return;
    const l = (ordre.current ??= [...t.tBodies]), v = (b: HTMLElement) => { const x = b.dataset[c]; return x ? Number(x) : Infinity; };
    const n = c === k ? "" : c;
    t.append(...(n ? [...l].sort((a, b) => v(a) === v(b) ? 0 : v(a) - v(b)) : l)); set(n); };
  return <div className="qa-tri" role="group" aria-label="Trier les modèles">
    <button type="button" aria-pressed={k === "p"} onClick={() => tri("p")}>Moins cher</button>
    <button type="button" aria-pressed={k === "g"} onClick={() => tri("g")}>Plus proche de son plus bas</button></div>;
}
