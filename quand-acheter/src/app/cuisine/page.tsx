import Ariane from "@/components/Ariane";
import { indexee } from "@/lib/indexee";
import Icon from "@/components/Icon";
import { eur, meta, MONTHS } from "@/lib/data";
import { off, price, type Item } from "@/lib/collections";
import { cuisine, duelsCuisine, gammes, guidesCuisine, marquesCuisine, promos, RACINE, vitrine } from "@/lib/cuisine";
import { crumbs, itemList, ldJson, set } from "@/lib/market";
import { page as share } from "@/lib/share";
import "@/components/tuiles.css";
import "./cuisine.css";
export const metadata = share({ title: "Équiper sa cuisine : quand acheter, et à quel prix", description: "Machine à café, robot pâtissier, friteuse à air, four : les vraies promos du jour en cuisine et le meilleur mois pour acheter chaque appareil en Belgique.", path: RACINE, img: "cuisine" });
const rayon = (s: string) => `/meilleur-moment-pour-acheter/${s}/`;
function Cases({ l }: { l: Item[] }) {
  return (<ul className="gt-g">{l.map((p) => <li key={p.id}><a href={`/produit/${p.slug}/`}>
    <img src={p.image!} srcSet={set(p.image!)} sizes="(max-width:760px) 38vw, 12vw" alt={p.name} width={500} height={500} loading="lazy" decoding="async" />
    <span className="gt-p">{eur(price(p))}</span>{off(p) >= 0.05 && <span className="gt-o">−{Math.round(off(p) * 100)} %</span>}</a></li>)}</ul>);
}
export default function Page() {
  const { usages } = cuisine(), bas = promos(), vus = new Set(bas.map((x) => x.p.id)), gs = gammes().filter((x) => indexee(x.f)), ds = duelsCuisine(), gu = guidesCuisine(), mq = marquesCuisine();
  const tiennent = usages.filter((u) => u.items.filter((p) => p.image && !vus.has(p.id)).length >= 8), larges = (4 - (tiennent.length % 4)) % 4;
  // Les rangées font quatre cases : les premières tuiles en prennent deux si besoin, avec huit photos.
  const cases = tiennent.map((u, i) => ({ u, l: vitrine(u.items, vus, i < larges ? 8 : 4) }));
  const deco = vitrine([...bas.map((x) => x.p), ...cases.map((x) => x.l[0])], new Set(), 3);
  const ici = new Date().getUTCMonth() + 1, mois = (l: number[]) => l.map((m) => MONTHS[m - 1]).join(", ");
  const quand = usages.flatMap((u) => u.cats).map((c) => ({ c, now: c.bestMonths.includes(ici), proche: [...c.bestMonths].sort((x, y) => ((x - ici + 12) % 12) - ((y - ici + 12) % 12))[0] })).sort((a, b) => Number(b.now) - Number(a.now) || ((a.proche - ici + 12) % 12) - ((b.proche - ici + 12) % 12));
  const bons = quand.filter((x) => x.now), run = meta().lastRun?.slice(0, 10);
  const faq = [
    { q: "Quel est le meilleur moment pour acheter de l’électroménager de cuisine ?", a: "Cela dépend de l’appareil : le tableau ci-dessus donne les meilleurs mois de chaque rayon. Le Black Friday et la fin d’année reviennent le plus souvent pour les machines à café et les robots." },
    { q: "Comment savoir si une promo de cuisine est vraie ?", a: "Comparez le prix du jour au prix habituel du produit, pas au prix barré du magasin. Sur cette page, une promo n’apparaît que si le produit est au moins 5 % sous son prix habituel, d’après nos relevés." },
    { q: "Faut-il attendre si mon appareil est en panne ?", a: "Non, si vous en avez besoin chaque jour. Prenez alors un modèle proche de son plus bas prix connu : chaque fiche l’indique." }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Cuisine"]), itemList("Rayons de cuisine", usages.flatMap((u) => u.cats).map((c) => [c.name, rayon(c.slug)])), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <header className="fc-tete u-tete u-cuisine-tete cu-tete rz full">
      <div><Ariane l={[]} /><h1 className="h-ic"><Icon id="robots-patissiers" className="ic-xl" /><span>Équiper sa cuisine au bon moment</span></h1>
        <p className="lead">Les appareils rangés par ce que vous voulez en faire, avec leur prix du jour et le meilleur mois pour les acheter.</p>
        <nav className="gc-chips cu-chips" aria-label="Usages">{cases.map(({ u }) => <a key={u.id} href={`#${u.id}`}>{u.nom}</a>)}<a href="#quand">Quand acheter</a></nav></div>
      {deco.length === 3 && <div className="gc-deco" aria-hidden="true">{deco.map((p) => <span key={p.id}><img src={p.image!} srcSet={set(p.image!)} sizes="(max-width:760px) 30vw, 14vw" alt="" width={500} height={500} fetchPriority="high" /></span>)}</div>}
    </header>
    {bas.length >= 4 && <section aria-labelledby="promos"><h2 id="promos">Les vraies promos en cuisine</h2>
      <ul className="gc-row cu-row">{bas.map(({ p, avant, prix, off: o }) => <li key={p.id}><a href={`/produit/${p.slug}/`}>
        <span className="gc-shot"><img src={p.image!} srcSet={set(p.image!)} sizes="(max-width:760px) 60vw, 18vw" alt="" width={500} height={500} loading="lazy" decoding="async" /><span className="gt-o">−{Math.round(o * 100)} %</span></span>
        <span className="gc-nm">{p.name}</span><span className="cu-p"><b>{eur(prix)}</b> <s><span className="sr">Prix habituel : </span>{eur(avant)}</s></span></a></li>)}</ul>
      <p className="stat">Prix barré : le prix habituel du produit d’après nos relevés, pas celui du magasin.</p></section>}
    <section aria-labelledby="usages"><h2 id="usages">Que voulez-vous faire ?</h2>
      <div className="gt-grid">{cases.map(({ u, l }, i) => <article key={u.id} id={u.id} className={["gt", `t${u.ton}`, ...(i < larges ? ["w"] : [])].join(" ")}>
        <h3>{u.nom}</h3><p className="gt-s">{u.mot}</p><Cases l={l} />
        <nav className="gt-k" aria-label={u.nom}>{u.cats.map((c) => <a key={c.slug} href={rayon(c.slug)}>{c.name}</a>)}</nav></article>)}</div></section>
    {gs.length >= 4 && <section aria-labelledby="gammes"><h2 id="gammes">Les gammes les plus comparées</h2>
      <ul className="gc-row cu-g">{gs.map(({ f, m, image }) => <li key={f.slug}><a href={`/quand-acheter/${f.slug}/`}>
        <span className="gc-shot"><img src={image} srcSet={set(image)} sizes="(max-width:760px) 60vw, 18vw" alt="" width={500} height={500} loading="lazy" decoding="async" /></span>
        <span className="gc-nm">{f.name[0].toUpperCase() + f.name.slice(1)}</span><b>dès {eur(m.min)}</b></a></li>)}</ul></section>}
    {ds.length + gu.length > 0 && <section aria-labelledby="choisir"><h2 id="choisir">Vous hésitez ?</h2>
      <div className="chips">{gu.map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}>{g.short}</a>)}{ds.map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}</div></section>}
    <section aria-labelledby="quand"><h2 id="quand">Quand acheter chaque appareil ?</h2>
      {bons.length > 0 && <p className="lead">En {MONTHS[ici - 1]}, c’est un bon mois pour : {bons.slice(0, 5).map((x) => x.c.name.toLowerCase()).join(", ")}.</p>}
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Quand acheter chaque appareil"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Rayon</th><th scope="col">Meilleurs mois</th><th scope="col">Notre conseil</th></tr></thead><tbody>
        {quand.map(({ c, now, proche }) => <tr key={c.slug}><th scope="row"><a href={rayon(c.slug)}>{c.name}</a></th><td data-l="Meilleurs mois">{mois(c.bestMonths)}</td><td data-l="Notre conseil" className={now ? "sd-ok" : undefined}>{now ? "Bon moment maintenant" : `Attendre ${MONTHS[proche - 1]}`}</td></tr>)}</tbody></table></div></section>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    {mq.length > 0 && <section aria-labelledby="marques"><h2 id="marques">Par marque</h2><div className="chips">{mq.map((m) => <a key={m.slug} href={m.path}>{m.h1}</a>)}</div></section>}
  </>);
}
