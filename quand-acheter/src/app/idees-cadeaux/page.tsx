import Icon from "@/components/Icon";
import { category, eur, live, withVerdict } from "@/lib/data";
import { buyable, kind, noel, off, order, price, solo, type Item } from "@/lib/collections";
import { crumbs, itemList, ldJson, set } from "@/lib/market";
import { page as share } from "@/lib/share";
import "./cadeaux.css";
export const metadata = share({ title: noel ? "Idées cadeaux de Noël par budget en Belgique" : "Idées cadeaux par budget en Belgique", description: `Cadeaux à moins de ${kind("cadeau").map((c) => c.max).join(", ")} € : high-tech, LEGO, jeux de société, cartes Pokémon… au bon prix, les vraies baisses d’abord.`, path: "/idees-cadeaux/", img: "idees-cadeaux" });
// Tuiles « par envie » : quelques rayons cadeaux regroupés, chacun avec sa teinte (t0…t7, cadeaux.css).
const ENVIES = [
  { t: "Pour les gamers", cats: ["consoles", "jeux-video", "casques-gaming"], ton: 5 },
  { t: "Pour les fans de LEGO", cats: ["lego", "coffrets-de-jeu"], ton: 1 },
  { t: "Pour les collectionneurs", cats: ["cartes-pokemon", "cartes-lorcana", "cartes-magic", "cartes-yu-gi-oh", "cartes-dragon-ball"], ton: 4 },
  { t: "Pour jouer en famille", cats: ["jeux-de-societe", "puzzles"], ton: 2 },
  { t: "Pour les mélomanes", cats: ["ecouteurs-casques", "enceintes"], ton: 7 },
  { t: "Pour la maison", cats: ["machines-a-cafe", "friteuses-air", "robots-cuisine"], ton: 6 },
  { t: "Au poignet", cats: ["montres-connectees", "montres"], ton: 3 },
  { t: "Pour les photographes", cats: ["appareils-photo", "appareils-instantanes", "drones"], ton: 0 },
  { t: "Pour les lecteurs", cats: ["liseuses", "tablettes"], ton: 2 },
  { t: "Pour prendre soin de soi", cats: ["parfums", "soin-visage"], ton: 4 },
];
// Quatre photos variées : un rayon différent par case tant que possible, sans reprendre un produit déjà montré ailleurs sur la page.
const vitrine = (l: Item[], used: Set<string>, n = 4) => {
  const ok = l.filter((p) => p.image && !used.has(p.id)), out: Item[] = [], cats = new Set<string>();
  for (const p of ok) if (out.length < n && !cats.has(p.category)) { cats.add(p.category); out.push(p); }
  for (const p of ok) if (out.length < n && !out.includes(p)) out.push(p);
  out.forEach((p) => used.add(p.id)); return out;
};
// Les tuiles remplissent des rangées de quatre : les premières prennent deux cases si besoin.
const larges = (n: number) => (4 - (n % 4)) % 4, tuile = (t: number, w: boolean) => ["gt", `t${t}`, ...(w ? ["w"] : [])].join(" ");
function Cases({ l, pct }: { l: Item[]; pct?: boolean }) {
  return (<ul className="gt-g">{l.map((p) => <li key={p.id}><a href={`/produit/${p.slug}/`}>
    <img src={p.image!} srcSet={set(p.image!)} sizes="(max-width:760px) 38vw, 12vw" alt="" width={500} height={500} loading="lazy" decoding="async" />
    <span className="sr">{p.name}</span><span className="gt-p">{eur(price(p))}</span>{pct && off(p) >= 0.05 && <span className="gt-o">−{Math.round(off(p) * 100)} %</span>}</a></li>)}</ul>);
}
export default function Page() {
  const l = kind("cadeau"), used = new Set<string>(), ps = live().map(withVerdict).filter((p) => buyable(p) && p.image);
  // Les vraies baisses parmi les idées cadeaux : sous leur prix médian connu, au plus deux par rayon.
  const tous = [...new Map(l.flatMap((c) => c.items).map((p) => [p.id, p])).values()], parRayon = new Map<string, number>();
  const baisses = tous.filter((p) => p.image && off(p) >= 0.05).sort((a, b) => off(b) - off(a)).filter((p) => { const k = (parRayon.get(p.category) ?? 0) + 1; parRayon.set(p.category, k); return k <= 2; }).slice(0, 8);
  baisses.forEach((p) => used.add(p.id));
  const budgets = l.map((c) => ({ c, min: Math.min(...c.items.map(price)), l: vitrine(c.items, used) }));
  const envies = ENVIES.map((e) => { const cats = e.cats.filter((c) => category(c) && ps.some((p) => p.category === c)), mine = solo(ps.filter((p) => cats.includes(p.category) && price(p) >= 8 && price(p) <= 600).sort(order));
    return { ...e, cats, n: mine.length, min: Math.min(...mine.map(price)), l: vitrine(mine, used) }; }).filter((e) => e.l.length === 4);
  // En-tête : trois cadeaux de rayons différents, en éventail.
  const deco = vitrine([baisses[0], envies[1]?.l[0], ...baisses.slice(1), ...envies.flatMap((e) => e.l)].filter((p): p is Item => !!p), new Set(), 3);
  const wb = larges(budgets.length), we = larges(envies.length);
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Idées cadeaux"]), itemList("Idées cadeaux", l.map((c) => [c.h1, c.path]))]) }} />
    <header className="gc-tete">
      <div><h1 className="h-ic"><Icon id="cadeaux" className="ic-xl" /><span>{noel ? "Idées cadeaux de Noël par budget" : "Idées cadeaux par budget"}</span></h1>
        <p className="gc-lead">Des cadeaux en stock chez les marchands belges, rangés par budget et par envie. Les vraies baisses passent d’abord : un prix sous sa médiane connue, pas une fausse promo.</p>
        <nav className="gc-chips" aria-label="Budgets">{l.map((c) => <a key={c.slug} href={c.path}>{c.short}</a>)}<a href="#envies">Par envie</a></nav></div>
      {deco.length === 3 && <div className="gc-deco" aria-hidden="true">{deco.map((p) => <span key={p.id}><img src={p.image!} srcSet={set(p.image!)} sizes="(max-width:760px) 30vw, 14vw" alt="" width={500} height={500} fetchPriority="high" /></span>)}</div>}
    </header>
    <section aria-labelledby="budgets"><h2 id="budgets">Par budget</h2>
      <div className="gt-grid">{budgets.map(({ c, min, l: x }, i) => <article key={c.slug} className={tuile(i % 8, i < wb)}>
        <h3><a href={c.path}>{c.short}</a></h3><p className="gt-s">{c.items.length} idées · dès {eur(min)}</p>
        <Cases l={x} /><a className="gt-c" href={c.path}>Les {c.items.length} idées</a></article>)}</div></section>
    {baisses.length >= 4 && <section className="gc-baisses full" aria-labelledby="baisses"><div className="gc-bh"><h2 id="baisses">Cadeaux en vraie baisse</h2><p>Sous leur prix médian connu, en stock aujourd’hui.</p></div>
      <ul className="gc-row">{baisses.map((p) => <li key={p.id}><a href={`/produit/${p.slug}/`}>
        <span className="gc-shot"><img src={p.image!} srcSet={set(p.image!)} sizes="(max-width:760px) 60vw, 18vw" alt="" width={500} height={500} loading="lazy" decoding="async" /><span className="gt-o">−{Math.round(off(p) * 100)} %</span></span>
        <span className="gc-nm">{p.name}</span><b>{eur(price(p))}</b></a></li>)}</ul>
      <p className="gc-all"><a className="btn" href="/baisses/">Les vraies baisses du jour</a></p></section>}
    <section aria-labelledby="envies"><h2 id="envies">Par envie</h2>
      <div className="gt-grid">{envies.map((e, i) => <article key={e.t} className={tuile(e.ton, i < we)}>
        <h3>{e.t}</h3><p className="gt-s">{e.n} idées · dès {eur(e.min)}</p>
        <Cases l={e.l} pct /><nav className="gt-k" aria-label={e.t}>{e.cats.map((c) => <a key={c} href={`/meilleur-moment-pour-acheter/${c}/`}>{category(c)!.name}</a>)}</nav></article>)}</div></section>
  </>);
}
