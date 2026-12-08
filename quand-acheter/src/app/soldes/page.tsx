import Icon from "@/components/Icon";
import Name from "@/components/Name";
import { best } from "@/lib/offers";
import { eur, inStock, live, meta, navCategories, withVerdict } from "@/lib/data";
import { attente, joursJusqua, nextSales, sales } from "@/lib/events";
import { date as dateBrute, ldJson } from "@/lib/market";
// « 1er janvier », pas « 1 janvier ».
const date = (d: string) => dateBrute(d).replace(/^1 /, "1er ");
import { page as share } from "@/lib/share";
import { rayonsSoldes } from "@/lib/soldes";
// « du 2 au 31 janvier » : la période dans le titre, comme dans les recherches (« soldes hiver 2027 belgique »).
const court = (a: string, b: string) => { const m = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", timeZone: "UTC" }), j = (d: string) => Number(d.slice(8, 10)) === 1 ? "1er" : String(Number(d.slice(8, 10))); return m(a) === m(b) ? `du ${j(a)} au ${j(b)} ${m(b)}` : `du ${j(a)} ${m(a)} au ${j(b)} ${m(b)}`; };
const jour = (d: string) => new Date(d).toLocaleDateString("fr-BE", { weekday: "long", timeZone: "UTC" });
const s = nextSales(), open = new Date().toISOString().slice(0, 10) >= s.from, year = s.from.slice(0, 4);
export const metadata = share({ title: `${s.name} ${year} en Belgique : ${court(s.from, s.to)}`, description: `Les ${s.name.toLowerCase()} ${year} en Belgique commencent le ${jour(s.from)} ${date(s.from)} et se terminent le ${date(s.to)}. Dates légales, règles et vrais prix du jour, comparés au plus bas connu.`, path: "/soldes/", img: "soldes" });
export default function Page() { const run = meta().lastRun?.slice(0, 10) ?? "";
  // Tout est recalculé à chaque publication (plusieurs fois par jour) : compte à rebours, période d'attente, prochaines soldes.
  const avant = joursJusqua(s.from), reste = joursJusqua(s.to) + 1, at = attente(s), long = (d: string) => `${jour(d)} ${date(d)}`;
  const autre = [...sales(Number(year)), ...sales(Number(year) + 1)].find((x) => x.from > s.from)!, autreAn = autre.from.slice(0, 4);
  const etat = open ? (reste <= 1 ? "Dernier jour aujourd’hui." : `En cours : encore ${reste} jours, jusqu’au ${long(s.to)}.`)
    : avant === 1 ? `Demain, ${long(s.from)}, jusqu’au ${date(s.to)}.` : avant <= 60 ? `Dans ${avant} jours : du ${long(s.from)} au ${long(s.to)}.` : `Du ${long(s.from)} au ${long(s.to)}.`;
  const essentiel: [string, string][] = [[`${s.name} ${year}`, `du ${long(s.from)} au ${long(s.to)} inclus.`],
    ["Pré-soldes", `du ${date(at.from)} au ${date(at.to)}, les magasins de vêtements, de chaussures et de maroquinerie ne peuvent pas annoncer de réductions.`],
    ["Prix barré", "le prix « avant » affiché doit être le plus bas pratiqué pendant les 30 jours qui précèdent la réduction."],
    ["High-tech et électroménager", "peu de vraies soldes : comparez avec le plus bas prix connu, ci-dessous, relevé chaque jour."],
    [`${autre.name} ${autreAn}`, `du ${long(autre.from)} au ${long(autre.to)}.`]];
  const faq = [{ q: `Quand commencent les ${s.name.toLowerCase()} ${year} en Belgique ?`, a: `Le ${long(s.from)}. Ils durent jusqu’au ${long(s.to)} inclus.` },
    { q: "Quelles sont les dates des soldes en Belgique ?", a: "La loi les fixe : du 3 au 31 janvier et du 1er au 31 juillet. Si le premier jour tombe un dimanche, les soldes commencent la veille." },
    { q: `Quand commencent et se terminent les ${autre.name.toLowerCase()} ${autreAn} ?`, a: `Du ${long(autre.from)} au ${long(autre.to)} inclus.` },
    { q: "Qu’est-ce que la période d’attente avant les soldes ?", a: `C’est le mois qui précède les soldes, cette fois du ${date(at.from)} au ${date(at.to)}. Les magasins de vêtements, de chaussures et de maroquinerie ne peuvent alors ni annoncer de réductions ni distribuer de bons de réduction, sauf pendant une braderie locale de quatre jours au plus.` },
    { q: "Un magasin peut-il solder n’importe quel produit ?", a: "Non. Le produit doit avoir été proposé à la vente pendant au moins 30 jours avant les soldes et être encore en stock à leur début." },
    { q: "Le high-tech est-il soldé ?", a: "Les soldes concernent surtout la mode. En high-tech, les baisses visent plutôt les fins de série : comparez avec le plus bas prix connu." }];
  const rows = navCategories.map((c) => ({ c, l: live().map(withVerdict).filter((p) => p.category === c.slug && inStock(p) && new Set(p.history.map((h) => h.d)).size >= 3).sort((a, b) => b.history.length - a.history.length).slice(0, 5) })).filter((x) => x.l.length >= 2);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson({ "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }) }} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>{s.name} {year} en Belgique</span></h1><p className="lead">{etat}</p>
    <div className="g-sum"><h2>L’essentiel</h2><ul>{essentiel.map(([b, t]) => <li key={b}><b>{b}</b>{"\u00a0"}: {t}</li>)}</ul></div>
    <h2>{open ? "Le bon prix à viser" : "Les prix avant les soldes"}</h2><p className="stat">Prix du <time dateTime={run}>{date(run)}</time>.</p>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix avant les soldes"><table className="qa-table"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas connu</th></tr></thead><tbody>{rows.flatMap(({ l }) => l.map((p) => { const lo = p.history.reduce((a, b) => (b.p < a.p ? b : a)), o = best(p); return <tr key={p.id}><th scope="row"><a href={`/produit/${p.slug}/`}><Name name={p.name} /></a></th><td><b>{eur(o.price)}</b>{!o.own && <small>{o.name}</small>}</td><td>{eur(lo.p)}<small>{date(lo.d)}</small></td></tr>; }))}</tbody></table></div>
    {rayonsSoldes().length > 0 && <><h2>Les vraies remises par rayon</h2><div className="chips">{rayonsSoldes().map((c) => <a key={c.slug} href={`/soldes/${c.slug}/`}>{c.name}</a>)}</div></>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <h2>Les prochaines dates</h2><ul className="dates">{[...sales(Number(year)), ...sales(Number(year) + 1)].filter((x) => x.from >= s.from).slice(0, 4).map((x) => <li key={x.from}><b>{x.name}</b><span>du {date(x.from)} au {date(x.to)}</span></li>)}</ul>
    <section className="sources"><h2>Source</h2><ul role="list"><li><a href="https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" rel="noopener">SPF Économie : ventes en soldes</a></li></ul></section>
    <div className="chips"><a href="/baisses/">Les vraies baisses du jour</a><a href="/cyber-monday/">Cyber Monday</a><a href="/calendrier/">Calendrier des achats</a></div></>); }
