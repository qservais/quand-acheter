import { eur, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import type { P } from "../types";
import { lire, type Cartouche } from "./lire";
import { capacite, memoire } from "./memoire";
import { Cartouches } from "./pastilles";
// Bloc au-dessus de la liste : ce qui fait économiser, mesuré avec les prix du jour.
type Ligne = { p: P; c: Cartouche; prix: number; tot: number; ecart: number };
const meme = (a: string[], b: string[]) => a.length === b.length && a.every((k) => b.includes(k));
const enStock = (p: Product) => { const b = best(p); return b.stock ? b.price : null; };
// Chaque pack comparé aux mêmes cartouches d'origine achetées une à une (même série, même capacité, en stock).
export function comparer(ps: P[]): { packs: Ligne[]; compat: Ligne[] } {
  const seules = ps.map((p) => ({ p, c: lire(p.name, p.brand), prix: enStock(p) })).filter((x) => x.prix !== null && x.c.n === 1 && x.c.teintes.length === 1 && !x.c.compatible);
  const l: Ligne[] = [];
  for (const p of ps) {
    const c = lire(p.name, p.brand), prix = enStock(p);
    // Un pack avec du papier photo ne contient pas que des cartouches : on ne le compare pas.
    if (prix === null || /paper|papier|\+ ?\d+ ?P\b/i.test(p.name) || c.n < 2 || c.n !== c.teintes.length || new Set(c.teintes).size !== c.teintes.length) continue;
    let tot = 0;
    for (const t of c.teintes) {
      const s = seules.filter((x) => x.c.teintes[0] === t && x.c.cap === c.cap && x.c.genre === c.genre && meme(x.c.series, c.series)).sort((a, b) => a.prix! - b.prix!)[0];
      if (!s) { tot = 0; break; } tot += s.prix!;
    }
    if (tot) l.push({ p, c, prix, tot, ecart: prix / tot - 1 });
  }
  l.sort((a, b) => a.ecart - b.ecart);
  const orig = l.filter((x) => !x.c.compatible), plus = orig.filter((x) => x.ecart > 0.005);
  return { packs: [...orig.filter((x) => x.ecart <= 0.005).slice(0, 6 - Math.min(2, plus.length)), ...plus.slice(-2)], compat: l.filter((x) => x.c.compatible).slice(0, 4) };
}
const pc = (x: number) => `${x < 0 ? "−" : "+"}${Math.abs(Math.round(x * 100))} %`;
function Liste({ l }: { l: Ligne[] }) {
  return <ul className="ec-l">{l.map((x) => <li key={x.p.id}><a href={`/produit/${x.p.slug}/`}><Cartouches c={x.c} /><span className="ec-nm">{x.p.name}</span><span className="ec-px">{eur(x.prix)}<small>au lieu de {eur(x.tot)}</small></span><b className={x.ecart <= 0.005 ? "ec-bas" : "ec-haut"}>{pc(x.ecart)}</b></a></li>)}</ul>;
}
// Toutes les références suivies, par marque : chacune ouvre la recherche, qui couvre aussi ce que la liste du rayon ne montre pas.
const MARQUES = ["HP", "Canon", "Epson", "Brother", "Samsung"];
function Index({ ps }: { ps: P[] }) {
  const m = new Map<string, Set<string>>();
  for (const p of ps) for (const r of lire(p.name, p.brand).refs) { const b = r.split(" ")[0]; m.set(b, (m.get(b) ?? new Set()).add(r)); }
  const l = [...m].sort((a, b) => (MARQUES.indexOf(a[0]) + 10) % 10 - (MARQUES.indexOf(b[0]) + 10) % 10), n = l.reduce((t, [, x]) => t + x.size, 0);
  if (n < 10) return null;
  return <details className="ec-ix"><summary>Les {n} références suivies, par marque</summary>
    {l.map(([b, x]) => <div key={b}><b>{b}</b><ul>{[...x].sort((a, c) => a.localeCompare(c, "fr", { numeric: true })).map((r) => <li key={r}><a href={`/produits/?q=${encodeURIComponent(r.replace(/^Epson (\d\d)$/, "Epson T$1"))}`}>{r.slice(b.length + 1)}</a></li>)}</ul></div>)}</details>;
}
export function HautEncre({ ps }: { ps: P[] }) {
  const { packs, compat } = comparer(ps), plus = packs.filter((x) => x.ecart > 0.005);
  if (!packs.length && !compat.length) return null;
  return (<section className="ec-h" aria-labelledby="ec-h1">
    {packs.length > 0 && <div><h2 id="ec-h1">Le pack ou les cartouches à l’unité{" "}?</h2>
      <p className="ec-d">Le prix du pack comparé aux mêmes cartouches achetées une à une, aux prix d’aujourd’hui.{plus.length > 0 && <> Le pack n’est pas toujours gagnant{" "}: il coûte plus cher pour {plus.map((x) => x.c.ref).join(", ")}.</>}</p>
      <Liste l={packs} /></div>}
    {compat.length > 0 && <div><h2 id={packs.length ? undefined : "ec-h1"}>Compatible ou d’origine{" "}?</h2>
      <p className="ec-d">Les packs compatibles comparés aux cartouches d’origine de même capacité. Le nombre de pages imprimées n’est pas indiqué par les marchands{" "}: il n’est pas comparé.</p>
      <Liste l={compat} /></div>}
    <p className="ec-lg"><span>Sur les photos, une cartouche dessinée par cartouche dans la boîte, remplie selon la capacité{" "}:</span>
      {(["std", "xl", "xxl"] as const).map((cap) => <span key={cap} className="ec-lgi"><Cartouches c={{ teintes: ["K"], cap, genre: "encre" }} />{cap === "std" ? <>standard</> : cap.toUpperCase()}</span>)}
      <span className="ec-lgi"><Cartouches c={{ teintes: ["CMY"], cap: "std", genre: "encre" }} />trois couleurs</span>
      <span className="ec-lgi"><Cartouches c={{ teintes: ["K"], cap: "std", genre: "bouteille" }} />flacon</span></p>
    <Index ps={ps} />
  </section>);
}
// Cartes mémoire : le prix du Go le plus bas pour chaque capacité, en barres.
export function HautMemoire({ ps }: { ps: P[] }) {
  const m = new Map<number, { p: P; k: number }>();
  for (const p of ps) { const x = memoire(p.name), prix = enStock(p); if (!x || prix === null) continue; const k = prix / x.go, o = m.get(x.go); if (!o || k < o.k) m.set(x.go, { p, k }); }
  const l = [...m].filter(([go]) => [32, 64, 128, 256, 512, 1000].includes(go)).sort((a, b) => a[0] - b[0]);
  if (l.length < 3) return null;
  const max = Math.max(...l.map(([, x]) => x.k));
  return (<section className="ec-h ec-hm" aria-labelledby="ec-h1"><div><h2 id="ec-h1">Le prix du Go selon la capacité</h2>
    <p className="ec-d">Pour chaque capacité, le Go le moins cher en stock aujourd’hui.</p>
    <ol className="ec-b">{l.map(([go, x]) => <li key={go}><a href={`/produit/${x.p.slug}/`}><span className="ec-bc">{capacite(go)}</span><span className="ec-bt" aria-hidden="true"><i style={{ width: `${Math.max(4, Math.round((x.k / max) * 100))}%` }} /></span><b>{eur(x.k)}<small>/Go</small></b><span className="ec-nm">{x.p.name}</span></a></li>)}</ol></div></section>);
}
