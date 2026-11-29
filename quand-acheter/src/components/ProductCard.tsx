import Link from "next/link";
import { eur, type Product } from "@/lib/data";
import { quote } from "@/lib/market";
import type { Verdict } from "@/lib/score";
export default function ProductCard({ p }: { p: Product & { v: Verdict } }) {
  const q = quote(p);
  return (<Link href={`/produit/${p.slug}`} className="product">
    <span className="shot">{p.image && <img src={p.image} alt="" loading="lazy" width={240} height={240} />}<span className={`tag ${p.v.tone}`}>{p.v.label}</span></span>
    <span className="line1"><span>{p.name}</span><b>{eur(p.v.current)}</b></span>
    {q.change !== 0 && <span className={`delta ${q.change < 0 ? "down" : "up"}`}>{q.change < 0 ? "▼" : "▲"} {eur(Math.abs(q.change))} depuis le relevé précédent</span>}
  </Link>);
}
