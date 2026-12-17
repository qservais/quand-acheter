import type { CSSProperties } from "react";
import Facts from "@/components/Facts";
import { byCategory, eur } from "@/lib/data";
import { bilanGen, CM_MIN, depuisCyber, FILLES, GUIDE, guideOk, lignees, ligneesDe, modeles, RAYON, type Cyber, type Lignee } from "@/lib/ecouteurs-silo";
import { families, members, type Family } from "@/lib/families";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
// Silo écouteurs et casques (src/lib/ecouteurs-silo.ts) : chiffres et frise des générations sur la page mère, ses filles et l'article.
// Pages en français seulement : les familles nouvelles sont absentes de wanneerkopen.com (FAMILLES_FR), ce bloc ne s'y affiche pas.
const DATE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const le = (d: string) => DATE.format(new Date(d)).replace(/^1 /, "1er ");
const pct = (k: number, n: number) => `${Math.round((k / n) * 100)} %`;
// Frise des générations (mêmes classes que src/components/facings/tech-generations.tsx) : chaque génération au prix le plus bas en stock,
// l'écart avec la plus récente, son plus bas connu ; pour la plus récente, son premier prix connu sur le site.
export function Generations({ l, titre }: { l: Lignee[]; titre: string }) {
  if (!l.length) return null;
  return (<figure className="tc-gens" aria-labelledby="ec-gens-t">
    <figcaption id="ec-gens-t" className="tc-t">{titre} <small>prix le plus bas en stock aujourd’hui, tous magasins</small></figcaption>
    {/* Une liste par groupe de 4 lignées : sur téléphone, facing-tech.css masque la 5e ligne et les suivantes d'une même liste. */}
    {Array.from({ length: Math.ceil(l.length / 4) }, (_, k) => <ol key={k} className="tc-lignes">{l.slice(k * 4, k * 4 + 4).map((x) => <li key={x.nom}>
      <ol className="tc-frise" style={{ "--k": x.noeuds.length } as CSSProperties}>{x.noeuds.map((n) => <li key={n.nom} className={n.neuf ? "neuf" : undefined}><a href={`/produit/${n.slug}/`}>
        <i aria-hidden="true" /><b>{n.nom}</b><span className="tc-px">{eur(n.prix)}<small> chez {n.chez}</small></span>
        {n.neuf ? <small className="tc-tag">la plus récente, premier prix connu le {le(n.depuis)}</small> : n.moins ? <small className={`tc-tag ${n.moins > 0 ? "moins" : "plus"}`}>{n.moins > 0 ? `${eur(n.moins)} de moins` : `${eur(-n.moins)} de plus`}</small> : <small className="tc-tag">même prix</small>}
        <small>plus bas connu {eur(n.bas)}, le {le(n.basD)}</small>
      </a></li>)}</ol>
    </li>)}</ol>)}
  </figure>);
}
// Prix du Cyber Monday contre prix du jour, sur la même fiche (lib/ecouteurs-silo, depuisCyber).
const phraseCyber = (c: Cyber) => `Sur ${c.n} modèles relevés en stock le jour du Cyber Monday (${le(c.cm)}) et encore en vente le ${le(c.jusqua)} : ${c.moins} sont moins chers, ${c.pareil} au même prix et ${c.plus} plus chers.`;
const ici = () => LANGUE === "fr";
// Hub Apple (/quand-acheter/apple/, autre silo) : lié seulement s'il est publié, sous son propre nom.
const apple = () => families.find((x) => x.slug === "apple");
const lienApple = () => { const a = apple(); return a && <a href="/quand-acheter/apple/">Quand acheter {a.one}</a>; };
const guide = () => LANGUE === "fr" && PAYS === "BE" && guideOk();
// Une lignée par fille sur la page mère (la plus précise : AirPods Pro, AirPods Max…), pour voir toutes les marques.
const uneParFille = (l: Lignee[]) => { const vus = new Set<string>(); return l.filter((x) => !vus.has(x.fams.at(-1)!) && !!vus.add(x.fams.at(-1)!)); };
// Page mère : ce que montrent nos relevés sur tout le rayon, puis les filles et l'article.
export function EcouteursMere({ cat }: { cat: string }) {
  if (cat !== RAYON || !ici()) return null;
  const ps = byCategory(RAYON), l = lignees(), b = bilanGen(l), c = depuisCyber(ps);
  return (<section aria-labelledby="ec-mere"><h2 id="ec-mere">Écouteurs et casques : ce que montrent nos relevés</h2>
    <Facts items={[{ l: "Modèles en stock", v: modeles(ps).toLocaleString("fr-BE") }, ...(b.n ? [{ l: "Génération d’avant moins chère", v: `${b.moins} cas sur ${b.n}` }] : []),
      ...(c.n >= CM_MIN * 2 ? [{ l: "Moins chers qu’au Cyber Monday", v: `${c.moins} sur ${c.n} (${pct(c.moins, c.n)})` }] : [])]} />
    {c.n >= CM_MIN * 2 && <p>{phraseCyber(c)}{c.debut > c.bf && ` Nos relevés quotidiens de ce rayon commencent le ${le(c.debut)}, après le Black Friday du ${le(c.bf)} : son effet propre ne sera mesurable qu’à l’édition suivante.`}</p>}
    <Generations l={uneParFille(l)} titre="Génération d’avant ou plus récente ?" />
    {/* Les filles sont déjà listées sous « Par modèle » (page du rayon) : ici, le hub Apple et l'article du silo. */}
    {(apple() || guide()) && <div className="chips">{lienApple()}{guide() && <a href={`/guides/${GUIDE}/`}>La génération d’avant est-elle moins chère ?</a>}</div>}
  </section>);
}
// Page fille : la frise de ses générations et, avec assez de modèles comparables, le Cyber Monday contre aujourd'hui.
export function EcouteursFille({ f }: { f: Family }) {
  if (!FILLES.includes(f.slug) || !ici()) return null;
  const l = ligneesDe(f.slug), ps = members(f), c = depuisCyber(ps), n = modeles(ps), b = bilanGen(l);
  if (!l.length && c.n < CM_MIN) return null;
  return (<section aria-labelledby="ec-fille"><h2 id="ec-fille">{f.name} : ce que montrent nos relevés</h2>
    <Facts items={[{ l: "Modèles en stock", v: n }, ...(b.n ? [{ l: "Génération d’avant moins chère", v: `${b.moins} sur ${b.n}` }] : []), ...(c.n >= CM_MIN ? [{ l: "Moins chers qu’au Cyber Monday", v: `${c.moins} sur ${c.n}` }] : [])]} />
    {c.n >= CM_MIN && <p>{phraseCyber(c)}</p>}
    <Generations l={l} titre={`${f.name} : génération d’avant ou plus récente ?`} />
    {(/^airpods/.test(f.slug) && apple() || guide()) && <div className="chips">{/^airpods/.test(f.slug) && lienApple()}{guide() && <a href={`/guides/${GUIDE}/`}>La génération d’avant est-elle moins chère ?</a>}</div>}
  </section>);
}
// Article « génération d'avant » : toutes les lignées, et leur bilan.
export function EcouteursGuide() {
  if (!guide()) return null;
  const l = lignees(), b = bilanGen(l);
  return (<aside className="g-mid" aria-label="Nos relevés"><h2>Aujourd’hui, gamme par gamme</h2>
    <Facts items={[{ l: "Gammes comparées", v: l.length }, { l: "Génération d’avant moins chère", v: `${b.moins} sur ${b.n}` }, { l: "Au même prix ou plus chère", v: `${b.n - b.moins} sur ${b.n}` },
      ...(b.max && b.max.moins! > 0 ? [{ l: "Plus grand écart", v: `${eur(b.max.moins!)} (${b.max.nom})` }] : [])]} />
    <Generations l={l} titre="Génération d’avant ou plus récente ?" /></aside>);
}
