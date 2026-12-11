import { byCategory, univers, inStock, navCategories } from "@/lib/data";
import { deals } from "@/lib/deals";
import { gaps, kind } from "@/lib/collections";
import { families } from "@/lib/families";
import { FEATURED } from "@/lib/guides";
import Logo from "./Logo";
import Icon from "./Icon";
import { AUTRE, LANGUE } from "@/lib/langue";
import { OUVERT } from "../../config/langues.mjs";
import { motFr } from "@/app/fr/partage";
// Nom de rayon : sur les pages /fr/, fr.css montre le mot de France (« Plaques de cuisson ») au lieu du mot belge.
const Nom = ({ t }: { t: string }) => { const f = motFr(t); return f === t ? t : <><span className="mot-be">{t}</span><span className="mot-fr">{f}</span></>; };
// Calculé une fois pour toutes les pages, dans l'ordre des sous-catégories.
type R = { slug: string; name: string; n: number; fam: { slug: string; name: string }[] };
type U = { name: string; subs: { name: string; list: R[] }[] };
let memo: U[] | null = null;
const maj = (t: string) => /^\p{Ll}{2}/u.test(t) ? t.charAt(0).toUpperCase() + t.slice(1) : t;
// Familles d'un rayon, sans les déclinaisons (« iPhone 17 » quand « iPhone » existe).
const fams = (cat: string) => { const fs = families.filter((f) => f.cat === cat); return fs.filter((f) => !fs.some((o) => o !== f && f.slug.startsWith(`${o.slug}-`))).slice(0, 4).map((f) => ({ slug: f.slug, name: maj(f.name) })); };
export const rayons = () => memo ??= univers.map((g) => ({ name: g.name, subs: g.subs.map((s) => ({ name: s.name, list: s.list.map((c): R => { return { slug: c.slug, name: c.name, n: byCategory(c.slug).filter(inStock).length, fam: fams(c.slug) }; }).filter((x) => x.n > 0) })).filter((s) => s.list.length) })).filter((g) => g.subs.length);
// Ordre des listes du menu : pages les plus vues d'abord (mesure d'usage, 30 jours au 9 décembre 2026 ; pilote/usage-lecture.mjs). Mêmes liens qu'avant, seul l'ordre change.
const POP = ["ps5", "ipad", "samsung-galaxy", "switch-2", "iphone", "google-pixel", "macbook", "airpods", "apple-watch", "dyson"];
const BR = ["apple", "samsung", "sony", "lg", "garmin", "bose", "jura", "hp"];
// Rayons du pied de page : les six premiers de chaque grande famille, dans l'ordre du site.
const ordre = (slug: string) => navCategories.findIndex((c) => c.slug === slug);
// Dans un <details> : tous les liens restent dans la page (lus par Google), seul l’affichage est replié.
export const PiedRayons = () => <details className="foot-d"><summary>Voir tous les rayons</summary><nav className="foot-r" aria-label="Rayons, pied de page">{rayons().map((g) => <div key={g.name}><p>{g.name}</p>{g.subs.flatMap((s) => s.list).toSorted((a, b) => ordre(a.slug) - ordre(b.slug)).slice(0, 6).map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Nom t={c.name} /></a>)}</div>)}<div><p>Tout le site</p><a href="/produits/">Tous les rayons</a><a href="/marque/">Toutes les marques</a><a href="/quand-acheter/">Tous les modèles</a></div></nav></details>;
// Menu modal, en quelques lignes de JavaScript (le menu s'ouvre et se ferme sans) : à l'ouverture, tout le reste de la page devient inerte
// (sauf la barre d'onglets, dont le bouton Menu sert de croix sur téléphone). Le focus reste donc dans le menu, et un toucher à côté
// le ferme sans suivre le lien qui se trouve dessous (bandeau, barre d'achat) : l'élément inerte laisse passer le toucher jusqu'à la page,
// ce qui ferme le menu (popover="auto"). « ← Tous les univers » s'utilise aussi au clavier (Entrée, Espace).
const MODAL = '(function(){var m=document.getElementById("menu");if(!m)return;var g=[];m.addEventListener("toggle",function(e){if(e.newState==="open"){[].forEach.call(document.body.children,function(x){if(x!==m&&!x.inert&&!x.matches("script,.tabbar")){x.inert=true;g.push(x)}})}else{g.forEach(function(x){x.inert=false});g=[]}});var b=m.querySelector(".uv-back");if(b)b.addEventListener("keydown",function(e){if(e.key==="Enter"||e.key===" "){e.preventDefault();b.click();var r=document.getElementById("uv0");if(r)r.focus()}})})()';
// Menu complet. S'ouvre et se ferme sans JavaScript (popover natif).
export const Burger = () => <button type="button" className="burger" popoverTarget="menu" aria-haspopup="dialog"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg><span>Menu</span></button>;
export default function Menu() {
  const pop = POP.map((s) => families.find((f) => f.slug === s)).filter((f) => !!f).slice(0, 8), br = BR.map((s) => kind("marque").find((x) => x.slug === s)).filter((x) => !!x);
  const L = [["/comparer/", "Comparer deux modèles", 0, "comparer"], ["/baisses/", "Promos du jour", 0, "baisses"], ["/quand-acheter/", "Quand acheter", 0, "quand"], ["/mes-produits/", "Mes produits", 0, "suivis"], ["/soldes/", "Soldes", 0, "soldes"], ["/moins-cher/", "Moins cher ailleurs", 0, "moins-cher"], ["/idees-cadeaux/", "Idées cadeaux", 0, "cadeaux"], ["/calendrier/", "Calendrier des achats", 0, "calendrier"], ["/barometre/", "Baromètre des prix", 0, "barometre"], ["/ajouter/", "Faire suivre un produit", 0, "ajouter"]] as const;
  return (<><div id="menu" popover="auto" role="dialog" aria-modal="true" aria-label="Menu" className="menu" tabIndex={-1} autoFocus>
    <div className="menu-top"><button type="button" className="menu-x" popoverTarget="menu" popoverTargetAction="hide"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg><span>Fermer</span></button><a href="/" aria-label="Accueil"><Logo /></a></div>
    <form className="menu-q search" role="search" aria-label="Menu" action="/produits/"><label htmlFor="mq" className="sr">Rechercher un produit</label><input id="mq" name="q" type="search" enterKeyHint="search" autoComplete="off" placeholder="Rechercher un produit" /></form>
    <div className="menu-g">
      <nav aria-label="Tous les rayons" className="uv">
        <input type="radio" name="rayon" id="uv0" className="uv-0" defaultChecked aria-label="Tous les univers" /><div className="uv-r" role="radiogroup" aria-label="Rayons">{rayons().map((g) => <label key={g.name}><input type="radio" name="rayon" /><Icon id={g.subs[0]?.list[0]?.slug ?? "baisses"} /><span className="uv-n">{g.name}</span><small className="uv-c">{g.subs.reduce((n, s) => n + s.list.length, 0)} rayons</small></label>)}</div><label htmlFor="uv0" className="uv-back" role="button" tabIndex={0}>← Tous les univers</label>
        <div className="uv-p">{rayons().map((g) => <section key={g.name} aria-label={g.name}><h2 className="uv-h">{g.name}</h2>{g.subs.map((s) => <div key={s.name} className="uv-s">{g.subs.length > 1 && <h3>{s.name}</h3>}<ul role="list">{s.list.map((c) => <li key={c.slug}><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}><Icon id={c.slug} /><span><b><Nom t={c.name} /></b></span></a>{c.fam.length > 0 && <p className="uv-f">{c.fam.map((f) => <a key={f.slug} href={`/quand-acheter/${f.slug}/`}>{f.name}</a>)}</p>}</li>)}</ul></div>)}</section>)}</div>
      </nav>
      <div className="menu-c">
        <nav aria-label="Payer moins cher"><h2>Payer moins cher</h2><ul role="list">{L.map(([h, l, n, ic]) => <li key={h}><a href={h}><Icon id={ic} /><span>{l}</span>{n > 0 && <small>{n}</small>}</a></li>)}</ul></nav>
        <nav aria-label="Modèles recherchés"><h2>Modèles recherchés</h2><ul role="list">{pop.map((f) => <li key={f.slug}><a href={`/quand-acheter/${f.slug}/`}>{f.name}</a></li>)}<li><a href="/quand-acheter/" className="more-l">Tous les modèles</a></li></ul></nav>
        <nav aria-label="Marques"><h2>Marques</h2><ul role="list">{br.map((x) => <li key={x.slug}><a href={x.path}>{x.h1}</a></li>)}<li><a href="/marque/" className="more-l">Toutes les marques</a></li></ul></nav>
        <nav aria-label="Guides du menu"><h2>Guides</h2><ul role="list">{FEATURED.slice(0, 6).map((g) => <li key={g.slug}><a href={`/guides/${g.slug}/`}>{g.short}</a></li>)}<li><a href="/guides/" className="more-l">Tous les guides</a></li></ul></nav>
        {OUVERT && <p className="menu-l"><a data-langue="" suppressHydrationWarning href={`${AUTRE}/#langue`} hrefLang={LANGUE === "fr" ? "nl" : "fr"} lang={LANGUE === "fr" ? "nl" : "fr"}>Nederlands</a></p>}
      </div>
    </div>
    {/* Téléphone : « Fermer » à la place exacte du bouton Menu de la barre du bas. */}
    <button type="button" className="menu-x2" popoverTarget="menu" popoverTargetAction="hide" aria-label="Fermer le menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg></button></div>
    <script dangerouslySetInnerHTML={{ __html: MODAL }} /></>);
}
