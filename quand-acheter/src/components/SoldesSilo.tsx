import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { nextSales } from "@/lib/events";
import { rayonsSoldes } from "@/lib/soldes";
import { blocOk, soldesMagasins, vraiesPromosOk } from "@/lib/soldes-silo";
import { GUIDES, GUIDES_SOLDES } from "@/lib/guides";
// « Tout sur les soldes » : la page mère et ses filles ouvertes aux moteurs, sur chaque page du silo (lib/soldes-silo).
// Pages belges en français seulement : absentes du site néerlandais (scripts/nl.mjs) et de la variante France (scripts/france.mjs).
export default function SoldesSilo({ ici, rayons = true }: { ici: string; rayons?: boolean }) {
  if (LANGUE !== "fr" || PAYS !== "BE") return null;
  const s = nextSales(), y = s.from.slice(0, 4), mags = soldesMagasins().filter((x) => x.ok);
  const l: [string, string][] = [["/soldes/", `${s.name} ${y}`], ["/soldes/dates/", `Calendrier des soldes ${y}`], ["/soldes/periode-d-attente/", "Période d’attente"], ...(vraiesPromosOk() ? [["/soldes/vraies-promos/", "Vraie ou fausse promo ?"] as [string, string]] : [])];
  // Rayons : une douzaine de pastilles visibles, le reste replié (45 pastilles prenaient trois écrans de téléphone au bas de chaque page) ; les liens restent dans la page.
  const VISIBLES = 12, r = rayonsSoldes().map((c): [string, string] => [`/soldes/${c.slug}/`, c.name]);
  const chips = (x: [string, string][]) => <div className="chips">{x.map(([h, t]) => <a key={h} href={h} aria-current={h === ici ? "page" : undefined}>{t}</a>)}</div>;
  return (<section aria-labelledby="sd-silo"><h2 id="sd-silo">Tout sur les soldes</h2>{chips(l)}
    {mags.length > 0 && <><h3>Les soldes par magasin</h3>{chips(mags.map((x) => [x.path, `Soldes ${x.m.name}`]))}</>}
    <h3>À lire avant d’acheter</h3>{chips(GUIDES_SOLDES.map((g) => GUIDES.find((x) => x.slug === g)).filter((g): g is NonNullable<typeof g> => !!g && blocOk(g.bloc)).map((g) => [`/guides/${g.slug}/`, g.short]))}
    {rayons && r.length > 0 && <><h3>Les soldes par rayon</h3>{chips(r.slice(0, VISIBLES))}{r.length > VISIBLES && <details className="az az-c" open={r.slice(VISIBLES).some(([h]) => h === ici)}><summary>Voir les {r.length - VISIBLES} autres rayons</summary>{chips(r.slice(VISIBLES))}</details>}</>}</section>);
}
