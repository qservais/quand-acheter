import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Follow from "@/components/Follow";
import ProductCard from "@/components/ProductCard";
import { SITE_URL } from "../../../../config/site.mjs";
import PriceChart from "@/components/PriceChart";
import { elsewhere } from "@/lib/market";
import { allProducts, product, category, withVerdict, buyUrl, merchant, eur, indexable, byCategory, MONTHS } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return allProducts().map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = product((await params).slug); if (!p) return {};
  const v = withVerdict(p).v;
  return {
    title: `${p.name} : historique du prix et bon moment pour acheter`,
    description: `${p.name} à ${eur(v.current)} chez ${merchant(p.merchant).name}. Plus bas relevé : ${eur(v.minAll)}. Verdict : ${v.label}.`,
    alternates: { canonical: `/produit/${p.slug}/` },
    robots: { index: indexable(p), follow: true }, // au moins 3 dates de prix réelles
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p0 = product((await params).slug); if (!p0) notFound();
  const p = withVerdict(p0), v = p.v, c = category(p.category)!, m = merchant(p.merchant);
  const own = p.history.filter((h) => !h.a), month = new Date().getMonth() + 1, high = Math.max(...own.map((h) => h.p));
  const faq = [
    { q: `Est-ce le bon moment pour acheter ${p.name} ?`, a: `${v.label}. ${v.reason}` },
    { q: `Quel est le prix le plus bas de ${p.name} ?`, a: `Le plus bas prix relevé chez ${m.name} est ${eur(v.minAll)} (suivi depuis ${v.days} jours).` },
    { q: `Quand acheter des ${c.name.toLowerCase()} ?`, a: `En général : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}. ${c.why}` },
  ];
  const all = p.history.map((h) => h.p), lo = Math.min(...all), hi = Math.max(...all), first = p.history[0];
  const near = byCategory(p.category).filter((x) => x.id !== p.id).map(withVerdict).sort((a, b) => Math.abs(a.v.current - v.current) - Math.abs(b.v.current - v.current)).slice(0, 4);
  const date = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric" });
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` }, { "@type": "ListItem", position: 2, name: c.name, item: `${SITE_URL}/meilleur-moment-pour-acheter/${c.slug}/` }, { "@type": "ListItem", position: 3, name: p.name }] },
    { "@context": "https://schema.org", "@type": "Product", name: p.name, image: p.image || undefined, gtin13: p.gtin || undefined,
      brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
      offers: { "@type": "Offer", price: v.current, priceCurrency: "EUR", url: p.url, seller: { "@type": "Organization", name: m.name },
        availability: p.history.at(-1)!.s ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <p className="muted crumb"><Link href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link></p>
    <div className="sheet">
      <div className="shot">{p.image && <img src={p.image} alt={p.name} width={420} height={420} />}</div>
      <div>
        <h1 className="name">{p.name}</h1>
        <div className={`call ${v.tone}`}>
          <span>Notre avis</span><strong>{v.label}</strong>
          <p>{v.reason}</p>
          {v.tone === "none" && <p>{c.bestMonths.includes(month) ? `${MONTHS[month - 1][0].toUpperCase() + MONTHS[month - 1].slice(1)} est souvent un bon mois pour les ${c.name.toLowerCase()}.` : `Bons mois pour les ${c.name.toLowerCase()} : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}.`}</p>}
          {v.fakePromo && <p><b>Promo à relativiser :</b> le prix a été remonté ces 30 derniers jours avant de baisser. Plus bas sur 90 jours : {eur(v.min90)}.</p>}
        </div>
        {v.days >= 14 && high > v.minAll && <div className="gauge"><div><i style={{ left: `${((v.current - v.minAll) / (high - v.minAll)) * 100}%` }} /></div><span>Plus bas {eur(v.minAll)}</span><span>Plus haut {eur(high)}</span></div>}
        <h2 className="where">Où l’acheter</h2>
        <ul className="offers">
          <li className="best"><span><b>{m.name}</b><small>{!p.history.at(-1)!.s ? "Indisponible au dernier relevé" : own.length > 1 ? `${own.length} relevés` : "Premier relevé"}</small></span><b>{eur(v.current)}</b><a className="btn" href={buyUrl(p)} rel="sponsored nofollow noopener" target="_blank">Voir chez {m.name}</a></li>
        </ul>
        <p className="also">Comparer aussi : {elsewhere(p.name).map((o, i) => <span key={o.name}>{i > 0 && " · "}<a href={o.url} rel={`${o.aff ? "sponsored " : ""}nofollow noopener`} target="_blank">{o.name}</a></span>)}</p>
        <Follow slug={p.slug} name={p.name} price={v.current} />
      </div>
    </div>
    <h2>Évolution du prix de {p.name}</h2>
    <p className="lead">{p.name} coûte {eur(v.current)} chez {m.name} au {date(p.lastSeen)}. {p.history.length > 1 ? `Depuis le ${date(first.d)}, les prix retrouvés vont de ${eur(lo)} à ${eur(hi)}.` : ""}</p>
    <PriceChart history={p.history} merchant={m.name} />
    <h2>Questions fréquentes</h2>
    {faq.map((f) => <details key={f.q} open><summary>{f.q}</summary><p>{f.a}</p></details>)}
    {near.length > 0 && <><h2>Dans le même budget</h2><div className="products">{near.map((x) => <ProductCard key={x.id} p={x} />)}</div></>}
  </>);
}
