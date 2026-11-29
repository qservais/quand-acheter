import { kind, facts } from "@/lib/collections";
import { eur } from "@/lib/data";
import { page as share } from "@/lib/share";
export const metadata = share({ title: "Toutes les marques : prix high-tech en Belgique", description: "Apple, Samsung, Sony, LG, Garmin, Bose : prix du jour et baisses, marque par marque.", path: "/marque/" });
export default function Page() { const l = kind("marque").toSorted((a, b) => a.h1.localeCompare(b.h1, "fr"));
  return (<><h1>Les marques</h1><div className="hub">{l.map((c) => { const f = facts(c.items); return <a key={c.slug} href={c.path}><b>{c.h1}</b><small>{f.here.length} en stock</small><span>dès {eur(f.min!)}</span></a>; })}</div></>); }
