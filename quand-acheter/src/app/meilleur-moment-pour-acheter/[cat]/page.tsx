import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { categories, category, byCategory, withVerdict, MONTHS } from "@/lib/data";

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ cat: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = category((await params).cat); if (!c) return {};
  return { title: `Meilleur moment pour acheter des ${c.name.toLowerCase()} en ${new Date().getFullYear()}`,
    description: `Quand acheter des ${c.name.toLowerCase()} au meilleur prix ? Mois les plus favorables, verdicts produit par produit et historique des prix.`,
    alternates: { canonical: `/meilleur-moment-pour-acheter/${c.slug}` } };
}
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = category((await params).cat); if (!c) notFound();
  const ps = byCategory(c.slug).map(withVerdict);
  const order = { good: 0, ok: 1, wait: 2, none: 3 } as const;
  ps.sort((a, b) => order[a.v.tone] - order[b.v.tone]);
  return (<>
    <h1>Quand acheter des {c.name.toLowerCase()} ?</h1>
    <p>{c.why}</p>
    <h2>Les mois les plus favorables</h2>
    <div className="cal">{MONTHS.map((m, i) => <div key={m} className={c.bestMonths.includes(i + 1) ? "best" : ""}>{m}{c.bestMonths.includes(i + 1) && " ✓"}</div>)}</div>
    <h2>Verdict produit par produit ({ps.length})</h2>
    {ps.length ? <div className="grid-cards">{ps.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <p className="muted">Les premiers produits arrivent avec le prochain relevé.</p>}
  </>);
}
