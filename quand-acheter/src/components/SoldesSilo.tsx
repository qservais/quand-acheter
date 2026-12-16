import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { nextSales } from "@/lib/events";
import { rayonsSoldes } from "@/lib/soldes";
import { soldesMagasins, vraiesPromosOk } from "@/lib/soldes-silo";
// « Tout sur les soldes » : la page mère et ses filles ouvertes aux moteurs, sur chaque page du silo (lib/soldes-silo).
// Pages belges en français seulement : absentes du site néerlandais (scripts/nl.mjs) et de la variante France (scripts/france.mjs).
export default function SoldesSilo({ ici, rayons = true }: { ici: string; rayons?: boolean }) {
  if (LANGUE !== "fr" || PAYS !== "BE") return null;
  const s = nextSales(), y = s.from.slice(0, 4), mags = soldesMagasins().filter((x) => x.ok);
  const l: [string, string][] = [["/soldes/", `${s.name} ${y}`], ["/soldes/dates/", `Dates des soldes ${y}`], ["/soldes/periode-d-attente/", "Période d’attente"], ...(vraiesPromosOk() ? [["/soldes/vraies-promos/", "Vraie ou fausse promo ?"] as [string, string]] : [])];
  const chips = (x: [string, string][]) => <div className="chips">{x.map(([h, t]) => <a key={h} href={h} aria-current={h === ici ? "page" : undefined}>{t}</a>)}</div>;
  return (<section aria-labelledby="sd-silo"><h2 id="sd-silo">Tout sur les soldes</h2>{chips(l)}
    {mags.length > 0 && <><h3>Les soldes par magasin</h3>{chips(mags.map((x) => [x.path, `Soldes ${x.m.name}`]))}</>}
    {rayons && rayonsSoldes().length > 0 && <><h3>Les soldes par rayon</h3>{chips(rayonsSoldes().map((c) => [`/soldes/${c.slug}/`, c.name]))}</>}</section>);
}
