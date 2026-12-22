import VoirMagasin from "@/components/VoirMagasin";
import "../../chart.css";
import { notFound } from "next/navigation";
import { category, eur, rond } from "@/lib/data";
import { best } from "@/lib/offers";
import { advice, duels, ready, verdict } from "@/lib/versus";
import type { Model } from "@/lib/models";
import { date, ldJson, set } from "@/lib/market";
import DuelCard from "@/components/DuelCard";
import { cle, kind } from "@/lib/collections";
import { page as share } from "@/lib/share";
import { SITE_URL } from "../../../../config/site.mjs";
const get = (s: string) => duels().find((d) => d.slug === s);
export const dynamicParams = false;
export const generateStaticParams = () => duels().map((d) => ({ slug: d.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const d = get((await params).slug); if (!d) return {};
  // Les deux en vente : l'écart de prix du jour dans le titre (« prijsverschil … », « différence de prix … »). Sinon, la question.
  const g = ready(d) ? Math.round(Math.abs(d.a.min - d.b.min)) : 0;
  return share({ title: g >= 1 ? `${d.a.full} ou ${d.b.full} : ${rond(g)} d’écart de prix` : `${d.a.full} ou ${d.b.full} : lequel acheter ?`, description: verdict(d), path: `/comparer/${d.slug}/`, img: `duel-${d.slug}` });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = get((await params).slug); if (!d) notFound();
  const c = category(d.a.cat)!, caps = [...new Set([...d.a.caps, ...d.b.caps].map((x) => x.name))].filter((n) => d.a.caps.some((x) => x.name === n) || d.b.caps.some((x) => x.name === n)), at = (m: Model, n: string) => m.caps.find((x) => x.name === n);
  const size = (n: string) => Number(n.match(/\d+/)![0]) * (/To/i.test(n) ? 1000 : 1); caps.sort((x, y) => size(x) - size(y));
  const faq = [{ q: `${d.a.full} ou ${d.b.full} : lequel est le moins cher ?`, a: verdict(d) }, { q: "Lequel acheter ?", a: advice(d) }, ...[d.a, d.b].map((m) => ({ q: `Quel est le plus bas prix connu : ${m.full} ?`, a: `${eur(m.low)}, relevé le ${date(m.lowDate)}.${m.on ? ` Aujourd’hui : dès ${eur(m.min)} chez ${best(m.list[0]).name}.` : ""}` }))];
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Accueil", "/"], ["Comparer", "/comparer/"], [`${d.a.full} ou ${d.b.full}`, ""]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, ...(p ? { item: SITE_URL + p } : {}) })) }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }];
  const near = duels().filter((x) => x.slug !== d.slug && x.a.cat === d.a.cat && [x.a, x.b].some((m) => m === d.a || m === d.b || m.brand === d.a.brand)).slice(0, 12), brand = kind("marque").find((x) => cle(x.h1) === cle(d.a.brand));
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/comparer/">Comparer</a><span aria-hidden="true">/</span><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a></nav>
    <h1 className="qa-h1">{d.a.full} ou {d.b.full}{" "}?</h1>
    <p className="lead">{verdict(d)}</p><p className="stat">{advice(d)}</p>
    <div className="old-g duel">{[d.a, d.b].map((m) => { const o = best(m.list[0]); return <a key={m.full} href={`/produit/${m.list[0].slug}/`} className={m.on && m.min === Math.min(...[d.a, d.b].filter((x) => x.on).map((x) => x.min)) ? "me" : ""}><small>{m.list.filter((p) => best(p).stock).length} en stock</small>{m.lead.image && <img src={m.lead.image} srcSet={set(m.lead.image)} sizes="160px" alt="" width={160} height={160} />}<b>{m.full}</b><span>{m.on && `chez ${o.name}`}</span><strong>{m.on ? `dès ${eur(m.min)}` : "Indisponible"}</strong><dl><div><dt>Plus bas connu</dt><dd>{eur(m.low)}</dd></div><div><dt>Relevé le</dt><dd>{date(m.lowDate)}</dd></div></dl></a>; })}<i className="vs-o" aria-hidden="true">ou</i></div>
    <p className="all g-go">{[d.a, d.b].map((m) => <VoirMagasin key={m.full} p={m.list[0]} zone="comparer" nom={m.full} />)}</p>
    {caps.length > 0 && <><h2>Prix par version</h2><div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix par version"><table className="qa-table qa-et"><thead><tr><th scope="col">Version</th><th scope="col">{d.a.full}</th><th scope="col">{d.b.full}</th><th scope="col">Écart</th></tr></thead><tbody>{caps.map((n) => { const x = at(d.a, n), y = at(d.b, n); return <tr key={n}><th scope="row">{n}</th>{[x, y].map((v, i) => <td key={i} data-l={i ? d.b.full : d.a.full}>{v ? <a href={`/produit/${v.p.slug}/`}>{eur(v.min)}</a> : "–"}</td>)}<td data-l="Écart">{x && y ? (x.min === y.min ? "–" : <span className="lowtag">{eur(Math.abs(x.min - y.min))}</span>) : "–"}</td></tr>; })}</tbody></table></div></>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ ([?:])/g, " $1")}</summary><p>{x.a}</p></details>)}</section>
    {near.length > 0 && <><h2>Autres duels</h2><div className="dcs">{near.slice(0, 6).map((x) => <DuelCard key={x.slug} d={x} />)}</div></>}
    <h2>Voir aussi</h2><div className="chips"><a href="/comparer/">Choisir deux modèles</a>{brand && <a href={brand.path}>{brand.h1}</a>}<a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one}</a></div>
  </>);
}
