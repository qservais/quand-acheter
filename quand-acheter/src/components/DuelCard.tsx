import { rond } from "@/lib/data";
import { set } from "@/lib/market";
import type { Duel } from "@/lib/versus";
// Deux modèles face à face : image, nom, prix, et l'écart.
export default function DuelCard({ d }: { d: Duel }) {
  const g = d.a.on && d.b.on ? Math.round((d.a.min - d.b.min) * 100) / 100 : null, win = g === null || g === 0 ? null : g > 0 ? d.b : d.a;
  return (<a className="dc" href={`/comparer/${d.slug}/`}>
    <span className="sr">{d.a.full} ou {d.b.full}</span>
    <span className="dc-v" aria-hidden="true">{[d.a, d.b].map((m, i) => <span key={m.full} className={win === m ? "win" : ""}><span className="dc-i">{m.lead.image && <img src={m.lead.image} srcSet={set(m.lead.image)} sizes="(max-width:760px) 36vw, 160px" alt="" width={200} height={200} loading="lazy" decoding="async" />}</span><b>{m.full}</b><em>{m.on ? <>dès {rond(m.min)}</> : "Indisponible"}</em>{i === 0 && <i>ou</i>}</span>)}</span>
    <span className="dc-g">{g === null ? "Un des deux est indisponible" : g === 0 ? "Même prix aujourd’hui" : <><b>{rond(Math.abs(g))}</b> de moins pour {win!.full}</>}</span>
  </a>);
}
