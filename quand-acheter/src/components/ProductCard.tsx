import { eur, type Product } from "@/lib/data";
import Name from "./Name";
import { best } from "@/lib/offers";
import { quote, set } from "@/lib/market";
import type { Verdict } from "@/lib/score";
import { groupe } from "@/lib/variantes";
export default function ProductCard({ p, lead, data, modele }: { p: Product & { v: Verdict }; lead?: boolean; data?: boolean; modele?: boolean }) {
  const q = quote(p), bo = best(p), g = modele ? groupe(p) : undefined; // modele : la carte représente toutes ses versions
  return (<a href={`/produit/${p.slug}/`} className="product"{...(data ? { "data-p": bo.stock ? bo.price : p.v.current, "data-b": p.brand ?? "", "data-s": bo.stock ? 1 : 0, "data-d": Math.round((p.v.current / Math.max(...p.history.map((h) => h.p)) - 1) * 1000) } : {})}>
    <span className="shot">{p.image && <img src={p.image} srcSet={set(p.image)} sizes="(max-width:760px) 36vw, 20vw" alt="" {...(lead ? { fetchPriority: "high" as const } : { loading: "lazy" as const, decoding: "async" as const })} width={500} height={500} />}{(p.v.tone !== "none" || p.v.label === "Indisponible") && <span className={`tag ${p.v.tone}`}>{p.v.label}</span>}
      <span className="detail"><span>Plus bas relevé</span><b>{eur(p.v.minAll)}</b></span></span>
    <span className="line1">{g ? <Name name={g.base} note={`${g.list.length} versions`} /> : <Name name={p.name} />}<b>{g && <small className="des">dès </small>}{eur(bo.stock ? bo.price : p.v.current)}</b></span>{!bo.own && bo.stock && <span className="via">chez {bo.name}</span>}
    {q.change !== 0 && <span className={`delta ${q.change < 0 ? "down" : "up"}`}>{q.change < 0 ? "▼" : "▲"} {eur(Math.abs(q.change))}</span>}
  </a>);
}
