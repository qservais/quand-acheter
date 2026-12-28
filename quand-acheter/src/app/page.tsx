import Icon from "@/components/Icon";
import Arrows from "@/components/Arrows";
import { page as share } from "@/lib/share";
import ProductCard from "@/components/ProductCard";
import { chefs, uniques } from "@/lib/variantes";
import { saison } from "@/components/Bande";
import { rayonsSoldes } from "@/lib/soldes";
import Banniere from "@/components/Banniere";
import EspacePub from "@/components/EspacePub";
import PourVous from "@/components/PourVous";
import "./accueil.css";
import Search from "@/components/Search";
import Hero from "@/components/Hero";
import { Fragment } from "react";
import "./hero.css";
import { live, inStock, navCategories, withVerdict, eur, MONTHS, byCategory, groups, univers, partenaire, partenairesDabord, meta } from "@/lib/data";
import { split } from "@/lib/title";
import Gaps from "@/components/Gaps";
import { gapList, gaps, kind } from "@/lib/collections";
import { cyberMonday, nextSales } from "@/lib/events";
import { duels } from "@/lib/versus";
import { deals } from "@/lib/deals";
import { indexees } from "@/lib/indexee";
// Liens de l’accueil : familles indexées seulement (lib/indexee, seuils de tous les silos).
const families = indexees();
import { featuredAccueil, GUIDES } from "@/lib/guides";
import { date, quote, set } from "@/lib/market";
import { fine } from "@/lib/typo";

