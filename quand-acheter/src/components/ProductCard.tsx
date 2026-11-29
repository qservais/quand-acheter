import Link from "next/link";
import { eur, type Product } from "@/lib/data";
import type { Verdict } from "@/lib/score";
export default function ProductCard({ p }: { p: Product & { v: Verdict } }) {
  return (
    <Link href={`/produit/${p.slug}`} className="card">
      {p.image && <img src={p.image} alt="" loading="lazy" width={96} height={96} />}
      <div>
        <strong>{p.name}</strong>
        <div className="row"><span className="price">{eur(p.v.current)}</span><span className={`badge ${p.v.tone}`}>{p.v.label}</span></div>
      </div>
    </Link>
  );
}
