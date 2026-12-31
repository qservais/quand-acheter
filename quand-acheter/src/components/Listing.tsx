import { auPlusBas } from "@/lib/prix-fiable";
import { marqueDe } from "@/lib/marque";
import EspacePub from "./EspacePub";
import Facts from "@/components/Facts";
import { Fragment } from "react";
import Sort from "./Sort";
import ProductCard from "./ProductCard";
import { chefs } from "@/lib/variantes";
import { date, ldJson } from "@/lib/market";
import { meta, rond } from "@/lib/data";
import { facts, type Item } from "@/lib/collections";
import { SITE_URL } from "../../config/site.mjs";
export type Link = { href: string; label: string };
const nb = (t: string) => t.replace(/ ([?!:;])/g, " $1");
export default function Listing({ logo, h1, crumb, items: tous, faq, links, what, children, apres, max = 48, pub }: { pub?: { cat?: string }; logo?: React.ReactNode; apres?: React.ReactNode; h1: string; crumb: Link[]; items: Item[]; faq: { q: string; a: string }[]; links: { title: string; list: Link[]; suite?: { titre: string; list: Link[] } }[]; what: string; children?: React.ReactNode; max?: number }) {
  const items = chefs(tous), mele = new Set(items.map((p) => p.category)).size > 1, f = facts(tous), day = meta().lastRun?.slice(0, 10) ?? "";
  // Même population et même règle que la mention « Prix record » des cartes (lib/prix-fiable, auPlusBas) : une fiche par modèle, en stock, après une vraie baisse.
  const enStock = facts(items).here, bas = enStock.filter(auPlusBas).length;
  const ld = [{ "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [...crumb, { href: "", label: h1 }].map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.label, ...(c.href ? { item: SITE_URL + c.href } : {}) })) },
    { "@context": "https://schema.org", "@type": "ItemList", name: h1, numberOfItems: items.length, itemListElement: items.slice(0, 30).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/produit/${p.slug}/` })) },
    ...(faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }] : [])];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane">{crumb.map((c, i) => <Fragment key={c.href}>{i > 0 && <span aria-hidden="true">/</span>}<a href={c.href}>{c.label}</a></Fragment>)}</nav>
    <h1 className="qa-h1" data-logo={logo ? "" : undefined}>{logo}{nb(h1)}</h1>
    {f.here.length > 0 && <Facts items={[{ l: "En stock", v: <>{f.here.length.toLocaleString("fr-BE")} {what}</> }, { l: "Prix", v: f.min === f.max ? rond(f.min!) : <>{rond(f.min!)} à {rond(f.max!)}</> }, ...(bas ? [{ l: "Au plus bas relevé", v: <>{bas} sur {enStock.length}</> }] : []), ...(day ? [{ l: "Prix du", v: <time dateTime={day}>{date(day)}</time> }] : [])]} />}
    {/* Pages de sélection et classements : espace publicitaire sous les repères, avant le texte et la liste (jamais entre un titre et ses cartes), lib/regie. */}
    {pub && <EspacePub page="selection" cat={pub.cat} exclure={items.slice(0, max).map((p) => p.id)} />}
    {children}
    <div className="rayon-w">
    {items.length > 12 && <Sort id="rayon" brands={[...new Set(items.slice(0, max).map(marqueDe).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"))} />}
    <div id="rayon" className="products edge full">{items.slice(0, max).map((p, i) => <ProductCard key={p.id} p={p} lead={i < 2} data modele type={mele} />)}</div><div id="rayon-plus" /></div>
    {apres}
    {faq.length > 0 && <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{nb(x.q)}</summary><p>{x.a}</p></details>)}</section>}
    {links.filter((l) => l.list.length).map((l) => <section key={l.title}><h2>{l.title}</h2><div className="chips">{l.list.map((x) => <a key={x.href} href={x.href}>{x.label}</a>)}</div>
      {/* Longue liste (près de 300 marques) : la suite repliée, tous les liens restent dans la page. */}
      {l.suite && l.suite.list.length > 0 && <details className="plus-d"><summary>{l.suite.titre}</summary><div className="chips">{l.suite.list.map((x) => <a key={x.href} href={x.href}>{x.label}</a>)}</div></details>}</section>)}
  </>);
}
