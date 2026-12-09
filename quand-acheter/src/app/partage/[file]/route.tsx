import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { ImageResponse } from "next/og";
import { cards, type Card } from "@/lib/share";
import { LANGUE } from "@/lib/langue";
export const dynamic = "force-static"; export const dynamicParams = false;
export const generateStaticParams = () => [...cards().keys()].map((k) => ({ file: `${k}.png` }));
const cut = (t: string, n: number) => (t.length > n ? `${t.slice(0, n - 1).replace(/[\s,]+\S*$/, "")}…` : t);
// Satori mesure un mot lettre par lettre, mais le dessine d'un bloc, crénage compris : après « koffiemachine » ou « office », le blanc semblait doublé.
// Une boîte par lettre : la mesure et le dessin coïncident. ls remplace letterSpacing (marge négative après chaque lettre).
const seg = new Intl.Segmenter("fr", { granularity: "grapheme" });
const lettres = (t: string, ls = 0) => t.split(" ").map((w, i, l) => <span key={i} style={{ display: "flex" }}>{[...seg.segment(i < l.length - 1 ? `${w} ` : w)].map((g, j) => <span key={j} style={{ marginRight: ls }}>{g.segment === " " ? "\u00a0" : g.segment}</span>)}</span>);
// Version du dessin : à changer quand le gabarit change, pour que les images gardées en cache soient refaites.
const GABARIT = "2";
// Avec PARTAGE_CACHE (dossier absolu), une image déjà dessinée pour la même carte est reprise telle quelle : <sha1 de la carte>.png.
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const c = cards().get((await params).file.replace(/\.png$/, ""))!(), dir = process.env.PARTAGE_CACHE;
  if (!dir) return dessin(c);
  const f = path.join(dir, `${createHash("sha1").update(`${GABARIT}\n${LANGUE}\n${JSON.stringify(c)}`).digest("hex")}.png`), type = { "Content-Type": "image/png" };
  try { const b = fs.readFileSync(f), t = new Date(); fs.utimesSync(f, t, t); return new Response(b, { headers: type }); } catch {}
  const b = Buffer.from(await dessin(c).arrayBuffer());
  // Plusieurs processus construisent en même temps : fichier temporaire, puis renommage.
  try { fs.mkdirSync(dir, { recursive: true }); const tmp = `${f}.${process.pid}.${Date.now()}.tmp`; fs.writeFileSync(tmp, b); fs.renameSync(tmp, f); } catch {}
  return new Response(b, { headers: type });
}
function dessin(c: Card) {
  const title = cut(c.title, 74);
  const size = c.points && title.length > 18 ? 66 : c.list ? (c.sub || title.length > 36 ? 64 : 84) : title.length > 52 ? 64 : title.length > 30 ? 78 : title.length > 18 ? 98 : 122;
  const W = 1040, H = 110, pts = c.points?.slice(-60), lo = pts ? Math.min(...pts) : 0, hi = pts ? Math.max(...pts) : 1;
  const line = pts?.map((p, i) => `${Math.round((i / (pts.length - 1)) * W)},${Math.round(6 + (1 - (p - lo) / (hi - lo || 1)) * (H - 12))}`).join(" ");
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0d0d0d", color: "#fff", padding: "60px 80px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 32 }}><span style={{ display: "flex", color: "#c9c9ce" }}>{lettres(cut(c.over, 40))}</span><span style={{ color: "#ff4a3d" }}>quandacheter.com</span></div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", flexWrap: "wrap", fontSize: size, lineHeight: 1.04 }}>{lettres(title, -size / 34)}</div>
        {c.sub ? <div style={{ display: "flex", flexWrap: "wrap", fontSize: 34, marginTop: 18, color: "#c9c9ce" }}>{lettres(cut(c.sub, 58))}</div> : null}
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {c.list ? c.list.map((x) => <div key={x.name} style={{ display: "flex", alignItems: "center", fontSize: 36, marginTop: 12 }}><span style={{ display: "flex", flexWrap: "wrap", flex: 1 }}>{lettres(cut(x.name, 34))}</span><span style={{ display: "flex" }}>{x.price}</span>{x.off ? <span style={{ display: "flex", marginLeft: 24, padding: "4px 20px", borderRadius: 30, background: "#1c8a4a" }}>{x.off}</span> : null}</div>) : null}
        {line ? <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ marginBottom: 22 }}><polyline points={line} fill="none" stroke="#ff4a3d" strokeWidth="5" strokeLinejoin="round" /></svg> : null}
        {c.price ? <div style={{ display: "flex", alignItems: "center", marginBottom: c.months ? 26 : 0 }}><span style={{ fontSize: 76, letterSpacing: -2 }}>{c.price}</span>{c.tag ? <span style={{ display: "flex", marginLeft: 32, fontSize: 32, padding: "10px 28px", borderRadius: 40, background: c.good ? "#1c8a4a" : "#2b2b2e" }}>{c.tag}</span> : null}</div> : null}
        {c.months ? <div style={{ display: "flex", justifyContent: "space-between" }}>{"JFMAMJJASOND".split("").map((m, i) => <span key={i} style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 76, height: 64, borderRadius: 18, fontSize: 30, background: c.months!.includes(i + 1) ? "#1c8a4a" : "#232326", color: c.months!.includes(i + 1) ? "#fff" : "#c9c9ce" }}>{m}</span>)}</div> : null}
      </div>
    </div>, { width: 1200, height: 630 });
}
