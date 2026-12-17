import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { families, type Family } from "@/lib/families";
import { indexee } from "@/lib/indexee";
import { GUIDES } from "@/lib/guides";
import { guideOk } from "@/lib/guides-silos";
import { HUB, MERES, PARENT, filles } from "@/lib/apple";
import { MERE, fillesTv } from "@/lib/tv-silo";
// Maillage des silos « quand acheter » (docs/seo/2026-12-17-silos-quand-acheter.md) : la mère, ses filles ouvertes aux moteurs et les articles reliés,
// sur chaque page du silo, la page courante marquée. Site belge et variante France en français (familles de chaque variante) ; pas sur le site néerlandais.
// Le hub Apple n'existe que sur le site belge.
export const GUIDES_TV = ["tv-attendre-ces-nouveaux-modeles", "televiseur-annee-precedente", "taille-televiseur", "oled-qled-mini-led"];
export const GUIDES_APPLE = ["iphone-17-ou-attendre-iphone-18", "iphone-ancien-ou-nouveau", "macbook-quand-acheter", "ipad-air-11-ou-13-pouces"];
const chips = (l: [string, string][], ici: string) => <div className="chips">{l.map(([h, t]) => <a key={h} href={h} aria-current={h === ici ? "page" : undefined}>{t}</a>)}</div>;
const lien = (f: Family): [string, string] => [`/quand-acheter/${f.slug}/`, f.name];
const lus = (l: string[]): [string, string][] => l.map((s) => GUIDES.find((g) => g.slug === s)).filter((g): g is NonNullable<typeof g> => !!g && guideOk(g)).map((g) => [`/guides/${g.slug}/`, g.short]);
export default function QuandSilo({ silo, ici }: { silo: "tv" | "apple"; ici: string }) {
  if (LANGUE !== "fr") return null;
  if (silo === "tv") { const l = fillesTv().filter(indexee), tailles = l.filter((f) => f.pouces), autres = l.filter((f) => !f.pouces), g = lus(GUIDES_TV);
    return (<section className="silo" aria-labelledby="silo-tv"><h2 id="silo-tv">Tout pour choisir le moment d’acheter une TV</h2>{chips([[MERE, "Quand acheter une TV"]], ici)}
      {tailles.length > 0 && <><h3>Par taille d’écran</h3>{chips(tailles.map(lien), ici)}</>}
      {autres.length > 0 && <><h3>Par marque et par dalle</h3>{chips(autres.map(lien), ici)}</>}
      {g.length > 0 && <><h3>À lire avant d’acheter</h3>{chips(g, ici)}</>}</section>); }
  const g = lus(GUIDES_APPLE), seules = families.filter((f) => PARENT[f.slug] === "" && !MERES.includes(f.slug) && indexee(f));
  return (<section className="silo" aria-labelledby="silo-apple"><h2 id="silo-apple">Quand acheter un produit Apple</h2>
    {PAYS === "BE" && chips([[HUB, "Toutes les gammes Apple"]], ici)}
    {MERES.map((m) => families.find((f) => f.slug === m)).filter((f): f is Family => !!f).map((m) => { const l = filles(m.slug).filter(indexee); return <div key={m.slug}><h3>{m.name}</h3>{chips([lien(m), ...l.map(lien)], ici)}</div>; })}
    {seules.length > 0 && <><h3>Mac de bureau</h3>{chips(seules.map(lien), ici)}</>}
    {g.length > 0 && <><h3>À lire avant d’acheter</h3>{chips(g, ici)}</>}</section>);
}
