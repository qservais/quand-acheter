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
import "./accueil-decision.css";
import Search from "@/components/Search";
import { LiensHaut } from "@/components/Bande";
import { best } from "@/lib/offers";
import { live, inStock, navCategories, withVerdict, eur, MONTHS, byCategory, groups, univers, partenaire, partenairesDabord, rond, merchant } from "@/lib/data";
import { split } from "@/lib/title";
import Gaps from "@/components/Gaps";
import { gapList, gaps, kind } from "@/lib/collections";
import { cyberMonday, nextSales } from "@/lib/events";
import { duels } from "@/lib/versus";
import { deals, moves } from "@/lib/deals";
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
// Mini-courbe de l'exemple : prix en paliers, le plus bas et le prix du jour marqués.
function Courbe({ pts }: { pts: { d: string; p: number }[] }) {
  const w = 560, h = 120, l = pts.map((x) => [Date.parse(x.d), x.p]), t0 = l[0][0], t1 = Math.max(l.at(-1)![0], t0 + 1), ys = l.map((x) => x[1]), lo = Math.min(...ys), hi = Math.max(...ys);
  const X = (t: number) => (7 + ((t - t0) / (t1 - t0)) * (w - 14)).toFixed(1), Y = (v: number) => (9 + (1 - (v - lo) / (hi - lo || 1)) * (h - 18)).toFixed(1), k = l[ys.lastIndexOf(lo)], z = l.at(-1)!;
  return <svg className="ac-k" viewBox={`0 0 ${w} ${h}`} aria-hidden="true"><path className="g" d={`M0,${Y(hi)}H${w}M0,${Y(lo)}H${w}`} /><path d={l.map(([t, v], i) => i ? `H${X(t)}V${Y(v)}` : `M${X(t)},${Y(v)}`).join("")} /><circle className="lo" cx={X(k[0])} cy={Y(lo)} r="5" /><circle cx={X(z[0])} cy={Y(z[1])} r="6" /></svg>;
}
export default function Home() {
  const ps = live().map(withVerdict), stock = ps.filter(inStock), m = new Date().getMonth() + 1;
  const rank = { good: 0, ok: 1, none: 2, wait: 3 };
  const drops = moves.map((x) => x.p); /* la liste et l'ordre de /baisses/ (lib/deals, moves) : le tableau d'accueil ne met plus en tête une baisse que la page des baisses ne montre pas */
  const good = partenairesDabord(uniques(deals.map((x) => x.p))).slice(0, 12);
  const cats = groups[0].list.toSorted((a, b) => Number(b.bestMonths.includes(m)) - Number(a.bestMonths.includes(m)));
  const of = (slug: string) => byCategory(slug).filter((p) => p.image).map(withVerdict).sort((a, b) => Number(inStock(b)) - Number(inStock(a)) || Number(partenaire(b.merchant)) - Number(partenaire(a.merchant)) || Number(PACK.test(a.name)) - Number(PACK.test(b.name)) || rank[a.v.tone] - rank[b.v.tone] || b.v.current - a.v.current);
  // Photos des rayons : d'abord les plus fortes baisses connues, puis les produits les plus recherchés ; partenaires en tête de chaque groupe.
  const photo = stock.filter((p) => p.image), drop = (p: (typeof ps)[number]) => p.v.current / p.history.find((h) => Date.now() - Date.parse(h.d) < 548 * 864e5)!.p - 1;
  const WANTED = /oled evo 55|nintendo switch 2 \(|iphone 17 pro max|dyson v15|airpods pro|ipad|fenix 8|macbook|surface laptop|alpha|saros|odyssey|sonos move|airfryer/i;
  const picks = [...partenairesDabord(photo.filter((p) => drop(p) < -0.05).sort((x, y) => drop(x) - drop(y))), ...partenairesDabord(photo.filter((p) => WANTED.test(p.name)).sort((x, y) => y.v.current - x.v.current)), ...partenairesDabord(photo)];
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
  const bons = cats.filter((c) => c.bestMonths.includes(m));
  const tabs = [...(good.length > 3 ? [{ id: "plus-bas", name: "Au plus bas", items: good }] : []),
    ...cats.map((c) => ({ id: c.slug, name: c.name, modele: true, items: chefs(of(c.slug)).filter((p, i, all) => all.findIndex((x) => stem(x.name) === stem(p.name)) === i).slice(0, 10) }))].slice(0, 8);
  // Vitrine du haut (comme Coolblue ou Amazon) : le rendez-vous du moment en grand, les baisses et les écarts à côté, puis les plus fortes baisses.
  const sx = saison(), ouvert = new Date().toISOString().slice(0, 10) >= sale.from, dans = Math.round((Date.parse(sale.from) - Date.parse(new Date().toISOString().slice(0, 10))) / 864e5);
  const camp = sx?.[0] === "/idees-cadeaux/" ? { href: sx[0], e: "Noël", t: "Idées cadeaux de Noël", s: "", go: "Toutes les idées cadeaux", l: kind("cadeau").slice(0, 6).map((c) => [c.path, c.short] as const) }
    : sx?.[0] === "/soldes/" ? { href: sx[0], e: ouvert ? "En cours" : `Dans ${dans} jours`, t: `${sale.name} ${sale.from.slice(0, 4)}`, s: ouvert ? `Jusqu’au ${date(sale.to)} : seulement les vraies remises.` : `Du ${date(sale.from)} au ${date(sale.to)}. Les prix à surveiller dès maintenant.`, go: "Les vraies remises des soldes", l: rayonsSoldes().slice(0, 6).map((c) => [`/soldes/${c.slug}/`, c.name] as const) }
    : sx?.[0] === "/black-friday/" ? { href: sx[0], e: "Novembre", t: `Black Friday ${y}`, s: "", go: "Le Black Friday", l: [] as (readonly [string, string])[] }
    : { href: "/calendrier/", e: "Ce mois-ci", t: `Faut-il acheter en ${MONTHS[m - 1]} ?`, s: `${bons.length} rayons sont au bon moment.`, go: "Le calendrier des achats", l: bons.slice(0, 6).map((c) => [`/meilleur-moment-pour-acheter/${c.slug}/`, c.name] as const) };
  // Exemple d'avis en tête de page : un modèle connu au bon moment (sinon un modèle à attendre), dont le prix a vraiment bougé ; les plus connus d'abord.
  const CONNUS = /iphone|galaxy s\d|playstation|ps5|switch 2|macbook|ipad|airpods|dyson|sony|bose|garmin/i, mouv = (p: (typeof ps)[number]) => p.history.filter((h, i, l) => i > 0 && h.p !== l[i - 1].p).length;
  const haut = (p: (typeof ps)[number]) => Math.max(...p.history.map((h) => h.p)), note = (p: (typeof ps)[number]) => (p.v.tone === "good" ? 20 : 0) + (/iphone|galaxy s\d|playstation|macbook|ipad/i.test(p.name) ? 4 : 0) + Math.min(8, mouv(p));
  const ex = uniques(stock.filter((p) => p.image && best(p).own && best(p).stock && (p.v.tone === "good" || p.v.tone === "wait") && CONNUS.test(p.name) && !PACK.test(p.name) && mouv(p) >= 3 && haut(p) / p.v.minAll > 1.08 && haut(p) / p.v.minAll < 1.7)).sort((a, b) => note(b) - note(a))[0];
  // Baisses du jour : une par rayon, sans l'exemple du haut ; au-delà de 60 %, l'ancien prix est plus souvent une annonce isolée qu'une vraie baisse.
  const vus = new Set<string>(ex ? [ex.category] : []), fortes = partenairesDabord(uniques(drops)).filter((p) => p.image && p.id !== ex?.id && quote(p).changePct > -60 && !vus.has(p.category) && !!vus.add(p.category)).slice(0, 5);
  // Calendrier : les rayons les plus cherchés sur douze mois, et le prochain mois favorable.
  const annee = RANGEE.slice(0, 6).concat("machines-a-cafe", "lego").map((r) => navCategories.find((c) => c.slug === r)).filter((c) => !!c), prochain = (l: number[]) => [...l].sort((a, b) => ((a - m + 12) % 12) - ((b - m + 12) % 12))[0];
  // Duels de l’accueil : un par rayon d’abord (pas seulement Apple), puis les modèles phares, 14 au plus.
  const melangeDuels = () => { const all = duels(), un = all.filter((d, i) => all.findIndex((x) => x.a.cat === d.a.cat) === i), phares = all.filter((d) => /iphone|galaxy s|pixel|watch|ipad|macbook|airpods/i.test(d.a.full));
    return [...un, ...phares].filter((d, i, l) => l.indexOf(d) === i).slice(0, 14); };
  return (<>
    <LiensHaut />
    <section className="ac-h" aria-label="Rechercher un produit">
      <div className="ac-l"><h1><span className="sr">{fine("J’achète ou j’attends ? Prix high-tech en Belgique")}</span><span aria-hidden="true">J’achète<br /><i>{fine("ou j’attends ?")}</i></span></h1>
        <Search />
        <p className="ac-q"><span>Souvent cherchés</span>{["iPhone 17", "PS5", "Galaxy S26", "TV OLED"].map((q) => <a key={q} href={`/produits/?q=${encodeURIComponent(q)}`}>{q}</a>)}</p></div>
      {ex && (() => { const o = best(ex), t = split(ex.name), hi = haut(ex); return <a className={["ac-d", ex.v.tone].join(" ")} href={`/produit/${ex.slug}/`}>
        <span className="ac-v"><Icon id={ex.v.tone === "good" ? "acheter" : "attendre"} /><span><small>Notre avis</small><b>{ex.v.label}</b></span></span>
        <span className="ac-b"><img src={ex.image!} srcSet={set(ex.image!)} sizes="72px" alt="" width={72} height={72} fetchPriority="high" /><span className="ac-n"><b>{t.base}</b><small>{t.specs.slice(0, 3).join(", ")}</small></span><span className="ac-p"><strong>{eur(o.price)}</strong><small>{o.name}, {date(o.date)}</small></span></span>
        <Courbe pts={ex.history} /><small className="ac-per">Prix relevés chez {merchant(ex.merchant).name}, du {date(ex.history[0].d)} au {date(ex.history.at(-1)!.d)}</small><span className="ac-m"><span>Plus bas <b>{eur(Math.min(ex.v.minAll, o.price))}</b></span><span>Plus haut <b>{eur(hi)}</b></span></span><span className="ac-go">Voir l’analyse →</span></a>; })()}
    </section>
    <section className="ac-now" aria-labelledby="ac-now"><div className="ac-t"><h2 id="ac-now">En ce moment</h2><a href="/baisses/">Toutes les baisses</a></div>
      <div className="ac-g">
        {camp.href !== "/calendrier/" && <div className="ac-s"><small>{camp.e}</small><a className="ac-st" href={camp.href}>{camp.t}</a>{camp.s && <p>{camp.s}</p>}{camp.l.length > 0 && <div className="ac-sl">{camp.l.map(([h, t]) => <a key={h} href={h}>{t}</a>)}</div>}</div>}
        {fortes.length > 0 && <table className="ac-tb"><thead><tr><th scope="col">Baisse du jour</th><th scope="col">Relevé précédent</th><th scope="col">Aujourd’hui</th><th scope="col">Écart</th></tr></thead><tbody>{fortes.map((p) => { const q = quote(p), t = split(p.name); return <tr key={p.id}><th scope="row"><a href={`/produit/${p.slug}/`}><img src={p.image!.replace("/500x500/", "/300x300/")} alt="" width={56} height={56} loading="lazy" decoding="async" /><span><b>{t.base}</b>{t.specs.length > 0 && <small>{t.specs.slice(0, 3).join(", ")}</small>}</span></a></th><td><s>{eur(q.price - q.change)}</s></td><td><b>{eur(q.price)}</b></td><td className="ac-e">−{Math.abs(Math.round(q.changePct))} %</td></tr>; })}</tbody></table>}
      </div></section>
    <section className="ac-an" aria-labelledby="mois"><div className="ac-t"><h2 id="mois">Faut-il acheter en {MONTHS[m - 1]} ?</h2><a href="/calendrier/">Tout le calendrier</a></div>
      <table className="ac-c"><thead><tr><th scope="col"><span className="sr">Rayon</span></th>{MONTHS.map((n, i) => <th key={n} scope="col" className={i + 1 === m ? "now" : undefined}><span aria-hidden="true">{n[0].toUpperCase()}</span><span className="sr">{n}</span></th>)}<th scope="col">En {MONTHS[m - 1]}</th></tr></thead>
        <tbody>{annee.map((c) => <tr key={c.slug}><th scope="row"><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Icon id={c.slug} />{c.name}</a></th>{MONTHS.map((n, i) => { const on = c.bestMonths.includes(i + 1); return <td key={n} className={[on && "b", i + 1 === m && "now"].filter(Boolean).join(" ") || undefined}><i>{on && <span className="sr">favorable</span>}</i></td>; })}<td className="r">{c.bestMonths.includes(m) ? <b>Mois favorable</b> : <>Plutôt en {MONTHS[prochain(c.bestMonths) - 1]}</>}</td></tr>)}</tbody></table>
      <p className="ac-nb">Mois habituellement favorables pour chaque rayon. Le prix d’un produit précis se juge sur sa fiche.</p></section>
    {/* Espace publicitaire (lib/regie) : après les premières réponses utiles, plus sous le haut de page. */}
    <EspacePub page="accueil" />
    {covers.length >= 6 && <section className="vt-r" aria-labelledby="parcourir"><h2 id="parcourir">Parcourez les rayons</h2><nav aria-label="Rayons les plus cherchés">{covers.map(({ c, f, min }) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><img src={f!.image!} srcSet={set(f!.image!)} sizes="160px" alt="" width={300} height={300} loading="lazy" decoding="async" /><b>{c.name}</b><small>rayon dès {eur(min)}</small></a>)}</nav></section>}
    <section className="tabs full" aria-label="Produits par catégorie">
      {/* Nom propre à ce groupe : le menu a déjà un groupe « rayon », qui décochait celui-ci et vidait la vitrine. */}
      {tabs.map((t, i) => <input key={t.id} className="sr" type="radio" name="vitrine" id={`t-${t.id}`} defaultChecked={i === 0} />)}
      <div className="tab-head"><h2>Les prix du moment</h2><div tabIndex={0} role="group" aria-label="Choisir une catégorie">{tabs.map((t) => <label key={t.id} htmlFor={`t-${t.id}`}>{t.name}</label>)}</div><Arrows of=".panels .row" label="Faire défiler les produits" /></div>
      <div className="panels">{tabs.map((t) => <div key={t.id} className="row" tabIndex={0} role="group" aria-label={t.name}>{t.items.map((p) => <ProductCard key={p.id} p={p} modele={"modele" in t} type={!("modele" in t)} />)}</div>)}</div>
      <p className="all pad"><a className="btn" href="/baisses/">Voir toutes les promos du jour</a>{soon && <a className="btn ghost" href={soon.href}>{soon.name}</a>}</p>
    </section>
    <PourVous />
    <Banniere emplacement="accueil" />
    {gapTop.length > 3 && <section><h2>Même produit, moins cher ailleurs</h2><Gaps list={gapTop} /><p className="all"><a className="btn" href="/moins-cher/">Les {gaps().length.toLocaleString("fr-BE")} écarts du jour</a></p></section>}
    <section className="cats" aria-labelledby="rayons"><h2 id="rayons">Tous les rayons</h2>
      <nav className="uv mq rv" aria-label="Tous les rayons">
        <h3 className="rv-t sr">Tous les rayons</h3>
        <div className="uv-r" role="radiogroup" aria-label="Univers">{univers.map((g, i) => <label key={g.name}><input type="radio" name="univers-accueil" defaultChecked={i === 0} />{g.name}</label>)}</div>
        <div className="uv-p">{univers.map((g) => <section key={g.name} aria-label={g.name}><h3 className="uv-h">{g.name}</h3>{g.subs.map((s) => <div key={s.name} className="uv-s"><h4>{s.name}</h4><div className="chips">{s.list.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Icon id={c.slug} />{c.name} <small>{byCategory(c.slug).length}</small></a>)}</div></div>)}</section>)}</div>
      </nav></section>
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
