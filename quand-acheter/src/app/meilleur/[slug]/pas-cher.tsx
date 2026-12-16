// « Meilleur airfryer pas cher » (/meilleur/friteuses-air-pas-cher/) : le classement du tiers le moins cher du rayon, d'après les prix relevés.
import Listing from "@/components/Listing";
import { meta, MONTHS, rond } from "@/lib/data";
import { kind, price } from "@/lib/collections";
import { duRayon, euros, reperesEntre } from "@/lib/tranches";
import { rayonsSoldes } from "@/lib/soldes";
import { date } from "@/lib/market";
import { page as share } from "@/lib/share";
import type { PasCher } from "@/lib/pas-cher";
const liste = (l: string[]) => l.join(", ").replace(/, ([^,]+)$/, " et $1");
export const metaPasCher = (x: PasCher) => {
  const n1 = x.top[0], bas = Math.min(...x.liste.map((k) => price(k.p)));
  return { ...share({ title: x.title, description: `Classement de ${x.liste.length} ${x.c.name.toLowerCase()} à moins de ${euros(x.max)} €, d’après leurs prix en Belgique. N° 1 du jour : ${n1.p.name} à ${rond(price(n1.p))} chez ${n1.chez}. Dès ${rond(bas)}.`, path: x.path, img: `meilleur-${x.slug}` }), robots: { index: x.ok, follow: true } };
};
export default function PasCherPage({ x }: { x: PasCher }) {
  const c = x.c, n = x.top.length, n1 = x.top[0], day = meta().lastRun?.slice(0, 10) ?? "", mois = liste(c.bestMonths.map((m) => MONTHS[m - 1])), rep = reperesEntre(x.cat, 0, x.max);
  const bas = x.liste.toSorted((a, b) => price(a.p) - price(b.p))[0];
  const reponse = `${day ? `Au ${date(day)}, ` : ""}nous classons ${x.liste.length} ${c.name.toLowerCase()} à moins de ${euros(x.max)} €, le tiers le moins cher des ${x.total} modèles en stock du rayon.`
    + ` Notre n° 1 : ${n1.p.name}, à ${rond(price(n1.p))} chez ${n1.chez} (${n1.raisons[0]}).`
    + (bas && bas !== n1 ? ` Le moins cher du classement : ${bas.p.name}, à ${rond(price(bas.p))}.` : "");
  const methode = "Nous ne testons pas les appareils ; le classement se fonde sur les prix relevés chaque jour chez les marchands belges : baisse sous le prix habituel, plus bas prix connu et écart avec les autres magasins. Un produit au prix haut n’y figure pas, ni un produit suivi depuis trop peu de temps pour être situé.";
  const faq = [{ q: x.q, a: reponse },
    { q: "Qu’est-ce qui est « pas cher » ici ?", a: `Le tiers le moins cher des prix en stock du rayon : aujourd’hui, moins de ${euros(x.max)} €. Ce seuil est recalculé à chaque relevé.` },
    ...(rep.length ? [{ q: `Que trouve-t-on à moins de ${euros(x.max)} € ?`, a: rep.join(" ") }] : []),
    { q: `Quand acheter ${c.one} ?`, a: `Les mois les plus favorables sont en général ${mois}. ${c.why}` },
    { q: "Comment ce classement est-il fait ?", a: methode }];
  const links = [{ title: "Par budget", list: [...duRayon(x.cat).map((t) => ({ href: t.path, label: t.short })), ...kind("budget").filter((b) => b.cat === x.cat).map((b) => ({ href: b.path, label: b.short }))] },
    { title: "Voir aussi", list: [{ href: `/meilleur-moment-pour-acheter/${x.cat}/`, label: `Quand acheter ${c.one} ?` }, ...(rayonsSoldes().some((r) => r.slug === x.cat) ? [{ href: `/soldes/${x.cat}/`, label: `Soldes : ${c.name.toLowerCase()}` }] : []), { href: "/meilleur/", label: "Tous les budgets" }] }];
  return <Listing pub={{ cat: x.cat }} h1={x.h1} crumb={[{ href: "/", label: "Accueil" }, { href: `/meilleur-moment-pour-acheter/${x.cat}/`, label: c.name }]} items={x.items} faq={faq} links={links} what={c.name.toLowerCase()}>
    <p className="lead">{reponse}</p>
    <section className="choix"><h2>Le classement</h2><div className="gl">{x.top.map((k, i) => <a key={k.p.id} href={`/produit/${k.p.slug}/`}>{k.p.image ? <img src={k.p.image} alt="" loading="lazy" width={84} height={84} /> : <i>{k.p.name[0]}</i>}<span><em>{`N° ${i + 1}`}</em><b>{k.p.name}</b><small>{rond(price(k.p))} chez {k.chez} : {k.raisons.join(", ")}.</small></span></a>)}</div></section>
    {rep.length > 0 && <section><h2>Ce que l’on trouve à moins de {euros(x.max)} €</h2>{rep.map((t) => <p key={t}>{t}</p>)}<p className="muted">Repères généraux ; les prix du classement sont ceux du jour.</p></section>}
    <p className="muted">{methode}</p>
    <h2>Les {n} modèles du classement</h2>
  </Listing>;
}
