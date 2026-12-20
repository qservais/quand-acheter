import Icon from "@/components/Icon";
import Facts from "@/components/Facts";
import { page as share } from "@/lib/share";
import { live, inStock, navCategories, deal, meta, eur, rond } from "@/lib/data";
import fs from "node:fs";
import path from "node:path";
import { offers } from "@/lib/offers";
import { deals } from "@/lib/deals";
import { ldJson } from "@/lib/market";
import { SITE_NAME, SITE_URL } from "../../../config/site.mjs";
export const metadata = share({ title: "Baromètre des prix en Belgique", description: "Part des produits au plus bas connu, écart habituel avec le plus bas, rayon par rayon, mis à jour à chaque relevé.", path: "/barometre/", img: "barometre" });
const med = (a: number[]) => { const s = a.toSorted((x, y) => x - y), k = s.length >> 1; return s.length ? (s.length % 2 ? s[k] : (s[k - 1] + s[k]) / 2) : 0; };
export default function Page() {
  const day = meta().lastRun?.slice(0, 10) ?? "", date = new Date(day).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  const calc = (ps: ReturnType<typeof live>) => { const st = ps.filter(inStock), k = st.map((p) => ({ p, d: deal(p) })).filter((x) => !!x.d), low = k.filter((x) => x.p.history.at(-1)!.p <= x.d!.low * 1.005).length;
    return { n: st.length, price: med(st.map((p) => p.history.at(-1)!.p)), k: k.length, low: k.length ? Math.round((low / k.length) * 100) : null, gap: k.length ? Math.round(med(k.map((x) => x.p.history.at(-1)!.p / Math.min(x.d!.low, x.p.history.at(-1)!.p) - 1)) * 100) : null }; };
  const all = calc(live()), rows = navCategories.map((c) => ({ c, r: calc(live().filter((p) => p.category === c.slug)) })).sort((a, b) => (b.r.low ?? -1) - (a.r.low ?? -1));
  let trend: { d: string; v: number }[] = []; try { trend = (JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "barometre.json"), "utf8")) as { d: string; r: Record<string, [number, number, number | null]> }[]).filter((x) => x.r.tout?.[2] != null).slice(-180).map((x) => ({ d: x.d, v: x.r.tout[2]! })); } catch {}
  const date2 = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
  const multi = live().map((p) => offers(p).filter((o) => o.stock)).filter((l) => l.length > 1), tally = new Map<string, { name: string; n: number; win: number }>();
  for (const l of multi) for (const o of l) { const t = tally.get(o.name) ?? { name: o.name, n: 0, win: 0 }; t.n++; if (o.price === l[0].price) t.win++; tally.set(o.name, t); }
  const shops = [...tally.values()].filter((t) => t.n >= 8).map((t) => ({ ...t, pct: Math.round((t.win / t.n) * 100) })).sort((a, b) => b.pct - a.pct);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "Dataset", name: "Baromètre des prix en Belgique", description: metadata.description, url: `${SITE_URL}/barometre/`, dateModified: day, inLanguage: "fr-BE", spatialCoverage: "Belgique", isAccessibleForFree: true, creator: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` }, distribution: { "@type": "DataDownload", encodingFormat: "application/json", contentUrl: `${SITE_URL}/api/products.json` } }) }} />
    <h1 className="h-ic"><Icon id="barometre" className="ic-xl" /><span>Baromètre des prix</span></h1>
    <p className="lead">{all.low} % des {all.k.toLocaleString("fr-BE")} produits en stock à l’historique assez long sont au plus bas connu.</p>
    <Facts items={[{ l: "Produits en stock", v: all.n }, { l: "La moitié à moins de", v: rond(all.price) }, { l: "Baisses vérifiées", v: <a href="/baisses/">{deals.length}</a> }, { l: "Prix du", v: <time dateTime={day}>{date}</time> }]} />
    <div className="baro">{rows.filter((x) => x.r.k >= 5).map(({ c, r }) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><span>{c.name}</span><i aria-hidden="true"><b style={{ width: `${r.low}%` }} /></i><strong>{r.low} %</strong><small>au plus bas connu, sur {r.k.toLocaleString("fr-BE")} produits. {r.gap ? `Écart habituel : +${r.gap} %. ` : ""}Prix habituel : {eur(r.price)}.</small></a>)}</div>
    {trend.length >= 5 && <section><h2>Produits au plus bas connu, jour après jour</h2><svg className="trend" viewBox="0 0 600 160" role="img" aria-label={`De ${trend[0].v} % le ${date2(trend[0].d)} à ${trend.at(-1)!.v} % le ${date2(trend.at(-1)!.d)}`}><polyline points={trend.map((x, i) => `${10 + (i / (trend.length - 1)) * 580},${150 - (x.v / Math.max(...trend.map((y) => y.v), 1)) * 130}`).join(" ")} /></svg></section>}
    {shops.length > 1 && <section><h2>Quel magasin est le moins cher ?</h2><p className="stat">Sur {multi.length.toLocaleString("fr-BE")} produits vendus par plusieurs magasins.</p><div className="baro">{shops.map((s) => <a key={s.name} href="/moins-cher/"><span>{s.name}</span><i aria-hidden="true"><b style={{ width: `${s.pct}%` }} /></i><strong>{s.pct} %</strong><small>le moins cher pour {s.win.toLocaleString("fr-BE")} produits sur {s.n.toLocaleString("fr-BE")} comparés.</small></a>)}</div></section>}</>);
}
