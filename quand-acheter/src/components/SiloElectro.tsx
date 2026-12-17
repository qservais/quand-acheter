import { Chiffres30 } from "@/components/BlocSoldes";
import { inStock, rond } from "@/lib/data";
import type { Family } from "@/lib/families";
import { members } from "@/lib/families";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { estElectro, generations, generationsRayon, HUB, hubOk, marques, rayonsElectro, type Lignee } from "@/lib/silo-electro";
import { le, stats30 } from "@/lib/soldes-silo";
import "./silo-electro.css";
// Silo électroménager (lib/silo-electro) : bloc de données et maillage, sur les mères (/meilleur-moment-pour-acheter/{rayon}/) et les filles (/quand-acheter/{famille}/).
// Site belge en français seulement (comme SoldesSilo) : rien sur wanneerkopen.com ni sur la variante France.
// En dessous de MIN modèles suivis depuis 14 jours, pas de chiffres pour une famille.
const MIN = 5;
const jours = (p: { history: { d: string }[] }) => new Set(p.history.map((h) => h.d)).size;
// Frise des générations d'une gamme : le prix du jour le plus bas de chaque numéro, à l'échelle, et le premier prix que nos données connaissent.
export function Generations({ l }: { l: Lignee[] }) {
  if (!l.length) return null;
  return (<div className="se-gens">{l.map((x) => { const max = Math.max(...x.gens.map((g) => g.des)), e = Math.round(x.ecart * 100);
    return <figure key={x.l} className="se-gen"><figcaption><b>{x.l}</b> : {e === 0 ? "même prix de départ" : `${e > 0 ? "+" : "−"}${Math.abs(e)} %`} entre {x.gens[0].nom} et {x.gens.at(-1)!.nom}, au prix du jour</figcaption>
      <ol>{x.gens.map((g) => <li key={g.g}><span className="se-gn">{g.nom}</span><span className="se-bar"><i style={{ width: `${Math.max(6, (g.des / max) * 100)}%` }} /></span>
        <a href={`/produit/${g.p.slug}/`}>dès <b>{rond(g.des)}</b></a><small>{g.n} modèle{g.n > 1 ? "s" : ""} · premier prix connu le {le(g.vu)}</small></li>)}</ol></figure>; })}
    <p className="muted">Numéros de génération donnés par le fabricant ; prix du jour en stock, tous magasins suivis. Une génération plus récente n’est pas toujours plus chère : comparez à équipement égal.</p></div>);
}
const chips = (l: [string, string][], ici?: string) => <div className="chips">{l.map(([h, t]) => <a key={h} href={h} aria-current={h === ici ? "page" : undefined}>{t}</a>)}</div>;
// Liens du silo : page d'entrée, mères des autres rayons, soldes du rayon.
function Maillage({ cat, ici }: { cat: string; ici: string }) {
  const r = rayonsElectro(), x = r.find((y) => y.c.slug === cat);
  return (<><h2>Quand acheter son électroménager</h2>
    {chips([...(hubOk() ? [[HUB, "Tout l’électroménager"] as [string, string]] : []), ...r.map((y): [string, string] => [`/meilleur-moment-pour-acheter/${y.c.slug}/`, `Quand acheter ${y.c.one}`]),
      ...(x?.soldes ? [[`/soldes/${cat}/`, `Soldes ${x.c.name.toLowerCase()}`] as [string, string]] : [])], ici)}</>);
}
export default function SiloElectro({ cat, famille }: { cat: string; famille?: Family }) {
  if (LANGUE !== "fr" || PAYS !== "BE" || !estElectro(cat)) return null;
  const c = rayonsElectro().find((y) => y.c.slug === cat)!.c;
  if (famille) {
    const s = stats30(members(famille).filter((p) => inStock(p) && jours(p) >= 14)), g = generations(famille);
    return (<section className="se" aria-labelledby="se-f">
      <h2 id="se-f">{famille.name[0].toUpperCase() + famille.name.slice(1)} : ce que montrent nos relevés</h2>
      {s.n >= MIN ? <><p className="stat">Prix du jour comparé au plus bas relevé de chaque modèle, sur les {s.n} modèles suivis depuis au moins 14 jours.</p><Chiffres30 s={s} /></>
        : <p className="stat">Moins de {MIN} modèles suivis depuis 14 jours : la comparaison avec leur plus bas relevé s’affichera ici dès qu’elle sera fiable.</p>}
      {g.length > 0 && <><h3>Ancienne ou nouvelle génération</h3><Generations l={g} /></>}
      <Maillage cat={cat} ici={`/quand-acheter/${famille.slug}/`} /></section>);
  }
  const m = marques(cat), g = generationsRayon(cat), max = Math.max(0, ...m.map((x) => x.med));
  return (<section className="se" aria-labelledby="se-m">
    {m.length >= 2 && <><h2 id="se-m">{c.name} : le prix du jour, marque par marque</h2>
      <div className="qa-wrap" tabIndex={0} role="group" aria-label={`Prix par marque : ${c.name}`}><table className="qa-table se-m"><thead><tr><th scope="col">Marque</th><th scope="col">En stock</th><th scope="col">Prix médian</th><th scope="col">Le moins cher</th></tr></thead><tbody>
        {m.slice(0, 12).map((x) => <tr key={x.nom}><th scope="row">{x.fille ? <a href={`/quand-acheter/${x.fille.slug}/`}>{x.nom}</a> : x.nom}</th><td>{x.n} modèles</td><td><span className="se-bar"><i style={{ width: `${Math.max(6, (x.med / max) * 100)}%` }} /></span>{rond(x.med)}</td><td><a href={`/produit/${x.p.slug}/`}>{rond(x.min)}</a></td></tr>)}</tbody></table></div>
      <p className="muted">Un modèle compté une fois, toutes couleurs et versions réunies ; marques d’au moins 3 modèles en stock.</p></>}
    {g.length > 0 && <><h2>Ancienne ou nouvelle génération : l’écart du jour</h2><Generations l={g} /></>}
    <Maillage cat={cat} ici={`/meilleur-moment-pour-acheter/${cat}/`} /></section>);
}
