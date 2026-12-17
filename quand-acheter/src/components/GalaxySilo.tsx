import type { CSSProperties } from "react";
import { LANGUE } from "@/lib/langue";
import { eur } from "@/lib/data";
import { families } from "@/lib/families";
import { GUIDES } from "@/lib/guides";
import { le } from "@/lib/soldes-silo";
import { baisses, duelsGen, ecartLignes, estGs, frises, generations, genDe, GS_MERE, gsOk, nomLigne, ultraDe, versions } from "@/lib/galaxy-s";
// Silo Galaxy S (lib/galaxy-s) : frise des générations, baisse mesurée, écart S / S+ / Ultra, plus bas relevé par version, puis le maillage du silo.
// Sur la mère /quand-acheter/samsung-galaxy-s/ et ses filles par génération. Chaque bloc ne s'affiche qu'avec ses données ; aucune date de sortie.
// Textes pas encore traduits : seulement en français (le site néerlandais garde la page commune des familles).
const pc = (x: number) => `${Math.round(x * 100)} %`;
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
export default function GalaxySilo({ slug }: { slug: string }) {
  if (LANGUE !== "fr" || !estGs(slug)) return null;
  const g = genDe(slug), ultra = ultraDe(slug), gens = generations().filter((x) => x.des != null), neuve = gens.at(-1)?.g;
  // La génération de la page (mère : la plus récente qui a déjà une suivante, pour la baisse ; la plus récente, pour l'écart S / S+ / Ultra).
  const gb = g ?? [...gens].reverse().find((x) => gens.some((y) => y.g > x.g))?.g, b = gb != null ? baisses(gb) : null, bl = b ? b.l.filter((x) => !ultra || /Ultra/.test(x.nom)) : [];
  const e = !ultra && (g ?? neuve) != null ? ecartLignes((g ?? neuve)!) : null;
  const duels = g != null ? [...duelsGen(g - 1), ...duelsGen(g)].filter((d) => !ultra || /Ultra/.test(d.nom)) : [];
  const vs = versions(g ?? undefined).filter((v) => v.prix != null && (!ultra || v.l === "Ultra")), fr = frises().filter((x) => !ultra || x.l === "Ultra");
  const silo = families.filter((x) => estGs(x.slug) && gsOk(x.slug)), guide = GUIDES.find((x) => x.slug === "galaxy-s26-ou-attendre-s27");
  return (<>
    {fr.length > 0 && <figure className="tc-gens" aria-labelledby="gs-frise-t">
      <figcaption id="gs-frise-t" className="tc-t">Les Galaxy S suivis, génération par génération <small>prix le plus bas en stock aujourd’hui, au stockage de la plus récente quand il existe</small></figcaption>
      <ol className="tc-lignes">{fr.map((l) => <li key={l.l}>
        <ol className="tc-frise" style={{ "--k": l.noeuds.length } as CSSProperties}>{l.noeuds.map((x, i) => <li key={x.slug} className={i === l.noeuds.length - 1 ? "neuf" : undefined}><a href={`/produit/${x.slug}/`} aria-current={x.g === g ? "true" : undefined}>
          <i aria-hidden="true" /><b>{x.nom}</b><span className="tc-px">{eur(x.prix)}{x.go && <small> en {x.go >= 1024 ? `${x.go / 1024} To` : `${x.go} Go`}</small>}</span>
          {i === l.noeuds.length - 1 ? <small className="tc-tag">la plus récente</small> : x.moins != null && Math.abs(x.moins) >= 1 ? <small className={`tc-tag ${x.moins > 0 ? "moins" : "plus"}`}>{x.moins > 0 ? `${eur(x.moins)} de moins` : `${eur(-x.moins)} de plus`}</small> : null}
        </a></li>)}</ol></li>)}</ol>
      {gens.some((x) => x.depuis < x.releve) && <p className="tc-v">Premier prix connu dans nos relevés et archives{" "}: {gens.filter((x) => x.depuis < x.releve).map((x) => `Galaxy S${x.g}, ${court(x.depuis)}`).join(" ; ")}. Ce n’est pas une date de sortie.</p>}
    </figure>}
    {b?.suite && g == null && b.ok && b.mediane != null && b.mediane >= 0.01 && <p className="stat">Depuis le premier prix du Galaxy S{b.suite.g} dans nos relevés ({le(b.suite.depuis)}), le {silo.some((x) => x.slug === `samsung-galaxy-s${b.g}`) ? <a href={`/quand-acheter/samsung-galaxy-s${b.g}/`}>Galaxy S{b.g}</a> : <>Galaxy S{b.g}</>} a baissé de <b>{pc(b.mediane)}</b> en médiane, sur {b.l.length} versions suivies (détail sur sa page).</p>}
    {b && g != null && bl.length >= (ultra ? 2 : 3) && <section aria-labelledby="gs-baisse-t"><h2 id="gs-baisse-t">{b.suite ? `Le Galaxy S${b.g} depuis l’arrivée du S${b.suite.g}` : `Le Galaxy S${b.g}${ultra ? " Ultra" : ""} depuis son premier prix connu`}</h2>
      <p>{b.suite ? <>Premier prix du Galaxy S{b.suite.g} dans nos relevés et archives{" "}: {le(b.suite.depuis)}. Pour chaque version du S{b.g}, son dernier prix connu avant cette date, contre le prix le plus bas du jour.</>
        : <>Pour chaque version, son premier prix connu (relevé ou archive), contre le prix le plus bas du jour.</>}
        {!ultra && b.ok && b.mediane != null && <> Baisse médiane{" "}: <b>{b.mediane >= 0 ? `−${pc(b.mediane)}` : `+${pc(-b.mediane)}`}</b> sur {bl.length} versions.</>}</p>
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Baisse mesurée par version"><table className="qa-table"><thead><tr><th scope="col">Version</th><th scope="col">Avant</th><th scope="col">Aujourd’hui</th><th scope="col">Écart</th></tr></thead>
        <tbody>{bl.map((x) => <tr key={x.nom}><th scope="row"><a href={`/produit/${x.slug}/`}>{x.nom}</a></th><td>{eur(x.avant)}<small>{le(x.le)}{x.archive ? ", archive" : ""}</small></td><td><b>{eur(x.prix)}</b><small>{x.chez}</small></td><td>{x.off >= 0.005 ? `−${pc(x.off)}` : x.off <= -0.005 ? `+${pc(-x.off)}` : "="}</td></tr>)}</tbody></table></div>
    </section>}
    {e && <section aria-labelledby="gs-ecart-t"><h2 id="gs-ecart-t">{e.prix.map((x) => x.nom.replace(`Galaxy S${e.g}`, `S${e.g}`)).join(", ").replace(/, ([^,]+)$/, " ou $1")} : l’écart du jour en {e.go >= 1024 ? `${e.go / 1024} To` : `${e.go} Go`}</h2>
      <ol className="tc-frise" style={{ "--k": e.prix.length } as CSSProperties}>{e.prix.map((x, i) => <li key={x.l}><a href={`/produit/${x.slug}/`}><i aria-hidden="true" /><b>{x.nom}</b><span className="tc-px">{eur(x.prix)}</span>
        {i > 0 && <small className="tc-tag plus">{eur(x.prix - e.prix[0].prix)} de plus que le {nomLigne(e.g, "S")}</small>}</a></li>)}</ol>
    </section>}
    {duels.length > 0 && <section aria-labelledby="gs-duel-t"><h2 id="gs-duel-t">Génération d’avant ou plus récente, au même stockage</h2>
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Génération d’avant ou plus récente"><table className="qa-table"><thead><tr><th scope="col">Génération d’avant</th><th scope="col">Plus récente</th><th scope="col">Écart du jour</th></tr></thead>
        <tbody>{duels.map((d) => <tr key={d.vieux.nom}><th scope="row"><a href={`/produit/${d.vieux.slug}/`}>{d.vieux.nom}</a><small>{eur(d.vieux.prix)}</small></th><td><a href={`/produit/${d.neuf.slug}/`}>{d.neuf.nom}</a><small>{eur(d.neuf.prix)}</small></td>
          <td>{Math.abs(d.moins) < 1 ? "même prix" : d.moins > 0 ? `${eur(d.moins)} de moins pour l’ancienne` : `${eur(-d.moins)} de plus pour l’ancienne`}</td></tr>)}</tbody></table></div>
    </section>}
    {vs.length > 0 && <section aria-labelledby="gs-bas-t"><h2 id="gs-bas-t">Plus bas relevé par version</h2>
      <p className="muted">Tous magasins suivis confondus, une ligne par génération, modèle et stockage (couleurs regroupées). Archives de prix publics comprises, signalées.</p>
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Plus bas relevé par version"><table className="qa-table"><thead><tr><th scope="col">Version</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas relevé</th><th scope="col">Écart</th></tr></thead>
        <tbody>{vs.map((v) => <tr key={v.nom}><th scope="row"><a href={`/produit/${v.slug}/`}>{v.nom}</a><small>{v.fiches} {v.fiches > 1 ? "fiches" : "fiche"}</small></th><td><b>{eur(v.prix!)}</b><small>{v.chez}</small></td>
          <td>{eur(Math.min(v.bas, v.prix!))}<small>{v.prix! < v.bas ? "aujourd’hui" : `le ${le(v.basLe)}${v.archive ? ", archive" : ""}`} · depuis le {le(v.depuis)}</small></td>
          <td>{v.etat === "bas" ? <span className="lowtag">Au plus bas</span> : v.etat === "stable" ? "Prix stable" : v.etat === "recent" ? <small>Suivi récent</small> : `+${pc(v.prix! / v.bas - 1)}`}</td></tr>)}</tbody></table></div>
    </section>}
    <section aria-labelledby="gs-silo-t"><h2 id="gs-silo-t">Tout sur les Galaxy S</h2>
      <div className="chips">{silo.map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`} aria-current={x.slug === slug ? "page" : undefined}>{x.slug === GS_MERE ? "Quand acheter un Galaxy S" : `Prix ${x.name.replace(/^Samsung /, "")}`}</a>)}
        {guide && <a href={`/guides/${guide.slug}/`}>{guide.short}</a>}<a href="/meilleur-moment-pour-acheter/smartphones/">Quand acheter un smartphone</a></div>
    </section>
  </>);
}
