"use client";
import { useEffect, useRef, useState } from "react";
export type Scene = { slug: string; name: string; image: string; points: { d: string; p: number }[] };
const INKS = ["#ffd23f", "#8cc8ff", "#ffa9c0", "#86dfb2", "#ff9d66"];
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 });
const when = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
const W = 1000, H = 400;
function shape(pts: Scene["points"]) {
  const t = pts.map((x) => Date.parse(x.d)), p = pts.map((x) => x.p), lo = Math.min(...p), hi = Math.max(...p);
  const X = (v: number) => ((v - t[0]) / (t.at(-1)! - t[0] || 1)) * (W - 160) + 60, Y = (v: number) => 60 + (1 - (v - lo) / (hi - lo || 1)) * (H - 140);
  const xy = pts.map((_, i) => [X(t[i]), Y(p[i])] as const);
  const line = `M0 ${xy[0][1]}` + xy.map(([x, y]) => `L${x} ${y}`).join("") + `L${W} ${xy.at(-1)![1]}`;
  return { xy, line, area: `${line}V3000H0Z` };
}
export default function Hero({ scenes, children }: { scenes: Scene[]; children: React.ReactNode }) {
  const [n, setN] = useState(0), [at, setAt] = useState<number | null>(null), [play, setPlay] = useState(false);
  const box = useRef<HTMLElement>(null), touched = useRef(false), down = useRef<number | null>(null);
  useEffect(() => { setPlay(scenes.length > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches); }, [scenes.length]);
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => { if (!document.hidden && !touched.current && !box.current?.contains(document.activeElement)) { setAt(null); setN((v) => (v + 1) % scenes.length); } }, 6000);
    return () => clearInterval(id);
  }, [play, scenes.length]);
  const s = scenes[n], g = shape(s.points), last = s.points.length - 1, i = at ?? last, now = s.points[last], first = s.points[0], d = now.p - first.p;
  const start = (e: React.PointerEvent) => { down.current = e.clientX; move(e); };
  const end = (e: React.PointerEvent) => {
    const dx = e.clientX - (down.current ?? e.clientX); down.current = null;
    if (e.pointerType === "touch") { leave(); if (Math.abs(dx) > 45) go((n + (dx < 0 ? 1 : -1) + scenes.length) % scenes.length); }
  };
  const move = (e: React.PointerEvent) => {
    if (e.pointerType === "touch") return;
    const r = box.current!.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
    if (e.pointerType === "mouse") { box.current!.style.setProperty("--mx", String(fx - 0.5)); box.current!.style.setProperty("--my", String(fy - 0.5)); }
    touched.current = true;
    let b = 0; g.xy.forEach(([x], k) => { if (Math.abs(x / W - fx) < Math.abs(g.xy[b][0] / W - fx)) b = k; });
    setAt(b);
  };
  const leave = () => { touched.current = false; setAt(null); };
  const go = (k: number) => { setN(k); setAt(null); setPlay(false); };
  return (<section ref={box} className="hero hx full" style={{ "--tint": INKS[n % INKS.length] } as React.CSSProperties} onPointerLeave={leave} onPointerCancel={leave}>
    <div className="hx-stage" onPointerMove={move} onPointerDown={start} onPointerUp={end} aria-hidden="true">
      <svg key={s.slug} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"><path className="hx-area" d={g.area} /><path className="hx-line" d={g.line} /></svg>
      {g.xy.map(([x, y], k) => <i key={`${s.slug}${k}`} className={k === i ? "on" : ""} style={{ left: `${x / 10}%`, top: `calc(var(--ct) + ${y / H} * var(--ch))` }} />)}
      {scenes.map((x, k) => <img key={x.slug} className={k === n ? "on" : ""} src={x.image} alt="" width={500} height={500} loading={k ? "lazy" : "eager"} fetchPriority={k ? "low" : "high"} />)}
    </div>
    {children}
    <a className="hx-price" href={`/produit/${s.slug}/`}>
      <span>{s.name}</span><b key={`${s.slug}${i}`}>{eur(s.points[i].p)}</b>
      <small>{i !== last ? when(s.points[i].d) : d === 0 ? `Même prix qu’en ${when(first.d)}` : `${d < 0 ? "▼" : "▲"} ${eur(Math.abs(d))} depuis ${when(first.d)}`}</small></a>
    {scenes.length > 1 && <div className="hx-nav" role="group" aria-label="Produits en vedette">
      {scenes.map((x, k) => <button key={x.slug} type="button" aria-pressed={k === n} aria-label={x.name} onClick={() => go(k)}><img src={x.image} alt="" width={56} height={56} loading="lazy" /></button>)}
      <button type="button" className="hx-play" aria-label={play ? "Arrêter le défilement" : "Lancer le défilement"} onClick={() => setPlay(!play)}><svg viewBox="0 0 20 20" aria-hidden="true"><path d={play ? "M4 3h4v14H4zM12 3h4v14h-4z" : "M5 3l12 7-12 7z"} /></svg></button></div>}
  </section>);
}
