"use client";
import { useState } from "react";
// Budget maximum sur /baisses/ : masque les cartes trop chères et les rayons vides, ouvre les suites repliées. Sans JavaScript, tout reste affiché.
const PALIERS = [50, 100, 250, 500, 1000];
export default function FiltreBaisses() {
  const [max, set] = useState(0), [n, setN] = useState<number | null>(null);
  const choisir = (v: number) => { set(v); const vus = new Set<string>();
    document.querySelectorAll<HTMLElement>(".bx-s").forEach((s) => { let k = 0;
      s.querySelectorAll<HTMLElement>(".deal").forEach((d) => { const ok = !v || Number(d.dataset.p) <= v; d.hidden = !ok; if (ok) { k++; vus.add(d.querySelector("a")?.getAttribute("href") ?? ""); } });
      s.hidden = !k; s.querySelectorAll("details").forEach((d) => { d.open = v > 0; }); });
    setN(v ? vus.size : null); };
  return <div className="bx-f"><label>Budget <select value={max} onChange={(e) => choisir(Number(e.target.value))}><option value={0}>Tous</option>{PALIERS.map((p) => <option key={p} value={p}>{`Jusqu’à ${p} €`}</option>)}</select></label><p className="muted" role="status">{n === null ? "" : n ? `${n} produit${n > 1 ? "s" : ""}` : "Aucune baisse dans ce budget."}</p></div>;
}
