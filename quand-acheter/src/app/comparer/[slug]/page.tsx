import VoirMagasin from "@/components/VoirMagasin";
import "../../chart.css";
import { notFound } from "next/navigation";
import { category, eur, rond } from "@/lib/data";
import { best } from "@/lib/offers";
import { split } from "@/lib/title";
import { advice, base, commun, duels, verdict } from "@/lib/versus";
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
  const x = base(d), g = x && x.mode !== "different" ? Math.round(Math.abs(x.g)) : 0;
  return share({ title: g >= 1 ? `${d.a.full} ou ${d.b.full} : ${rond(g)} d’écart de prix` : `${d.a.full} ou ${d.b.full} : lequel acheter ?`, description: verdict(d), path: `/comparer/${d.slug}/`, img: `duel-${d.slug}` });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const d = get((await params).slug); if (!d) notFound();
  const c = category(d.a.cat)!, caps = [...new Set([...d.a.caps, ...d.b.caps].map((x) => x.name))].filter((n) => d.a.caps.some((x) => x.name === n) || d.b.caps.some((x) => x.name === n)), at = (m: Model, n: string) => m.caps.find((x) => x.name === n);
  const size = (n: string) => Number(n.match(/\d+/)![0]) * (/T[oB]\b/i.test(n) ? 1000 : 1); caps.sort((x, y) => size(x) - size(y));
  // Écart A moins B : positif, B est le moins cher. Une seule base (lib/versus, base) : à version égale et à prix fiable quand elle existe, sinon les prix d'entrée.
  const ecart = (x: number, y: number) => Math.round((x - y) * 100) / 100, moins = (e: number) => (e > 0 ? d.b : d.a).full, x = base(d), cm = commun(d), g = x ? x.g : null;
  // Fiche montrée par chaque carte : celle de la version comparée ; son prix, sa photo et son bouton portent sur la même offre.
  const vue = (m: Model, i: number) => x?.mode === "egal" ? (i ? cm!.b.p : cm!.a.p) : m.list[0];
  const bas = (m: Model) => `${eur(m.low)}${m.lowArchive ? " (archive)" : ""}, le ${date(m.lowDate)}${m.lowNom ? `, version ${m.lowNom}` : ""}`;
  const faq = [{ q: `${d.a.full} ou ${d.b.full} : lequel est le moins cher ?`, a: verdict(d) }, { q: "Lequel acheter ?", a: advice(d) }, ...[d.a, d.b].map((m) => ({ q: `Quel est le plus bas prix connu : ${m.full} ?`, a: `${bas(m)}, toutes versions et tous états de suivi confondus.${m.on ? ` Aujourd’hui : dès ${eur(m.min)} chez ${best(m.list[0]).name}.` : ""}` }))];
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [["Accueil", "/"], ["Comparer", "/comparer/"], [`${d.a.full} ou ${d.b.full}`, ""]].map(([name, p], i) => ({ "@type": "ListItem", position: i + 1, name, ...(p ? { item: SITE_URL + p } : {}) })) }, { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }];
  const near = duels().filter((x) => x.slug !== d.slug && x.a.cat === d.a.cat && [x.a, x.b].some((m) => m === d.a || m === d.b || m.brand === d.a.brand)).slice(0, 12), brand = kind("marque").find((x) => cle(x.h1) === cle(d.a.brand));
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/comparer/">Comparer</a><span aria-hidden="true">/</span><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a></nav>
    <h1 className="qa-h1">{d.a.full} ou {d.b.full}{" "}?</h1>
    <p className="lead">{verdict(d)}</p><p className="stat">{advice(d)}</p>
    {/* Deux cartes identiques : le prix, la fiche et le bouton de chacune portent sur la même version. Au milieu, l'écart et qui il favorise. */}
    <div className="dl">{[d.a, d.b].map((m, i) => { const p = vue(m, i), o = best(p), sp = split(p.name, p.brand).specs.slice(0, 3).join(", "), n = m.list.filter((y) => best(y).stock).length, img = p.image ?? m.lead.image; return <div key={m.full} className="dl-c">
      <a href={`/produit/${p.slug}/`}><span className="dl-i">{img && <img src={img} srcSet={set(img)} sizes="160px" alt="" width={160} height={160} />}</span><b>{m.full}</b><small>{sp || "\u00a0"}</small>
        <strong>{m.on ? eur(o.price) : "Indisponible"}</strong><span className="dl-m">{m.on ? `chez ${o.name}, le ${date(o.date)}` : "\u00a0"}</span></a>
      <dl><div><dt>Versions en stock</dt><dd>{n}</dd></div><div><dt>Plus bas connu, toutes versions</dt><dd>{eur(m.low)}<small>{date(m.lowDate)}{m.lowArchive && ", archive"}{m.lowNom && <> · {m.lowNom}</>}</small></dd></div></dl>
      <VoirMagasin p={p} zone="comparer" nom={m.full} /></div>; })}
      <div className="dl-e">{g === null || !x ? <span>Pas d’écart à calculer aujourd’hui</span> : x.mode === "different" ? <><span>Pas la même version</span><small>{x.ca} contre {x.cb}</small></> : g === 0 ? <b>Même prix</b> : <><b>{eur(Math.abs(g))}</b><span>de moins pour {moins(g)}</span><small>{x.mode === "egal" ? `à version égale, ${x.n}` : "au prix d’entrée"}</small></>}</div></div>
    {x?.mode === "egal" && [d.a, d.b].some((m) => m.list[0] !== vue(m, m === d.a ? 0 : 1) && m.min < (m === d.a ? x.pa : x.pb)) && <p className="dl-p">Prix d’entrée : {[d.a, d.b].filter((m) => m.min < (m === d.a ? x.pa : x.pb)).map((m, i) => <span key={m.full}>{i > 0 && " ; "}{m.full} dès <a href={`/produit/${m.list[0].slug}/`}>{eur(m.min)}</a>{m.caps.find((y) => y.p === m.list[0]) && ` en ${m.caps.find((y) => y.p === m.list[0])!.name}`}</span>)}.</p>}
    {x?.mode === "different" && cm && <p className="dl-p">En {cm.n}, l’écart serait de {eur(Math.abs(ecart(cm.a.min, cm.b.min)))} pour {moins(ecart(cm.a.min, cm.b.min))}, mais {cm.a.isolee && cm.b.isolee ? "les deux prix sont des annonces isolées" : `le prix relevé pour ${cm.a.isolee ? d.a.full : d.b.full} est une annonce isolée`}, vue trop peu de fois pour fonder une comparaison.</p>}
    {x?.mode === "different" && !cm && <p className="dl-p">Aucune version commune en stock aujourd’hui.</p>}
    {caps.length > 0 && <><h2>Prix par version</h2><div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix par version"><table className="qa-table qa-et dl-t"><thead><tr><th scope="col">Version</th><th scope="col">{d.a.full}</th><th scope="col">{d.b.full}</th><th scope="col">Le moins cher</th></tr></thead><tbody>{caps.map((n) => { const x = at(d.a, n), y = at(d.b, n), e = x && y ? ecart(x.min, y.min) : null; return <tr key={n}><th scope="row">{n}</th>{[x, y].map((v, i) => <td key={i} data-l={i ? d.b.full : d.a.full}>{v ? <><a href={`/produit/${v.p.slug}/`} className={e !== null && (i ? e > 0 : e < 0) ? "me" : undefined}>{eur(v.min)}</a>{v.isolee && <small>annonce isolée</small>}</> : <small>Pas en stock</small>}</td>)}<td data-l="Le moins cher">{e === null ? <small>Pas comparable</small> : x!.isolee || y!.isolee ? <small>Écart indicatif : {eur(Math.abs(e))} pour {moins(e)}</small> : e === 0 ? <small>Même prix</small> : <><b>{moins(e)}</b><small>{eur(Math.abs(e))} de moins</small></>}</td></tr>; })}</tbody></table></div></>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ ([?:])/g, " $1")}</summary><p>{x.a}</p></details>)}</section>
    {near.length > 0 && <><h2>Autres duels</h2><div className="dcs">{near.slice(0, 6).map((x) => <DuelCard key={x.slug} d={x} />)}</div></>}
    <h2>Voir aussi</h2><div className="chips"><a href="/comparer/">Choisir deux modèles</a>{brand && <a href={brand.path}>{brand.h1}</a>}<a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one}</a></div>
  </>);
}
