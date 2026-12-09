import { kind, facts, price, type Collection } from "@/lib/collections";
import { rond } from "@/lib/data";
import { rayons } from "@/components/Menu";
import { page as share } from "@/lib/share";
import LogoMarque, { logoMot } from "@/components/LogoMarque";
export const metadata = share({ title: "Toutes les marques : prix high-tech en Belgique", description: "Apple, Samsung, Sony, LG, Garmin, Bose : prix du jour et baisses, marque par marque, rangées par rayon.", path: "/marque/", img: "marques" });
type M = { c: Collection; n: number; from: number };
// Les marques d'un groupe de rayons, les mieux fournies d'abord.
const dans = (l: Collection[], cats: Set<string>, max: number): M[] => l.map((c) => { const ici = facts(c.items).here.filter((p) => cats.has(p.category)); return { c, n: ici.length, from: Math.min(...ici.map(price)) }; }).filter((x) => x.n > 0).toSorted((a, b) => Number(!phare(a)) - Number(!phare(b)) || b.n - a.n).slice(0, max);
// Les marques que les gens cherchent d'abord ; les autres suivent, les mieux fournies en tête.
const PHARES = ["apple", "samsung", "sony", "lg", "dyson", "philips", "bose", "garmin", "nintendo", "microsoft", "hp", "lenovo", "asus", "canon", "bosch", "de-longhi", "miele", "ikea", "xiaomi", "jbl", "google", "dji", "nespresso", "krups", "seb", "tefal", "braun", "makita", "royal-canin"];
const rang = (slug: string) => { const i = PHARES.indexOf(slug); return i < 0 ? 99 : i; };
// Une marque connue passe devant seulement si le rayon en a assez.
const phare = (m: M) => rang(m.c.slug) < 99 && m.n >= 5;
const lettre = (t: string) => { const l = t.normalize("NFD").charAt(0).toUpperCase(); return /[A-Z]/.test(l) ? l : "#"; };
export default function Page() {
  const l = kind("marque"), az = l.toSorted((a, b) => a.h1.localeCompare(b.h1, "fr")), lettres = [...new Set(az.map((c) => lettre(c.h1)))];
  const top = l.map((c) => ({ c, n: facts(c.items).here.length })).filter((x) => rang(x.c.slug) < 99).toSorted((a, b) => rang(a.c.slug) - rang(b.c.slug)).slice(0, 16);
  return (<>
    <h1>Les marques</h1>
    <p className="lead">{l.length} marques suivies chaque jour. Choisissez un rayon pour voir les marques qui y comptent, ou cherchez par lettre.</p>
    <section className="pp-sec" aria-labelledby="suivies"><h2 id="suivies">Marques populaires</h2>
      <div className="chips">{top.map(({ c, n }) => <a key={c.slug} href={c.path}><LogoMarque slug={c.slug} nom={c.h1} /><small className="mq-n">{n}</small></a>)}</div></section>
    <section className="pp-sec" aria-labelledby="rayon"><h2 id="rayon">Par rayon</h2>
      <nav aria-label="Marques par rayon" className="uv mq">
        <div className="uv-r" role="radiogroup" aria-label="Rayons">{rayons().map((g, i) => <label key={g.name}><input type="radio" name="rayon-marques" defaultChecked={i === 0} />{g.name}</label>)}</div>
        <div className="uv-p">{rayons().map((g) => <section key={g.name} aria-label={g.name}><h3 className="uv-h">{g.name}</h3>{g.subs.map((s) => { const m = dans(l, new Set(s.list.map((x) => x.slug)), 8); return m.length > 0 && <div key={s.name} className="uv-s"><h4>{s.name}</h4><ul role="list">{m.map(({ c, n, from }) => <li key={c.slug}><a href={c.path}>{!logoMot(c.slug) && <LogoMarque slug={c.slug} />}<span><b>{logoMot(c.slug) ? <LogoMarque slug={c.slug} nom={c.h1} /> : c.h1}</b><small>{n} en stock, dès {rond(from)}</small></span></a></li>)}</ul></div>; })}</section>)}</div>
      </nav></section>
    <section className="pp-sec" aria-labelledby="az"><h2 id="az">De A à Z</h2>
      <nav className="mq-l" aria-label="Lettres">{lettres.map((x) => <a key={x} href={`#lettre-${x === "#" ? "0" : x}`}>{x}</a>)}</nav>
      <div className="mq-az">{lettres.map((x) => <div key={x} id={`lettre-${x === "#" ? "0" : x}`}><h3>{x}</h3><ul role="list">{az.filter((c) => lettre(c.h1) === x).map((c) => <li key={c.slug}><a href={c.path}><LogoMarque slug={c.slug} nom={c.h1} /></a></li>)}</ul></div>)}</div></section>
  </>);
}
