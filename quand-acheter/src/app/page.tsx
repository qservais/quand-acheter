import Icon from "@/components/Icon";
import Arrows from "@/components/Arrows";
import { page as share } from "@/lib/share";
import { Fragment } from "react";
import ProductCard from "@/components/ProductCard";
import { chefs, uniques } from "@/lib/variantes";
import Hero from "@/components/Hero";
import Banniere from "@/components/Banniere";
import PourVous from "@/components/PourVous";
import "./hero.css";
import "./accueil.css";
import Search from "@/components/Search";
import { live, inStock, navCategories, withVerdict, eur, MONTHS, byCategory, groups, univers, partenaire, partenairesDabord, meta } from "@/lib/data";
import { split } from "@/lib/title";
import Gaps from "@/components/Gaps";
import { gapList, gaps, kind } from "@/lib/collections";
import { cyberMonday, nextSales } from "@/lib/events";
import { duels } from "@/lib/versus";
import { deals } from "@/lib/deals";
import { families } from "@/lib/families";
import { FEATURED, GUIDES } from "@/lib/guides";
import { quote, set } from "@/lib/market";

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
  // Scènes du hero : une par rayon. D'abord les plus fortes baisses connues, puis les produits les plus recherchés ; partenaires en tête de chaque groupe.
  const photo = stock.filter((p) => p.image), drop = (p: (typeof ps)[number]) => p.v.current / p.history.find((h) => Date.now() - Date.parse(h.d) < 548 * 864e5)!.p - 1;
  const WANTED = /oled evo 55|nintendo switch 2 \(|iphone 17 pro max|dyson v15|airpods pro|ipad|fenix 8|macbook|surface laptop|alpha|saros|odyssey|sonos move|airfryer/i;
  const picks = [...partenairesDabord(photo.filter((p) => drop(p) < -0.05).sort((x, y) => drop(x) - drop(y))), ...partenairesDabord(photo.filter((p) => WANTED.test(p.name)).sort((x, y) => y.v.current - x.v.current)), ...partenairesDabord(photo)];
  const chosen = navCategories.map((c) => picks.find((p) => p.category === c.slug)).filter((p) => !!p).slice(0, 9).sort((x, y) => drop(x) - drop(y));
  const scenes = chosen.map((p) => ({ slug: p.slug, name: p.name, base: split(p.name).base, specs: split(p.name).specs.join(", "), image: p.image!, tone: p.v.tone, category: navCategories.find((c) => c.slug === p.category)!.name, points: p.history.map(({ d, p: x }) => ({ d, p: x })) }));
  // Le rendez-vous du moment, seulement quand il approche.
  const near = (d: string, before: number, after: number) => { const x = (Date.parse(d) - Date.now()) / 864e5; return x <= before && x >= -after; }, y = new Date().getUTCFullYear(), sale = nextSales();
  const soon = near(cyberMonday(y), 6, 1.2) ? { href: "/cyber-monday/", name: `Cyber Monday ${y}` } : near(sale.from, 21, 28) ? { href: "/soldes/", name: sale.name } : new Date().getUTCMonth() === 11 && new Date().getUTCDate() < 25 ? { href: "/idees-cadeaux/", name: "Idées cadeaux" } : null;
  const gapTop = gapList(5);
  const star = scenes[0];
  // Grille des catégories : un visuel simple (pas de lot), deux cases larges si besoin pour finir les rangées de quatre.
  const covers = groups[0].list.slice(0, 8).map((c) => { const all = byCategory(c.slug), here = photo.filter((p) => p.category === c.slug), plain = here.filter((p) => !PACK.test(p.name));
    return { c, n: all.length, min: Math.min(...(here.length ? here : all.map(withVerdict)).map((p) => p.v.current)), f: plain.find((p) => WANTED.test(p.name)) ?? plain[0] ?? here[0] }; });
  const wide = [0, 9, 4].slice(0, (4 - (covers.length % 4)) % 4);
  // Chiffres du jour, sous la recherche : la preuve que les prix sont vraiment relevés.
  const run = meta().lastRun, jour = run ? new Date(run).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "Europe/Brussels" }) : null;
  const bons = cats.filter((c) => c.bestMonths.includes(m)), plusTard = cats.filter((c) => !c.bestMonths.includes(m)).map((c) => ({ c, mois: MONTHS[(c.bestMonths.find((x) => x > m) ?? Math.min(...c.bestMonths)) - 1] }));
  const tabs = [...(drops.length > 3 ? [{ id: "baisses", name: "En baisse", items: partenairesDabord(uniques(drops)).slice(0, 12) }] : []), ...(good.length > 3 ? [{ id: "plus-bas", name: "Au plus bas", items: good }] : []),
    ...cats.map((c) => ({ id: c.slug, name: c.name, modele: true, items: chefs(of(c.slug)).filter((p, i, all) => all.findIndex((x) => stem(x.name) === stem(p.name)) === i).slice(0, 10) }))].slice(0, 8);
  return (<>
    <Hero scenes={scenes}>
      <h1><span className="sr">J’achète ou j’attends ? Prix high-tech en Belgique</span>
        {["J’achète", "ou j’attends ?"].map((l, n) => <span key={l} className="big" aria-hidden="true">{[...l].map((x, i) => <Fragment key={i}>{x === " " ? "\u00a0" : <span style={{ "--i": n * 6 + i } as React.CSSProperties}>{x}</span>}</Fragment>)}</span>)}
      </h1>
      <Search />
      <p className="pouls"><a href="/baisses/"><b>{deals.length}</b> vraies baisses</a><a href="/moins-cher/"><b>{gaps().length}</b> écarts entre magasins</a><a href="/produits/"><b>{live().length.toLocaleString("fr-BE")}</b> prix relevés{jour ? ` le ${jour}` : ""}</a></p>
    </Hero>
    <section className="tabs full" aria-label="Produits par catégorie">
      {tabs.map((t, i) => <input key={t.id} className="sr" type="radio" name="rayon" id={`t-${t.id}`} defaultChecked={i === 0} />)}
      <div className="tab-head"><h2>Les prix du moment</h2><div tabIndex={0} role="group" aria-label="Choisir une catégorie">{tabs.map((t) => <label key={t.id} htmlFor={`t-${t.id}`}>{t.name}</label>)}</div><Arrows of=".panels .row" label="Faire défiler les produits" /></div>
      <div className="panels">{tabs.map((t) => <div key={t.id} className="row" tabIndex={0} role="group" aria-label={t.name}>{t.items.map((p) => <ProductCard key={p.id} p={p} modele={"modele" in t} />)}</div>)}</div>
      <p className="all pad"><a className="btn" href="/baisses/">Les {deals.length} vraies baisses</a>{soon && <a className="btn ghost" href={soon.href}>{soon.name}</a>}</p>
    </section>
    <PourVous />
    <Banniere emplacement="accueil" />
    {gapTop.length > 3 && <section><h2>Même produit, moins cher ailleurs</h2><Gaps list={gapTop} /><p className="all"><a className="btn" href="/moins-cher/">Les {gaps().length} écarts du jour</a></p></section>}
    <section className="cats" aria-labelledby="rayons"><h2 id="rayons">Les rayons</h2>
      <nav className="bento" aria-label="Rayons les plus suivis">{covers.map(({ c, f, n, min }, i) => <a key={c.slug} className={wide.includes(i) ? "w" : undefined} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>
        <span className="bt"><b>{c.name}</b><small>{n} produits</small></span>
        {f?.image && <img src={f.image} srcSet={set(f.image)} sizes="(max-width:760px) 40vw, 22vw" alt="" width={500} height={500} loading="lazy" decoding="async" />}
        <span className="bp">dès {eur(min)}</span></a>)}</nav>
      <nav className="uv mq rv" aria-label="Tous les rayons">
        <h3 className="rv-t">Tous les rayons</h3>
        <div className="uv-r" role="radiogroup" aria-label="Univers">{univers.map((g, i) => <label key={g.name}><input type="radio" name="univers-accueil" defaultChecked={i === 0} />{g.name}</label>)}</div>
        <div className="uv-p">{univers.map((g) => <section key={g.name} aria-label={g.name}><h3 className="uv-h">{g.name}</h3>{g.subs.map((s) => <div key={s.name} className="uv-s"><h4>{s.name}</h4><div className="chips">{s.list.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Icon id={c.slug} />{c.name} <small>{byCategory(c.slug).length}</small></a>)}</div></div>)}</section>)}</div>
      </nav></section>
    <section className="mois" aria-labelledby="mois"><h2 id="mois">Faut-il acheter en {MONTHS[m - 1]} ?</h2>
      <div className="mois-g">
        <div className="mois-c ok"><h3><b>{bons.length}</b> rayons au bon moment</h3><p>Les prix y sont habituellement au plus bas ce mois-ci.</p><div className="chips">{bons.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}{bons.length > 8 && <a className="plus" href="/calendrier/">+ {bons.length - 8} autres rayons</a>}</div></div>
        <div className="mois-c wait"><h3><b>{plusTard.length}</b> rayons où patienter</h3><p>Un meilleur mois arrive : nous indiquons lequel.</p><div className="chips">{plusTard.map(({ c, mois }) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name} <small>{mois}</small></a>)}{plusTard.length > 8 && <a className="plus" href="/calendrier/">+ {plusTard.length - 8} autres rayons</a>}</div></div>
      </div>
      <p className="all"><a className="btn" href="/calendrier/">Le calendrier mois par mois</a></p></section>
    <section className="outils" aria-labelledby="outils"><h2 id="outils">Avant d’acheter</h2>
      <div className="outils-g">
        <div><h3><a href="/quand-acheter/">Quand acheter quoi ?</a></h3><p>Le bon mois pour chaque modèle suivi.</p><div className="chips">{families.slice(0, 22).map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>{x.name}</a>)}{families.length > 6 && <a className="plus" href="/quand-acheter/">+ {families.length - 6} autres modèles</a>}</div></div>
        <div><h3><a href="/comparer/">Comparer deux modèles</a></h3><p>Prix du jour et différences, côte à côte.</p><div className="chips">{duels().filter((d) => /iphone|galaxy s|pixel|watch|ipad|macbook|airpods/i.test(d.a.full)).slice(0, 14).map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}<a className="plus" href="/comparer/">Toutes les comparaisons</a></div></div>
        <div><h3><a href="/idees-cadeaux/">Idées cadeaux</a></h3><p>Par budget, au vrai prix du jour.</p><div className="chips">{kind("cadeau").map((c) => <a key={c.slug} href={c.path}>{c.short}</a>)}</div></div>
      </div></section>
    <section className="bien" aria-labelledby="bien"><h2 id="bien">Bien acheter</h2><div className="guides">{FEATURED.map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><h3>{g.title}</h3><p>{g.description}</p></a>)}</div><p className="all"><a className="btn" href="/guides/">Les {GUIDES.length} guides</a></p></section>
  </>);
}
