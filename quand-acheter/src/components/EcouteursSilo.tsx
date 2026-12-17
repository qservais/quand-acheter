import type { CSSProperties } from "react";
import { indexee } from "@/lib/indexee";
import Facts from "@/components/Facts";
import { byCategory, eur } from "@/lib/data";
import { bilanGen, CM_MIN, depuisCyber, dernier, FILLES, GAMMES, generations, GUIDE, guideOk, lignees, ligneesDe, RAYON, type Cyber, type Lignee } from "@/lib/ecouteurs-silo";
import { families, members, type Family } from "@/lib/families";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
// Silo écouteurs et casques (src/lib/ecouteurs-silo.ts) : chiffres et frise des générations sur la page mère, ses filles et l'article.
// Pages en français seulement : les familles nouvelles sont absentes de wanneerkopen.com (FAMILLES_FR), ce bloc ne s'y affiche pas.
const DATE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const le = (d: string) => DATE.format(new Date(d)).replace(/^1 /, "1er ");
const jour = (d: string, n: number) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
const ANT = "Générations antérieures moins chères que la plus récente";
const pct = (k: number, n: number) => `${Math.round((k / n) * 100)} %`;
// Frise des générations (mêmes classes que src/components/facings/tech-generations.tsx) : chaque génération à son prix le plus bas en stock,
// relevé chez le magasin de la fiche (jamais l'offre d'un autre magasin, jamais un relevé de plus de 2 jours), l'écart avec la plus récente
// et son plus bas connu ; pour la plus récente, son premier prix connu sur le site.
export function Generations({ l, titre }: { l: Lignee[]; titre: string }) {
  if (!l.length) return null;
  return (<figure className="tc-gens" aria-labelledby="ec-gens-t">
    <figcaption id="ec-gens-t" className="tc-t">{titre} <small>prix le plus bas en stock relevé depuis le {le(jour(dernier(), -2))}, chez le magasin de chaque fiche</small></figcaption>
    {/* Une liste par groupe de 4 lignées : sur téléphone, facing-tech.css masque la 5e ligne et les suivantes d'une même liste. */}
    {Array.from({ length: Math.ceil(l.length / 4) }, (_, k) => <ol key={k} className="tc-lignes">{l.slice(k * 4, k * 4 + 4).map((x) => <li key={x.nom}>
      <ol className="tc-frise" style={{ "--k": x.noeuds.length } as CSSProperties}>{x.noeuds.map((n) => <li key={n.nom} className={n.neuf ? "neuf" : undefined}><a href={`/produit/${n.slug}/`}>
        <i aria-hidden="true" /><b>{n.nom}</b><span className="tc-px">{eur(n.prix)}<small> chez {n.chez}</small></span>
        {n.neuf ? <small className="tc-tag">la plus récente, premier prix connu le {le(n.depuis)}</small> : <small className={`tc-tag${n.moins ? (n.moins > 0 ? " moins" : " plus") : ""}`}>{n.rang > 1 && `${n.rang} générations avant, `}{!n.moins ? "même prix que la plus récente" : n.moins > 0 ? `${eur(n.moins)} de moins que la plus récente` : `${eur(-n.moins)} de plus que la plus récente`}</small>}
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
// Une lignée par fille sur la page mère, pour voir toutes les marques.
const uneParFille = (l: Lignee[]) => { const vus = new Set<string>(); return l.filter((x) => !vus.has(x.fam) && !!vus.add(x.fam)); };
// Page mère : ce que montrent nos relevés sur tout le rayon, puis les filles et l'article.
export function EcouteursMere({ cat }: { cat: string }) {
  if (cat !== RAYON || !ici()) return null;
  const ps = byCategory(RAYON), l = lignees(), b = bilanGen(l), c = depuisCyber(ps);
  return (<section aria-labelledby="ec-mere"><h2 id="ec-mere">Écouteurs et casques : ce que montrent nos relevés</h2>
    <Facts items={[{ l: "Gammes comparées", v: l.length }, { l: "Générations comparées", v: generations(l) }, ...(b.n ? [{ l: ANT, v: `${b.moins} sur ${b.n}` }] : []),
      ...(c.n >= CM_MIN * 2 ? [{ l: "Moins chers qu’au Cyber Monday", v: `${c.moins} sur ${c.n} (${pct(c.moins, c.n)})` }] : [])]} />
    {c.n >= CM_MIN * 2 && <p>{phraseCyber(c)}{c.debut > c.bf && ` Nos relevés quotidiens de ce rayon commencent le ${le(c.debut)}, après le Black Friday du ${le(c.bf)} : son effet propre ne sera mesurable qu’à l’édition suivante.`}</p>}
    <Generations l={uneParFille(l)} titre="Générations antérieures ou plus récente ?" />
    {/* Les filles sont déjà listées sous « Par modèle » (page du rayon) : ici, le hub Apple et l'article du silo. */}
    {(apple() || guide()) && <div className="chips">{lienApple()}{guide() && <a href={`/guides/${GUIDE}/`}>La génération d’avant est-elle moins chère ?</a>}</div>}
  </section>);
}
// Page fille : sa propre donnée seulement (ses lignées, le Cyber Monday de ses fiches) ; une mère de marque (AirPods, Bose) lie en plus ses gammes.
export function EcouteursFille({ f }: { f: Family }) {
  if (!FILLES.includes(f.slug) || !ici()) return null;
  const l = ligneesDe(f.slug), c = depuisCyber(members(f)), b = bilanGen(l), gs = families.filter((x) => GAMMES[f.slug]?.includes(x.slug) && indexee(x));
  const liens = <>{gs.map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}{/^airpods/.test(f.slug) && lienApple()}{guide() && <a href={`/guides/${GUIDE}/`}>La génération d’avant est-elle moins chère ?</a>}</>;
  const lie = gs.length > 0 || /^airpods/.test(f.slug) && !!apple() || guide();
  if (!l.length && c.n < CM_MIN) return lie ? <div className="chips">{liens}</div> : null;
  return (<section aria-labelledby="ec-fille"><h2 id="ec-fille">{f.name} : ce que montrent nos relevés</h2>
    <Facts items={[...(l.length ? [{ l: "Générations comparées", v: generations(l) }] : []), ...(b.n ? [{ l: ANT, v: `${b.moins} sur ${b.n}` }] : []), ...(c.n >= CM_MIN ? [{ l: "Moins chers qu’au Cyber Monday", v: `${c.moins} sur ${c.n}` }] : [])]} />
    {c.n >= CM_MIN && <p>{phraseCyber(c)}</p>}
    <Generations l={l} titre={`${f.name} : générations antérieures ou plus récente ?`} />
    {lie && <div className="chips">{liens}</div>}
  </section>);
}
// Article « génération d'avant » : toutes les lignées, et leur bilan.
export function EcouteursGuide() {
  if (!guide()) return null;
  const l = lignees(), b = bilanGen(l);
  return (<aside className="g-mid" aria-label="Nos relevés"><h2>Aujourd’hui, gamme par gamme</h2>
    <Facts items={[{ l: "Gammes comparées", v: l.length }, { l: ANT, v: `${b.moins} sur ${b.n}` }, { l: "Au même prix ou plus chères", v: `${b.n - b.moins} sur ${b.n}` },
      ...(b.max && b.max.moins! > 0 ? [{ l: "Plus grand écart avec la plus récente", v: `${eur(b.max.moins!)} (${b.max.nom})` }] : [])]} />
    <Generations l={l} titre="Générations antérieures ou plus récente ?" /></aside>);
}
