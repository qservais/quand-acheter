import Name from "./Name";
import { eur } from "@/lib/data";
import type { Gap } from "@/lib/collections";
import { set } from "@/lib/market";
export default function Gaps({ list }: { list: Gap[] }) {
  return <ul className="gaps">{list.map((x) => <li key={x.p.id}><a href={`/produit/${x.p.slug}/`}>{x.p.image && <img src={x.p.image} srcSet={set(x.p.image)} sizes="96px" alt="" width={96} height={96} loading="lazy" decoding="async" />}<span className="g-n"><Name name={x.p.name} /></span><span className="g-p"><b>{eur(x.from.price)}</b><small>{x.from.name}</small></span><span className="g-p far"><span>{eur(x.to.price)}</span><small>contre {x.to.name}</small></span><em>{eur(x.gap)} de moins</em></a></li>)}</ul>;
}
