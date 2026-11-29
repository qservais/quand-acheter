import { eur, type Product } from "@/lib/data";
import { quote, set } from "@/lib/market";
import type { Verdict } from "@/lib/score";
export default function ProductCard({ p, lead }: { p: Product & { v: Verdict }; lead?: boolean }) {
  const q = quote(p);
  return (<a href={`/produit/${p.slug}/`} className="product">
    <span className="shot">{p.image && <img src={p.image} srcSet={set(p.image)} sizes="(max-width:760px) 36vw, 20vw" alt="" {...(lead ? { fetchPriority: "high" as const } : { loading: "lazy" as const, decoding: "async" as const })} width={500} height={500} />}{(p.v.tone !== "none" || p.v.label === "Indisponible") && <span className={`tag ${p.v.tone}`}>{p.v.label}</span>}
      <span className="detail"><span>Plus bas relevé</span><b>{eur(p.v.minAll)}</b></span></span>
    <span className="line1"><span>{p.name}</span><b>{eur(p.v.current)}</b></span>
    {q.change !== 0 && <span className={`delta ${q.change < 0 ? "down" : "up"}`}>{q.change < 0 ? "▼" : "▲"} {eur(Math.abs(q.change))}</span>}
  </a>);
}
