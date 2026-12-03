"use client";
import { useEffect, useRef, useState } from "react";
export type Scene = { slug: string; name: string; image: string; tone: string; category: string; base: string; specs: string; points: { d: string; p: number }[] };
const eur = (n: number) => n.toLocaleString("fr-BE", { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0, minimumFractionDigits: n % 1 ? 2 : 0 });
const when = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
function Spark({ pts }: { pts: Scene["points"] }) {
  const t = pts.map((x) => Date.parse(x.d)), p = pts.map((x) => x.p), lo = Math.min(...p), hi = Math.max(...p);
  const xy = pts.map((_, i) => [4 + ((t[i] - t[0]) / (t.at(-1)! - t[0] || 1)) * 112, 6 + (1 - (p[i] - lo) / (hi - lo || 1)) * 32] as const);
  const d = xy.map(([x, y], i) => i ? `C${(xy[i - 1][0] + x) / 2} ${xy[i - 1][1]} ${(xy[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`).join("");
  return <svg className="hv-spark" viewBox="0 0 120 44" aria-hidden="true"><path d={d} /><circle cx={xy.at(-1)![0]} cy={xy.at(-1)![1]} r="4" /></svg>;
}
export default function Hero({ scenes, children }: { scenes: Scene[]; children: React.ReactNode }) {
  const N = scenes.length, [n, setN] = useState(0), [play, setPlay] = useState(false), [drag, setDrag] = useState<number | null>(null);
  const box = useRef<HTMLElement>(null), x0 = useRef(0), moved = useRef(false), over = useRef(false);
  useEffect(() => { setPlay(N > 1 && !matchMedia("(prefers-reduced-motion: reduce)").matches); }, [N]);
  useEffect(() => {
    if (!play) return;
    const id = setInterval(() => { if (!document.hidden && !over.current && !box.current?.contains(document.activeElement)) setN((v) => (v + 1) % N); }, 4500);
    return () => clearInterval(id);
  }, [play, N]);
  const go = (k: number) => { setN((k + N) % N); setPlay(false); };
  const width = () => Math.max(260, (box.current?.clientWidth ?? 1000) * 0.3);
  const down = (e: React.PointerEvent) => { if (e.button) return; x0.current = e.clientX; moved.current = false; setDrag(0); };
  const move = (e: React.PointerEvent) => {
    if (drag === null) return;
    const dx = e.clientX - x0.current;
    if (Math.abs(dx) > 8 && !moved.current) { moved.current = true; e.currentTarget.setPointerCapture(e.pointerId); }
    setDrag(dx / width());
  };
  const up = () => { if (drag === null) return; if (moved.current && Math.abs(drag) > 0.15) go(n - Math.sign(drag) * Math.max(1, Math.round(Math.abs(drag)))); setDrag(null); };
  const s = scenes[n], last = s.points.at(-1)!, first = s.points[0], d = last.p - first.p;
  return (<section ref={box} className={`hero hv full ${s.tone === "good" ? "buy" : s.tone === "wait" ? "hold" : ""}`} onPointerEnter={() => { over.current = true; }} onPointerLeave={() => { over.current = false; }}>
    <div className="hv-top">{children}</div>
    <div className={`hv-stage${drag !== null && moved.current ? " grab" : ""}`} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={() => setDrag(null)} aria-hidden="true">
      {scenes.map((x, k) => { let o = (((k - n) % N) + N) % N; if (o > N / 2) o -= N; const f = o + (drag ?? 0);
        return <a key={x.slug} href={`/produit/${x.slug}/`} tabIndex={-1} draggable={false} className={k === n ? "on" : undefined} onClick={(e) => { if (moved.current || k !== n) { e.preventDefault(); if (!moved.current) go(k); } }}><img draggable={false} src={x.image} srcSet={x.image.includes("/500x500/") ? `${x.image} 500w, ${x.image.replace("/500x500/", "/800x800/")} 800w` : undefined} sizes="(max-width:760px) min(72vw, 285px), 38vw" alt="" width={500} height={500} loading={k ? "lazy" : "eager"} fetchPriority={k ? "low" : "high"}
          style={{ "--o": f, "--a": Math.min(3, Math.abs(f)) } as React.CSSProperties} /></a>; })}
      <i className="hv-floor" />
    </div>
    <div className="hv-dock">
      <button type="button" className="hv-arrow" aria-label="Produit précédent" onClick={() => go(n - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg></button>
      <a className="hv-card" href={`/produit/${s.slug}/`} key={s.slug}>
        <span className="hv-name"><small>{s.category}</small>{s.base}{s.specs && <em>{s.specs}</em>}</span>
        {s.points.length > 1 && d !== 0 && <Spark pts={s.points} />}
        <span className="hv-price"><b>{eur(last.p)}</b>{d !== 0 && <small className={d < 0 ? "down" : "up"}>{d < 0 ? "−" : "+"}{eur(Math.abs(d))} depuis {when(first.d)}</small>}</span>
      </a>
      <button type="button" className="hv-arrow" aria-label="Produit suivant" onClick={() => go(n + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" /></svg></button>
      <button type="button" className="hv-arrow hv-play" aria-label={play ? "Arrêter le défilement" : "Lancer le défilement"} onClick={() => setPlay(!play)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={play ? "M9 6v12M15 6v12" : "M8 5l11 7-11 7z"} /></svg></button>
    </div>
  </section>);
}
