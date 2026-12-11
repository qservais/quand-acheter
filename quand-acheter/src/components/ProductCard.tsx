import { eur, type Product } from "@/lib/data";
import Name from "./Name";
import { best } from "@/lib/offers";
import { quote, set } from "@/lib/market";
import type { Verdict } from "@/lib/score";
import { groupe } from "@/lib/variantes";
import { petite } from "@/lib/vignette";
import { facing as trouve, etiquettes } from "@/lib/facings";
// Attributs vides omis plutôt que passés à undefined : chaque « $undefined » pèse dans la charge RSC, répétée sur 240 cartes par rayon.
export default function ProductCard({ p, lead, data, modele, facing }: { p: Product & { v: Verdict }; lead?: boolean; data?: boolean; modele?: boolean; facing?: string }) {
  const q = quote(p), bo = best(p), g = modele ? groupe(p) : undefined; // modele : la carte représente toutes ses versions
  const prix = bo.stock ? bo.price : p.v.current, auPlusBas = Math.round(p.v.minAll * 100) >= Math.round(prix * 100); // même prix que la carte : pas de doublon
  const ss = p.image ? set(p.image) : undefined, f = facing ? trouve(p.category) : undefined, k = f?.carte?.(p, !!g) ?? null; // facing du rayon : sa façon de montrer le prix (au kilo, à l'écran…)
  return (<a href={`/produit/${p.slug}/`} className="product"{...(data ? { "data-p": bo.stock ? bo.price : p.v.current, "data-b": p.brand ?? "", "data-s": bo.stock ? 1 : 0, "data-d": Math.round((p.v.current / Math.max(...p.history.map((h) => h.p)) - 1) * 1000), ...(f?.reperes ? { "data-f": etiquettes(f, p.category, p) } : {}) } : {})}>
    <span className="shot">{p.image && <img src={p.image} {...(ss ? { srcSet: ss } : {})} sizes="(max-width:760px) 36vw, 20vw" alt="" {...(lead ? { fetchPriority: "high" as const } : { loading: "lazy" as const, decoding: "async" as const })} width={500} height={500} {...(petite(p.image) ? { className: "pt" } : {})} />}{(p.v.tone !== "none" || p.v.label === "Indisponible") && <span className={`tag ${p.v.tone}`}>{p.v.label}</span>}
      <span className="detail">{auPlusBas ? <span>Jamais vu aussi bas</span> : <><span>Plus bas relevé</span><b>{eur(p.v.minAll)}</b></>}</span>{k?.puce}</span>
    <span className="line1">{g ? <Name name={g.base} note={`${g.list.length} ${k?.note ?? "versions"}`} /> : <Name name={p.name} />}{k?.prix ?? <b>{g && <small className="des">dès </small>}{eur(prix)}</b>}</span>
    {k?.sous ?? (!bo.own && bo.stock && <span className="via">chez {bo.name}</span>)}
    {q.change !== 0 && <span className={`delta ${q.change < 0 ? "down" : "up"}`}>{q.change < 0 ? "▼" : "▲"} {eur(Math.abs(q.change))}</span>}
  </a>);
}
