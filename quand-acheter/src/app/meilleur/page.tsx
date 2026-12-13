import Icon from "@/components/Icon";
import Ariane from "@/components/Ariane";
import { rayons } from "@/components/Menu";
import { tranches } from "@/lib/tranches";
import { pasChers } from "@/lib/pas-cher";
import { price, type Item } from "@/lib/collections";
import { navCategories, partenaire, rond } from "@/lib/data";
import { crumbs, ldJson, set } from "@/lib/market";
import { page as share } from "@/lib/share";
export const metadata = share({ title: "Quel modèle choisir pour votre budget ? Sélections par fourchette de prix", description: "Machine à café entre 100 et 300 €, téléviseur entre 500 et 800 €, smartphone entre 200 et 400 €… Pour chaque budget, les modèles en stock en Belgique et notre choix du jour, d’après les prix relevés.", path: "/meilleur/", img: "meilleurs" });
type Lien = { slug: string; path: string; cat: string; short: string; items: Item[] };
export default function Page() {
  // Par rayon : le pas cher d'abord (quand il est indexable), puis les fourchettes.
  const liens: Lien[] = [...pasChers().filter((x) => x.ok), ...tranches().filter((t) => t.ok)];
  const du = (slug: string) => liens.filter((t) => t.cat === slug);
  // Une carte par rayon : une photo, le premier prix et ses budgets.
  const carte = (slug: string) => {
    const l = du(slug); if (!l.length) return null;
    const c = navCategories.find((x) => x.slug === slug); if (!c) return null;
    const tous = l.flatMap((t) => t.items), im = (tous.find((p) => p.image && partenaire(p.merchant)) ?? tous.find((p) => p.image))?.image, dès = Math.min(...tous.map(price));
    return <li key={slug} className="bd"><a className="bd-t" href={`/meilleur-moment-pour-acheter/${slug}/`}>{im ? <img src={im} srcSet={set(im)} sizes="96px" alt="" width={96} height={96} loading="lazy" /> : <Icon id={slug} className="ic-xl" />}<span><b>{c.name}</b>{Number.isFinite(dès) && <small>Dès {rond(dès)}</small>}</span></a>
      <div className="chips">{l.map((t) => <a key={t.slug} href={t.path}>{t.short}</a>)}</div></li>;
  };
  const vus = new Set<string>();
  const groupes = rayons().map((g) => ({ name: g.name, subs: g.subs.map((s) => ({ name: s.name, list: s.list.map((x) => x.slug).filter((x) => du(x).length > 0 && !vus.has(x) && vus.add(x)) })).filter((s) => s.list.length > 0) })).filter((g) => g.subs.length > 0);
  const reste = [...new Set(liens.map((t) => t.cat))].filter((x) => !vus.has(x));
  if (reste.length) groupes.push({ name: "Autres rayons", subs: [{ name: "", list: reste }] });
  const n = new Set(liens.map((t) => t.cat)).size;
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Par budget"])]) }} />
    <Ariane l={[]} />
    <h1 className="h-ic"><Icon id="baisses" className="ic-xl" /><span>Quel modèle choisir pour votre budget ?</span></h1>
    <p className="lead">{n} rayons, {liens.length} budgets. Pour chacun, les modèles en stock aujourd’hui en Belgique et notre choix du jour, d’après les prix relevés chez les marchands.</p>
    <nav aria-label="Budgets par rayon" className="uv mq bd-uv">
      <div className="uv-r" role="radiogroup" aria-label="Rayons">{groupes.map((g, i) => <label key={g.name}><input type="radio" name="rayon-budget" defaultChecked={i === 0} />{g.name}</label>)}</div>
      <div className="uv-p">{groupes.map((g) => <section key={g.name} aria-label={g.name}><h2 className="uv-h">{g.name}</h2>{g.subs.map((s) => <div key={s.name} className="bd-s">{g.subs.length > 1 && s.name && <h3>{s.name}</h3>}<ul role="list" className="bd-l">{s.list.map(carte)}</ul></div>)}</section>)}</div>
    </nav>
  </>);
}
