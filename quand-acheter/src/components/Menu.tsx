import { byCategory, groups, inStock, rond, withVerdict } from "@/lib/data";
import { best } from "@/lib/offers";
import { deals } from "@/lib/deals";
import { gaps, kind } from "@/lib/collections";
import { families } from "@/lib/families";
import { FEATURED } from "@/lib/guides";
import Logo from "./Logo";
import Icon from "./Icon";
import { AUTRE, LANGUE } from "@/lib/langue";
import { OUVERT } from "../../config/langues.mjs";
// Calculé une fois pour toutes les pages.
type R = { slug: string; name: string; n: number; low: number; from: string };
let memo: { name: string; list: R[] }[] | null = null;
const rayons = () => memo ??= groups.map((g) => ({ name: g.name, list: g.list.map((c): R => { const ps = byCategory(c.slug).filter(inStock), pr = ps.map((p) => best(p).price); return { slug: c.slug, name: c.name, n: ps.length, low: ps.filter((p) => withVerdict(p).v.tone === "good").length, from: pr.length ? rond(Math.min(...pr)) : "" }; }).filter((x) => x.n > 0) })).filter((g) => g.list.length);
const POP = ["iphone", "samsung-galaxy", "google-pixel", "ps5", "switch-2", "macbook", "ipad", "airpods", "apple-watch", "dyson"];
const BR = ["apple", "samsung", "sony", "lg", "garmin", "bose", "jura", "hp"];
// Menu complet. S'ouvre et se ferme sans JavaScript (popover natif).
export const Burger = () => <button type="button" className="burger" popoverTarget="menu" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg><span>Menu</span></button>;
export default function Menu() {
  const pop = POP.map((s) => families.find((f) => f.slug === s)).filter((f) => !!f).slice(0, 8), br = BR.map((s) => kind("marque").find((x) => x.slug === s)).filter((x) => !!x);
  const L = [["/baisses/", "Baisses du jour", deals.length, "baisses"], ["/moins-cher/", "Moins cher ailleurs", gaps().length, "moins-cher"], ["/quand-acheter/", "Quand acheter", 0, "quand"], ["/comparer/", "Comparer deux modèles", 0, "comparer"], ["/calendrier/", "Calendrier des achats", 0, "calendrier"], ["/idees-cadeaux/", "Idées cadeaux", 0, "cadeaux"], ["/soldes/", "Soldes", 0, "soldes"], ["/barometre/", "Baromètre des prix", 0, "barometre"], ["/mes-produits/", "Mes produits", 0, "suivis"], ["/ajouter/", "Faire suivre un produit", 0, "ajouter"]] as const;
  return (<div id="menu" popover="auto" role="dialog" aria-label="Menu" className="menu" tabIndex={-1} autoFocus>
    <div className="menu-top"><a href="/" aria-label="Accueil"><Logo /></a><button type="button" className="menu-x" popoverTarget="menu" popoverTargetAction="hide"><span>Fermer</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
    <form className="menu-q search" role="search" aria-label="Menu" action="/produits/"><label htmlFor="mq" className="sr">Rechercher un produit</label><input id="mq" name="q" type="search" enterKeyHint="search" autoComplete="off" placeholder="Rechercher un produit" /></form>
    <div className="menu-g">
      <nav aria-label="Tous les rayons" className="menu-r">{rayons().map((g) => <section key={g.name}><h2>{g.name}</h2><ul role="list">{g.list.map((c) => <li key={c.slug}><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Icon id={c.slug} /><b>{c.name}</b><small>{c.n} en stock, dès {c.from}</small>{c.low > 0 && <em>{c.low} prix bas</em>}</a></li>)}</ul></section>)}</nav>
      <div className="menu-c">
        <nav aria-label="Payer moins cher"><h2>Payer moins cher</h2><ul role="list">{L.map(([h, l, n, ic]) => <li key={h}><a href={h}><Icon id={ic} /><span>{l}</span>{n > 0 && <small>{n}</small>}</a></li>)}</ul></nav>
        <nav aria-label="Modèles recherchés"><h2>Modèles recherchés</h2><ul role="list">{pop.map((f) => <li key={f.slug}><a href={`/quand-acheter/${f.slug}/`}>{f.name}</a></li>)}<li><a href="/quand-acheter/" className="more-l">Tous les modèles</a></li></ul></nav>
        <nav aria-label="Marques"><h2>Marques</h2><ul role="list">{br.map((x) => <li key={x.slug}><a href={x.path}>{x.h1}</a></li>)}<li><a href="/marque/" className="more-l">Toutes les marques</a></li></ul></nav>
        <nav aria-label="Guides du menu"><h2>Guides</h2><ul role="list">{FEATURED.slice(0, 6).map((g) => <li key={g.slug}><a href={`/guides/${g.slug}/`}>{g.short}</a></li>)}<li><a href="/guides/" className="more-l">Tous les guides</a></li></ul></nav>
        {OUVERT && <p className="menu-l"><a data-langue="" href={`${AUTRE}/?langue=1`} hrefLang={LANGUE === "fr" ? "nl" : "fr"} lang={LANGUE === "fr" ? "nl" : "fr"}>Nederlands</a></p>}
      </div>
    </div></div>);
}
