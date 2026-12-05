import type { Cap, Cartouche, Genre, Teinte } from "./lire";
import type { Format } from "./memoire";
// Repère visuel du rayon : une petite cartouche par cartouche de la boîte, dans sa couleur d'impression,
// remplie selon la capacité (standard, XL, XXL), comme les niveaux d'encre de l'imprimante.
export const NOMS: Record<Teinte, string> = { K: "Noir", PK: "Noir photo", C: "Cyan", M: "Magenta", Y: "Jaune", CMY: "Trois couleurs", G: "Gris", R: "Rouge" };
export const CAP: Record<Cap, string> = { std: "Standard", xl: "XL", xxl: "XXL" };
const NIVEAU: Record<Cap, number> = { std: 0.5, xl: 0.78, xxl: 1 };
const W = 9, H = 15, E = 3;
// Ce que dit le nom, en mots : « Noir, trois couleurs », « Noir ×2, cyan… ».
export const contenu = (c: Pick<Cartouche, "teintes">) => { const m = new Map<Teinte, number>(); for (const t of c.teintes) m.set(t, (m.get(t) ?? 0) + 1);
  return [...m].map(([t, k], i) => `${i ? NOMS[t].toLowerCase() : NOMS[t]}${k > 1 ? ` ×${k}` : ""}`).join(", "); };
function Une({ t, x, cap, genre }: { t: Teinte; x: number; cap: Cap; genre: Genre }) {
  const fiole = genre === "bouteille", top = fiole ? 5 : 1, h = H + 1 - top, n = (h - 2) * NIVEAU[cap], y = top + h - 1 - n;
  const bandes = t === "CMY" ? (["C", "M", "Y"] as const).map((c, i) => <rect key={c} className={`ec-${c}`} x={x + 1 + i * ((W - 2) / 3)} y={y} width={(W - 2) / 3} height={n} />) : <rect className={`ec-${t}`} x={x + 1} y={y} width={W - 2} height={n} />;
  return <g>{fiole && <rect className="ec-v" x={x + 2.5} y={1} width={4} height={4} rx={1} />}<rect className="ec-v" x={x + 0.5} y={top - 0.5} width={W - 1} height={h} rx={2} />{bandes}<rect className="ec-o" x={x + 0.5} y={top - 0.5} width={W - 1} height={h} rx={2} /></g>;
}
// Le dessin seul (sans texte) : sert sur la carte, sur la fiche et dans la légende.
export function Cartouches({ c, max = 5 }: { c: Pick<Cartouche, "teintes" | "cap" | "genre">; max?: number }) {
  const l = c.teintes.slice(0, max), w = l.length * (W + E) - E;
  return <svg className="ec-svg" viewBox={`0 0 ${w} ${H + 1}`} width={w} height={H + 1} aria-hidden="true" focusable="false">{l.map((t, i) => <Une key={i} t={t} x={i * (W + E)} cap={c.cap} genre={c.genre} />)}</svg>;
}
// Pastille posée sur la photo : les cartouches de la boîte et la capacité si elle n'est pas standard.
export function Puce({ c }: { c: Cartouche }) {
  if (!c.teintes.length) return null;
  const dit = `${c.n > 1 ? `${c.n} cartouches : ` : ""}${contenu(c)}${c.cap !== "std" ? `, ${CAP[c.cap]}` : ""}`;
  return <span className="ec-pu" role="img" aria-label={dit}><Cartouches c={c} />{c.cap !== "std" && <b aria-hidden="true">{CAP[c.cap]}</b>}</span>;
}
// Cartes mémoire : le format en pictogramme et la capacité.
const FORMES: Record<Format, string> = {
  microsd: "M2 1.5h6.5v3.2l1.5 1.3v8.5H2z",
  sd: "M1.5 1.5h7l2.5 2.5v10.5h-9.5z",
  usb: "M3.5 1.5h5v4h-5zM1.5 5.5h9v8a1.5 1.5 0 0 1-1.5 1.5h-6a1.5 1.5 0 0 1-1.5-1.5z",
};
export const FORMATS: Record<Format, string> = { microsd: "microSD", sd: "Carte SD", usb: "Clé USB" };
export function PuceGo({ format, go }: { format: Format; go: string }) {
  return <span className="ec-pu ec-go" role="img" aria-label={`${FORMATS[format]}, ${go}`}><svg className="ec-svg" viewBox="0 0 12 16" width={12} height={16} aria-hidden="true" focusable="false"><path className="ec-f" d={FORMES[format]} /></svg><b aria-hidden="true">{go}</b></span>;
}
