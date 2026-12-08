import Icon from "@/components/Icon";
import Name from "@/components/Name";
import { best } from "@/lib/offers";
import { eur, inStock, live, meta, navCategories, withVerdict } from "@/lib/data";
import { nextSales, sales } from "@/lib/events";
import { date, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { rayonsSoldes } from "@/lib/soldes";
// « du 2 au 31 janvier » : la période dans le titre, comme dans les recherches (« soldes hiver 2027 belgique »).
const court = (a: string, b: string) => { const m = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", timeZone: "UTC" }), j = (d: string) => Number(d.slice(8, 10)) === 1 ? "1er" : String(Number(d.slice(8, 10))); return m(a) === m(b) ? `du ${j(a)} au ${j(b)} ${m(b)}` : `du ${j(a)} ${m(a)} au ${j(b)} ${m(b)}`; };
const jour = (d: string) => new Date(d).toLocaleDateString("fr-BE", { weekday: "long", timeZone: "UTC" });
const s = nextSales(), open = new Date().toISOString().slice(0, 10) >= s.from, year = s.from.slice(0, 4);
export const metadata = share({ title: `${s.name} ${year} en Belgique : ${court(s.from, s.to)}`, description: `Les ${s.name.toLowerCase()} ${year} en Belgique commencent le ${jour(s.from)} ${date(s.from)} et se terminent le ${date(s.to)}. Dates légales, règles et vrais prix du jour, comparés au plus bas connu.`, path: "/soldes/", img: "soldes" });
export default function Page() { const run = meta().lastRun?.slice(0, 10) ?? "";
  const faq = [{ q: `Quand commencent les ${s.name.toLowerCase()} ${year} ?`, a: `Le ${date(s.from)}, jusqu’au ${date(s.to)}.` }, { q: "Quelles sont les dates légales ?", a: "En Belgique, du 3 au 31 janvier et du 1er au 31 juillet. Si le premier jour tombe un dimanche, les soldes commencent la veille." }, { q: "Le high-tech est-il soldé ?", a: "Les soldes concernent surtout la mode. En high-tech, les baisses visent plutôt les fins de série : comparez avec le plus bas prix connu." }];
  const rows = navCategories.map((c) => ({ c, l: live().map(withVerdict).filter((p) => p.category === c.slug && inStock(p) && new Set(p.history.map((h) => h.d)).size >= 3).sort((a, b) => b.history.length - a.history.length).slice(0, 5) })).filter((x) => x.l.length >= 2);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }) }} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>{s.name} {year}</span></h1><p className="lead">{open ? `En cours jusqu’au ${date(s.to)}.` : `Du ${date(s.from)} au ${date(s.to)}.`}</p>
    <h2>{open ? "Le bon prix à viser" : "Les prix avant les soldes"}</h2><p className="stat">Prix du <time dateTime={run}>{date(run)}</time>.</p>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix avant les soldes"><table className="qa-table"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas connu</th></tr></thead><tbody>{rows.flatMap(({ l }) => l.map((p) => { const lo = p.history.reduce((a, b) => (b.p < a.p ? b : a)), o = best(p); return <tr key={p.id}><th scope="row"><a href={`/produit/${p.slug}/`}><Name name={p.name} /></a></th><td><b>{eur(o.price)}</b>{!o.own && <small>{o.name}</small>}</td><td>{eur(lo.p)}<small>{date(lo.d)}</small></td></tr>; }))}</tbody></table></div>
    {rayonsSoldes().length > 0 && <><h2>Les vraies remises par rayon</h2><div className="chips">{rayonsSoldes().map((c) => <a key={c.slug} href={`/soldes/${c.slug}/`}>{c.name}</a>)}</div></>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <h2>Les prochaines dates</h2><ul className="dates">{[...sales(Number(year)), ...sales(Number(year) + 1)].filter((x) => x.from >= s.from).slice(0, 4).map((x) => <li key={x.from}><b>{x.name}</b><span>du {date(x.from)} au {date(x.to)}</span></li>)}</ul>
    <div className="chips"><a href="/baisses/">Les vraies baisses du jour</a><a href="/cyber-monday/">Cyber Monday</a><a href="/calendrier/">Calendrier des achats</a></div></>); }
