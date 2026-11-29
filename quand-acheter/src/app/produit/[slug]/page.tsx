import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import PriceChart from "@/components/PriceChart";
import { allProducts, product, category, withVerdict, buyUrl, merchant, eur, MONTHS } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return allProducts().map((p) => ({ slug: p.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = product((await params).slug); if (!p) return {};
  const v = withVerdict(p).v;
  return {
    title: `${p.name} : historique du prix et bon moment pour acheter`,
    description: `${p.name} à ${eur(v.current)} chez ${merchant(p.merchant).name}. Plus bas relevé : ${eur(v.minAll)}. Verdict : ${v.label}.`,
    alternates: { canonical: `/produit/${p.slug}` },
    robots: { index: v.days >= 30, follow: true }, // pas d'indexation sans 30 jours de données réelles
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p0 = product((await params).slug); if (!p0) notFound();
  const p = withVerdict(p0), v = p.v, c = category(p.category)!, m = merchant(p.merchant);
  const faq = [
    { q: `Est-ce le bon moment pour acheter ${p.name} ?`, a: `${v.label}. ${v.reason}` },
    { q: `Quel est le prix le plus bas de ${p.name} ?`, a: `Le plus bas prix relevé chez ${m.name} est ${eur(v.minAll)} (suivi depuis ${v.days} jours).` },
    { q: `Quand acheter des ${c.name.toLowerCase()} ?`, a: `En général : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}. ${c.why}` },
  ];
  const ld = [
    { "@context": "https://schema.org", "@type": "Product", name: p.name, image: p.image || undefined, gtin13: p.gtin || undefined,
      brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
      offers: { "@type": "Offer", price: v.current, priceCurrency: "EUR", url: p.url, seller: { "@type": "Organization", name: m.name },
        availability: p.history.at(-1)!.s ? "https://schema.org/InStock" : "https://schema.org/OutOfStock" } },
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <p className="muted"><Link href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link></p>
    <h1>{p.name}</h1>
    <div className="verdict">
      <div className={`big badge-text ${v.tone}`}><span className={`badge ${v.tone}`}>{v.label}</span></div>
      <p>{v.reason}</p>
      {v.fakePromo && <p><strong>⚠ Promo à relativiser :</strong> le prix a été remonté dans les 30 derniers jours avant de baisser ; il reste au-dessus du plus bas des 90 jours ({eur(v.min90)}).</p>}
      <a className="btn" href={buyUrl(p)} rel="sponsored nofollow noopener" target="_blank">Voir chez {m.name} – {eur(v.current)}</a>
    </div>
    <div className="stats">
      <div className="stat"><span className="muted">Prix actuel</span><b>{eur(v.current)}</b></div>
      <div className="stat"><span className="muted">Plus bas 30 j</span><b>{eur(v.min30)}</b></div>
      <div className="stat"><span className="muted">Plus bas 90 j</span><b>{eur(v.min90)}</b></div>
      <div className="stat"><span className="muted">Plus bas relevé</span><b>{eur(v.minAll)}</b></div>
    </div>
    <h2>Historique du prix chez {m.name}</h2>
    <PriceChart history={p.history} />
    <p className="muted">Suivi depuis le {new Date(p.firstSeen).toLocaleDateString("fr-BE")} · {p.history.length} relevés quotidiens.</p>
    <h2>Questions fréquentes</h2>
    {faq.map((f) => <details key={f.q}><summary>{f.q}</summary><p>{f.a}</p></details>)}
  </>);
}