export const metadata = share({ path: "/", absolute: true, title: "J’achète ou j’attends ? Prix high-tech en Belgique | QuandAcheter", description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique." });
// Une seule couleur par modèle dans les carrousels.
const PACK = /pack|complete|combo|\bset\b|sonic| \+ |\bet\b|\bavec\b/i;
const stem = (n: string) => n.split(" ").slice(0, 3).join(" ").toLowerCase();
export default function Home() {
  const ps = live().map(withVerdict), stock = ps.filter(inStock), m = new Date().getMonth() + 1;
  const rank = { good: 0, ok: 1, none: 2, wait: 3 };
  const drops = stock.filter((p) => quote(p).change < 0).sort((a, b) => quote(a).changePct - quote(b).changePct);
  const good = partenairesDabord(uniques(deals.map((x) => x.p))).slice(0, 12);
  const cats = groups[0].list.toSorted((a, b) => Number(b.bestMonths.includes(m)) - Number(a.bestMonths.includes(m)));
  const of = (slug: string) => byCategory(slug).filter((p) => p.image).map(withVerdict).sort((a, b) => Number(inStock(b)) - Number(inStock(a)) || Number(partenaire(b.merchant)) - Number(partenaire(a.merchant)) || Number(PACK.test(a.name)) - Number(PACK.test(b.name)) || rank[a.v.tone] - rank[b.v.tone] || b.v.current - a.v.current);
  // Photos des rayons : d'abord les plus fortes baisses connues, puis les produits les plus recherchés ; partenaires en tête de chaque groupe.
  const photo = stock.filter((p) => p.image), drop = (p: (typeof ps)[number]) => p.v.current / p.history.find((h) => Date.now() - Date.parse(h.d) < 548 * 864e5)!.p - 1;
  const WANTED = /oled evo 55|nintendo switch 2 \(|iphone 17 pro max|dyson v15|airpods pro|ipad|fenix 8|macbook|surface laptop|alpha|saros|odyssey|sonos move|airfryer/i;
  const picks = [...partenairesDabord(photo.filter((p) => drop(p) < -0.05).sort((x, y) => drop(x) - drop(y))), ...partenairesDabord(photo.filter((p) => WANTED.test(p.name)).sort((x, y) => y.v.current - x.v.current)), ...partenairesDabord(photo)];
  // Scènes du hero (ancien héro, préféré par le propriétaire le 10/12/2026) : une par rayon, plus fortes baisses d'abord.
  const scenes = navCategories.map((c) => picks.find((p) => p.category === c.slug)).filter((p) => !!p).slice(0, 9).sort((x, y) => drop(x) - drop(y))
    .map((p) => ({ slug: p.slug, name: p.name, base: split(p.name).base, specs: split(p.name).specs.join(", "), image: p.image!, tone: p.v.tone, category: navCategories.find((c) => c.slug === p.category)!.name, points: p.history.map(({ d, p: x }) => ({ d, p: x })) }));
  // Le rendez-vous du moment, seulement quand il approche.
  const near = (d: string, before: number, after: number) => { const x = (Date.parse(d) - Date.now()) / 864e5; return x <= before && x >= -after; }, y = new Date().getUTCFullYear(), sale = nextSales();
  const soon = near(cyberMonday(y), 6, 1.2) ? { href: "/cyber-monday/", name: `Cyber Monday ${y}` } : near(sale.from, 31, 28) ? { href: "/soldes/", name: sale.name } : new Date().getUTCMonth() === 11 && new Date().getUTCDate() < 25 ? { href: "/idees-cadeaux/", name: "Idées cadeaux" } : null;
  const gapTop = gapList(5);
  // Grille des catégories : un visuel simple (pas de lot), deux cases larges si besoin pour finir les rangées de quatre.
  const cover = (c: (typeof navCategories)[number]) => { const all = byCategory(c.slug), here = photo.filter((p) => p.category === c.slug), plain = here.filter((p) => !PACK.test(p.name));
    return { c, n: all.length, min: Math.min(...(here.length ? here : all.map(withVerdict)).map((p) => p.v.current)), f: plain.find((p) => WANTED.test(p.name)) ?? plain[0] ?? here[0] }; };
  // Rangée de rayons en photos, comme « Parcourez nos catégories » chez Coolblue : les plus cherchés, toutes familles confondues.
  const RANGEE = ["smartphones", "televiseurs", "ordinateurs-portables", "consoles", "ecouteurs-casques", "tablettes", "machines-a-cafe", "aspirateurs-robots", "friteuses-air", "lave-linge", "lego", "montres-connectees"];
  const covers = RANGEE.map((r) => navCategories.find((c) => c.slug === r)).filter((c) => !!c).map(cover).filter((x) => x.f?.image);
  // Chiffres du jour, sous la recherche : la preuve que les prix sont vraiment relevés.
  const run = meta().lastRun, jour = run ? new Date(run).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "Europe/Brussels" }) : null;
  const bons = cats.filter((c) => c.bestMonths.includes(m)), plusTard = cats.filter((c) => !c.bestMonths.includes(m)).map((c) => ({ c, mois: MONTHS[(c.bestMonths.find((x) => x > m) ?? Math.min(...c.bestMonths)) - 1] }));
  const tabs = [...(drops.length > 3 ? [{ id: "baisses", name: "En baisse", items: partenairesDabord(uniques(drops)).slice(0, 12) }] : []), ...(good.length > 3 ? [{ id: "plus-bas", name: "Au plus bas", items: good }] : []),
    ...cats.map((c) => ({ id: c.slug, name: c.name, modele: true, items: chefs(of(c.slug)).filter((p, i, all) => all.findIndex((x) => stem(x.name) === stem(p.name)) === i).slice(0, 10) }))].slice(0, 8);
  // Vitrine du haut (comme Coolblue ou Amazon) : le rendez-vous du moment en grand, les baisses et les écarts à côté, puis les plus fortes baisses.
  const sx = saison(), ouvert = new Date().toISOString().slice(0, 10) >= sale.from, dans = Math.round((Date.parse(sale.from) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);
  const camp = sx?.[0] === "/idees-cadeaux/" ? { href: sx[0], e: "Noël", t: "Idées cadeaux de Noël", s: "", go: "Toutes les idées cadeaux", l: kind("cadeau").slice(0, 6).map((c) => [c.path, c.short] as const) }
    : sx?.[0] === "/soldes/" ? { href: sx[0], e: ouvert ? "En cours" : `Dans ${dans} jours`, t: `${sale.name} ${sale.from.slice(0, 4)}`, s: ouvert ? `Jusqu’au ${date(sale.to)} : seulement les vraies remises.` : `Du ${date(sale.from)} au ${date(sale.to)}. Les prix à surveiller dès maintenant.`, go: "Les vraies remises des soldes", l: rayonsSoldes().slice(0, 6).map((c) => [`/soldes/${c.slug}/`, c.name] as const) }
    : sx?.[0] === "/black-friday/" ? { href: sx[0], e: "Novembre", t: `Black Friday ${y}`, s: "", go: "Le Black Friday", l: [] as (readonly [string, string])[] }
    : { href: "/calendrier/", e: "Ce mois-ci", t: `Faut-il acheter en ${MONTHS[m - 1]} ?`, s: `${bons.length} rayons sont au bon moment.`, go: "Le calendrier des achats", l: bons.slice(0, 6).map((c) => [`/meilleur-moment-pour-acheter/${c.slug}/`, c.name] as const) };
  const vus = new Set<string>(), img = (l: { id: string; image?: string | null }[], n: number) => l.filter((p) => p.image && !vus.has(p.id) && !!vus.add(p.id)).slice(0, n);
  const fortes = img(partenairesDabord(uniques(drops)), 5), campImg = img(good, 3), ecart = gapTop.find((g) => g.p.image), top = fortes[0] as (typeof ps)[number] | undefined, tq = top && quote(top);
  // Duels de l’accueil : un par rayon d’abord (pas seulement Apple), puis les modèles phares, 14 au plus.
  const melangeDuels = () => { const all = duels(), un = all.filter((d, i) => all.findIndex((x) => x.a.cat === d.a.cat) === i), phares = all.filter((d) => /iphone|galaxy s|pixel|watch|ipad|macbook|airpods/i.test(d.a.full));
    return [...un, ...phares].filter((d, i, l) => l.indexOf(d) === i).slice(0, 14); };
  return (<>
    <Hero scenes={scenes}>
      <h1><span className="sr">{fine("J’achète ou j’attends ? Prix high-tech en Belgique")}</span>
        {["J’achète", "ou j’attends ?"].map((l, n) => <span key={l} className="big" aria-hidden="true">{[...l].map((x, i) => <Fragment key={i}>{x === " " ? "\u00a0" : <span style={{ "--i": n * 6 + i } as React.CSSProperties}>{x}</span>}</Fragment>)}</span>)}
      </h1>
      <Search />
    </Hero>
    {/* Espace publicitaire sous le haut de page (970 × 90 ; 728 × 90 sur tablette, 320 × 50 sur téléphone) : lib/regie. Une bande basse, pour ne pas repousser « À la une ». */}
    <EspacePub page="accueil" />
    {/* « À la une » est sous la ligne de flottaison : images chargées tard, à la taille affichée (100 px dans .vt-i, 200 px au plus dans .vt-c), pour laisser la bande passante au hero. */}
    <section className="vt" aria-label="À la une">
      <div className={`vt-g${camp.href === "/calendrier/" ? " vt-n" : ""}`}><span className="vt-e">{camp.e}</span><a className="vt-t" href={camp.href}>{camp.t}</a>{camp.s && <p>{camp.s}</p>}
        {camp.l.length > 0 && <div className="vt-l">{camp.l.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>}
        <span className="vt-go" aria-hidden="true">{camp.go} →</span>
        <div className="vt-i" aria-hidden="true">{campImg.map((p) => <img key={p.id} src={p.image!.replace("/500x500/", "/300x300/")} alt="" width={300} height={300} loading="lazy" fetchPriority="low" decoding="async" />)}</div></div>
      {/* Des produits, pas des compteurs : la plus forte baisse et le plus gros écart entre magasins, en photo avec le prix barré. */}
      {top && tq && <a className="vt-c" href={`/produit/${top.slug}/`}><span className="vt-e">Plus forte baisse</span><span className="vt-p">{Math.round(tq.changePct) < 0 ? "−" : "+"}{Math.abs(Math.round(tq.changePct))} %</span>
        <img src={top.image!} srcSet={set(top.image!)} sizes="(max-width:760px) 120px, 200px" alt="" width={300} height={300} loading="lazy" fetchPriority="low" decoding="async" /><span className="vt-n">{split(tq.name).base}</span><span className="vt-x"><b>{eur(tq.price)}</b><s>{eur(tq.price - tq.change)}</s></span></a>}
      {ecart && <a className="vt-c vt-c2" href={`/produit/${ecart.p.slug}/`}><span className="vt-e">Moins cher chez {ecart.from.name}</span><span className="vt-p">−{eur(ecart.gap)}</span>
        <img src={ecart.p.image!} srcSet={set(ecart.p.image!)} sizes="(max-width:760px) 120px, 200px" alt="" width={300} height={300} loading="lazy" fetchPriority="low" decoding="async" /><span className="vt-n">{split(ecart.p.name).base}</span><span className="vt-x"><b>{eur(ecart.from.price)}</b><span className="vt-s"><s>{eur(ecart.to.price)}</s> chez {ecart.to.name}</span></span></a>}
    </section>
    {fortes.length === 5 && <section className="vt-d" aria-labelledby="baisses-j"><div className="vt-h"><h2 id="baisses-j">Baisses du jour</h2><a href="/baisses/">Tout voir →</a></div>{fortes.slice(1).map((p) => { const q = quote(p as (typeof ps)[number]); return <a key={p.id} href={`/produit/${(p as (typeof ps)[number]).slug}/`}><span className="vt-p">{Math.round(q.changePct) < 0 ? "−" : "+"}{Math.abs(Math.round(q.changePct))} %</span><img src={p.image!} alt="" width={200} height={200} loading="lazy" decoding="async" /><span className="vt-n">{split(q.name).base}</span><b>{eur(q.price)}</b></a>; })}</section>}
    {covers.length >= 6 && <section className="vt-r" aria-labelledby="parcourir"><h2 id="parcourir">Parcourez les rayons</h2><nav aria-label="Rayons les plus cherchés">{covers.map(({ c, f, min }) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><img src={f!.image!} srcSet={set(f!.image!)} sizes="160px" alt={split(f!.name).base} width={300} height={300} loading="lazy" decoding="async" /><b>{c.name}</b><small>dès {eur(min)}</small></a>)}</nav></section>}
    <section className="tabs full" aria-label="Produits par catégorie">
      {tabs.map((t, i) => <input key={t.id} className="sr" type="radio" name="rayon" id={`t-${t.id}`} defaultChecked={i === 0} />)}
      <div className="tab-head"><h2>Les prix du moment</h2><div tabIndex={0} role="group" aria-label="Choisir une catégorie">{tabs.map((t) => <label key={t.id} htmlFor={`t-${t.id}`}>{t.name}</label>)}</div><Arrows of=".panels .row" label="Faire défiler les produits" /></div>
      <div className="panels">{tabs.map((t) => <div key={t.id} className="row" tabIndex={0} role="group" aria-label={t.name}>{t.items.map((p) => <ProductCard key={p.id} p={p} modele={"modele" in t} type={!("modele" in t)} />)}</div>)}</div>
      <p className="all pad"><a className="btn" href="/baisses/">Voir toutes les promos du jour</a>{soon && <a className="btn ghost" href={soon.href}>{soon.name}</a>}</p>
    </section>
    <PourVous />
    <Banniere emplacement="accueil" />
    {gapTop.length > 3 && <section><h2>Même produit, moins cher ailleurs</h2><Gaps list={gapTop} /><p className="all"><a className="btn" href="/moins-cher/">Les {gaps().length.toLocaleString("fr-BE")} écarts du jour</a></p></section>}
    <section className="cats" aria-labelledby="rayons"><h2 id="rayons">Les rayons</h2>
      <nav className="uv mq rv" aria-label="Tous les rayons">
        <h3 className="rv-t sr">Tous les rayons</h3>
        <div className="uv-r" role="radiogroup" aria-label="Univers">{univers.map((g, i) => <label key={g.name}><input type="radio" name="univers-accueil" defaultChecked={i === 0} />{g.name}</label>)}</div>
        <div className="uv-p">{univers.map((g) => <section key={g.name} aria-label={g.name}><h3 className="uv-h">{g.name}</h3>{g.subs.map((s) => <div key={s.name} className="uv-s"><h4>{s.name}</h4><div className="chips">{s.list.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Icon id={c.slug} />{c.name} <small>{byCategory(c.slug).length}</small></a>)}</div></div>)}</section>)}</div>
      </nav></section>
    <section className="mois" aria-labelledby="mois"><h2 id="mois">Faut-il acheter en {MONTHS[m - 1]} ?</h2>
      <div className="mois-g">
        <div className="mois-c ok"><h3><b>{bons.length}</b> rayons au bon moment</h3><p>Les prix y sont habituellement au plus bas ce mois-ci.</p><div className="chips">{bons.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}{bons.length > 8 && <a className="plus" href="/calendrier/">+ {bons.length - 8} autres rayons</a>}</div></div>
        <div className="mois-c wait"><h3><b>{plusTard.length}</b> rayons où patienter</h3><p>{fine("Les prix baissent plus tard : on vous dit quand.")}</p><div className="chips">{plusTard.map(({ c, mois }) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name} <small>{mois}</small></a>)}{plusTard.length > 8 && <a className="plus" href="/calendrier/">+ {plusTard.length - 8} autres rayons</a>}</div></div>
      </div>
      <p className="all"><a className="btn" href="/calendrier/">Le calendrier mois par mois</a></p></section>
    <section className="outils" aria-labelledby="outils"><h2 id="outils">Avant d’acheter</h2>
      <div className="outils-g">
        <div><h3><a href="/quand-acheter/">{fine("Quand acheter quoi ?")}</a></h3><p>Le bon mois pour chaque modèle suivi.</p><div className="chips">{families.slice(0, 22).map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>{x.name}</a>)}{families.length > 6 && <a className="plus" href="/quand-acheter/">+ {families.length - 6} autres modèles</a>}</div></div>
        <div><h3><a href="/comparer/">Comparer deux modèles</a></h3><p>Les prix et les différences, côte à côte.</p><div className="chips">{melangeDuels().map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}<a className="plus" href="/comparer/">Toutes les comparaisons</a></div></div>
        {/* Soldes par rayon, toute l’année : les pages /soldes/<rayon>/ ne sont sinon liées depuis l’accueil qu’en période de soldes. */}
        {rayonsSoldes().length > 0 && <div><h3><a href="/soldes/">Soldes par rayon</a></h3><p>Les remises relevées, rayon par rayon.</p><div className="chips">{rayonsSoldes().slice(0, 10).map((c) => <a key={c.slug} href={`/soldes/${c.slug}/`}>{c.name}</a>)}{rayonsSoldes().length > 10 && <a className="plus" href="/soldes/">+ {rayonsSoldes().length - 10} autres rayons</a>}</div></div>}
        <div><h3><a href="/idees-cadeaux/">Idées cadeaux</a></h3><p>Par budget, au prix d’aujourd’hui.</p><div className="chips">{kind("cadeau").map((c) => <a key={c.slug} href={c.path}>{c.short}</a>)}</div></div>
      </div></section>
    <section className="bien" aria-labelledby="bien"><h2 id="bien">Bien acheter</h2><div className="guides">{featuredAccueil(m).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><h3>{fine(g.title)}</h3><p>{fine(g.description)}</p></a>)}</div><p className="all"><a className="btn" href="/guides/">Les {GUIDES.length} guides</a></p></section>
  </>);
}
