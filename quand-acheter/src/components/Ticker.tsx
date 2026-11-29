import Link from "next/link";
import TickerShell from "./TickerShell";
import { eur } from "@/lib/data";
import type { Quote } from "@/lib/market";
// Bandeau de cotations : les produits qui ont bougé, sinon les derniers prix relevés.
export default function Ticker({ items }: { items: Quote[] }) {
  const row = (hidden: boolean) => (<div className="ticker-row" aria-hidden={hidden || undefined}>
    {items.map((p) => (<Link key={p.slug} href={`/produit/${p.slug}`} tabIndex={hidden ? -1 : undefined}>
      <span>{p.name}</span> <b>{eur(p.price)}</b>{p.change !== 0 && <i className={p.change < 0 ? "down" : "up"}>{p.change < 0 ? "▼" : "▲"} {Math.abs(p.changePct).toLocaleString("fr-BE", { maximumFractionDigits: 1 })} %</i>}
    </Link>))}</div>);
  return <TickerShell><div className="ticker-track">{row(false)}{row(true)}</div></TickerShell>;
}
