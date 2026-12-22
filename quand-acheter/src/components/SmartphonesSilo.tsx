// Silo « smartphones » (docs/seo/2026-12-17-silo-smartphones.md) : réponse directe et chiffres de la page mère, bloc de données des filles par marque.
// Chiffres : src/lib/smartphones-silo.ts, recalculés à chaque publication. Textes en français seulement : rien sur wanneerkopen.com (LANGUE).
import { indexee } from "@/lib/indexee";
import Legende from "@/components/Legende";
import { anAchat } from "@/lib/events";
import { category, meta, MONTHS, rond, type Category } from "@/lib/data";
import { families, type Family } from "@/lib/families";
import { collections } from "@/lib/collections";
import { LANGUE } from "@/lib/langue";
import { reference, le } from "@/lib/soldes-silo";
import { verdictMois } from "@/lib/verdict-mois";
import { CAT, donneesFille, donneesMere, ECART_MIN, ecarts, estFille, type Decote, type Etat } from "@/lib/smartphones-silo";
import Facts from "@/components/Facts";
import TechGenerations from "@/components/facings/tech-generations";
const mois = (l: number[]) => l.toSorted((a, b) => a - b).map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
const pc = (x: number) => `${Math.round(Math.abs(x) * 100)} %`;
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });
// Familles « marque ou gamme » du rayon (sans numéro de génération), filles de ce silo comme des silos iPhone et Galaxy.
const gammes = () => families.filter((f) => f.cat === CAT && !/\d/.test(f.slug) && indexee(f));
const auBas = (e: Etat) => e.sous + e.apresBaisse;
// Mois des pages (config) : repères habituels, pas encore mesurés sur nos relevés. Toujours libellés ainsi, la précaution entière une seule fois par page (sous le calendrier des mois).
// Titre et description de la mère : la question telle qu'on la tape, l'année d'achat, ce que la page mesure (les prix suivis par marque) ; description chiffrée et datée.
// L'écart entre générations n'y figure qu'en médiane, avec au moins ECART_MIN comparaisons à prix fiable.
export function metaSmartphones(c: Category) {
  if (LANGUE !== "fr") return null;
  const m = donneesMere(), j = meta().lastRun, jour = j ? court(j) : "";
  return { title: `Quand acheter un smartphone en ${anAchat()} ? Prix suivis par marque`,
    description: `Mois habituellement favorables pour acheter un smartphone : ${mois(c.bestMonths)} (repère habituel).${jour && m.e.suivis ? ` Au ${jour}, ${auBas(m.e)} modèles sur ${m.e.suivis} au plus bas après une baisse` : ""}${m.ecart != null && m.ecart > 0 && m.paires >= ECART_MIN ? `, génération précédente ${pc(m.ecart)} moins chère en médiane` : ""}. iPhone, Galaxy, Pixel, Xiaomi.` };
}
// Phrase sur l'état des prix, avec sa vraie fenêtre de référence (« plus bas relevé depuis le … » tant qu'elle fait moins de 25 jours).
const phraseEtat = (e: Etat) => <>{auBas(e)} modèle{auBas(e) > 1 ? "s" : ""} sur {e.suivis} {auBas(e) > 1 ? "sont à leur" : "est à son"} {reference(e.depuis, e.jour)} après une baisse{e.stables > 0 && <>, {e.stables} à prix stable</>}{e.dessus > 0 && <>, {e.dessus} au-dessus de ce plus bas</>}.</>;
// Haut de la page mère, sous le titre : la réponse directe, datée, puis les mois habituels de chaque marque (lien vers sa page), libellés comme repères.
export function SmartphonesTete({ c }: { c: Category }) {
  if (LANGUE !== "fr" || c.slug !== CAT) return null;
  const m = donneesMere(), v = verdictMois(c.bestMonths), j = m.e.jour, g = gammes();
  return (<section className="sp-rep" aria-labelledby="sp-rep-t"><h2 id="sp-rep-t" className="sr">Réponse rapide</h2>
    <p className="lead">{v && <b>{v.texte}. </b>}Sur l’année, les mois habituellement favorables pour acheter un smartphone sont {mois(c.bestMonths)} <small>(repère habituel)</small>.
      {m.e.suivis > 0 && <> {j ? <>Prix du <time dateTime={j}>{le(j)}</time> : </> : <>Aujourd’hui, </>}{phraseEtat(m.e)}</>}{m.ecart != null && m.paires >= ECART_MIN && <> À stockage égal, l’ancienne génération coûte en médiane {pc(m.ecart)} {m.ecart >= 0 ? "de moins" : "de plus"} que la nouvelle ({ecarts(m.gens).length} modèles comparés).</>}</p>
    {g.length > 1 && <><p>Mois habituels par marque (repère habituel){"\u00a0"}:</p><div className="chips" aria-label="Mois habituels par marque">{g.map((f) => <a key={f.slug} href={`/quand-acheter/${f.slug}/`}>{f.name}{"\u00a0"}: {mois(f.months)}</a>)}</div></>}
  </section>);
}
// Plus bas de la page mère : l'état des prix marque par marque, la décote mesurée de la génération précédente, et le classement des marques s'il est fondé.
export function SmartphonesMere({ c }: { c: Category }) {
  if (LANGUE !== "fr" || c.slug !== CAT) return null;
  const m = donneesMere(); if (m.marques.length < 2) return null;
  const top = m.marques.filter((x) => x.mesures >= 3).sort((a, b) => a.decote! - b.decote!);
  return (<section aria-labelledby="sp-mq-t"><h2 id="sp-mq-t">Au plus bas, marque par marque</h2>
    <p>Un modèle compte une fois, quel que soit le magasin : sa fiche en stock la moins chère, suivie depuis au moins 14 jours, comparée à son {reference(m.e.depuis, m.e.jour)}. L’écart entre générations compare l’ancienne et la nouvelle au même stockage, au prix relevé sur la fiche de chaque magasin (pas l’offre d’un autre vendeur), sur des fiches suivies depuis au moins 7 jours.</p>
    <div className="dv-wrap" tabIndex={0} role="group" aria-label="Prix par marque"><table className="dv"><Legende t="Prix par marque" /><thead><tr><th scope="col">Marque</th><th scope="col">Modèles suivis</th><th scope="col">Au plus bas après une baisse</th><th scope="col">Prix stable</th><th scope="col">Génération d’avant <small>(écart médian)</small></th></tr></thead>
      <tbody>{m.marques.map((x) => <tr key={x.marque}><th scope="row">{x.marque}</th><td>{x.e.suivis}</td><td><b>{auBas(x.e)}</b> <small>({pc(auBas(x.e) / x.e.suivis)})</small></td><td>{x.e.stables}</td>
        <td>{x.ecart == null || x.paires < 2 ? "–" : <>{x.ecart >= 0 ? "−" : "+"}{pc(x.ecart)} <small>({x.paires} modèle{x.paires > 1 ? "s" : ""})</small></>}</td></tr>)}</tbody></table></div>
    {m.decotes.length >= 3 && <><h3>Combien la génération précédente a perdu</h3>
      <p>Modèles dont le successeur est suivi, en stock, avec au moins 90 jours entre le premier prix connu de leur fiche et son prix du jour, chez le même magasin. Le premier prix vient de nos relevés ou des archives publiques du magasin.</p>
      <ul className="sp-dec">{m.decotes.slice(0, 6).map((d) => <li key={d.p.id}><Ligne d={d} /></li>)}</ul></>}
    {m.vitesse && top.length >= 3 && <><h3>Quelle marque baisse le plus vite{"\u00a0"}?</h3><ol>{top.map((x) => <li key={x.marque}>{x.marque} : {x.decote! <= 0 ? "−" : "+"}{pc(x.decote!)} en médiane <small>({x.mesures} modèles)</small></li>)}</ol></>}
  </section>);
}
const Ligne = ({ d }: { d: Decote }) => <><a href={`/produit/${d.p.slug}/`}>{d.nom}{d.v && <> {d.v}</>}</a> chez {d.chez} : {rond(d.de)} le {le(d.le)}{d.archive && <small> (archives)</small>}, {rond(d.prix)} le {le(d.jour)}, <b>{d.ch <= 0 ? "−" : "+"}{pc(d.ch)}</b></>;
// Bloc de données d'une fille : ses chiffres, sa frise des générations, sa décote, et les liens du silo (mère, sœurs, iPhone et Galaxy, budgets).
export function SmartphonesFille({ f }: { f: Family }) {
  if (LANGUE !== "fr" || !estFille(f.slug)) return null;
  const d = donneesFille(f), c = category(CAT)!, soeurs = gammes().filter((x) => x.slug !== f.slug), budgets = collections().filter((x) => x.kind === "budget" && x.cat === CAT && x.ok && [300, 500].includes(x.max ?? 0));
  return (<section aria-labelledby="sp-f-t"><h2 id="sp-f-t">{f.name} : ce que montrent nos relevés</h2>
    {d.e.suivis > 0 && <Facts items={[{ l: "Modèles en stock", v: d.e.modeles }, { l: "Au plus bas après une baisse", v: <>{auBas(d.e)} sur {d.e.suivis}</> }, { l: "Prix stable", v: d.e.stables }, ...(d.ecart != null && d.paires >= 2 ? [{ l: "Génération d’avant", v: <>{d.ecart >= 0 ? "−" : "+"}{pc(d.ecart)} <small>médiane, {d.paires} modèles</small></> }] : [])]} />}
    {d.e.suivis > 0 && <p>Parmi les modèles {f.name} suivis depuis au moins 14 jours, {phraseEtat(d.e)} Les mois favorables indiqués sur cette page sont un repère habituel.</p>}
    {d.gens.length > 0 && <TechGenerations cat={CAT} ls={d.gens} />}
    {d.decotes.length > 0 && <><h3>La génération précédente depuis son premier prix connu</h3><ul className="sp-dec">{d.decotes.map((x) => <li key={x.p.id}><Ligne d={x} /></li>)}</ul></>}
    <nav aria-label="Smartphones : autres pages" className="chips"><a href={`/meilleur-moment-pour-acheter/${CAT}/`}>Quand acheter {c.one}</a>{soeurs.map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}{budgets.map((x) => <a key={x.slug} href={x.path}>{c.name} à moins de {x.max} €</a>)}</nav>
  </section>);
}
