import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import { meta, MONTHS, rond } from "@/lib/data";
import { kind, off, price, type Item } from "@/lib/collections";
import { choix, duRayon, euros, reperes, tranche, tranches } from "@/lib/tranches";
import { GUIDES } from "@/lib/guides";
import { date } from "@/lib/market";
import { page as share } from "@/lib/share";
import { pasCher, pasChers, pasCherDu } from "@/lib/pas-cher";
import PasCherPage, { metaPasCher } from "./pas-cher";
import { pageTcg, pagesTcg } from "@/lib/tcg-pages";
import TcgPage, { metaTcg } from "./tcg";
export const dynamicParams = false;
// Trois familles d'adresses : les fourchettes (…-entre-100-et-300-euros), le pas cher (…-pas-cher) et les cartes à collectionner (display-pokemon, pokemon-regne-delta…).
export const generateStaticParams = () => [...tranches(), ...pasChers(), ...pagesTcg()].map((t) => ({ slug: t.slug }));
const liste = (l: string[]) => l.join(", ").replace(/, ([^,]+)$/, " et $1");
const pct = (p: Item) => Math.round(off(p) * 100);
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug, x = pasCher(slug); if (x) return metaPasCher(x);
  const g = pageTcg(slug); if (g) return metaTcg(g);
  const t = tranche(slug); if (!t) return {}; const k = choix(t);
  return { ...share({ title: t.title, description: `${k.n} ${t.c.name.toLowerCase()} en stock entre ${euros(t.a)} et ${euros(t.b)} € en Belgique${k.affaire ? `. Notre choix du jour : ${k.affaire.name} à ${rond(price(k.affaire))}` : ""}. Prix comparés entre marchands, avec le plus bas connu.`, path: t.path, img: `meilleur-${t.slug}` }), robots: { index: t.ok, follow: true } };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const slug = (await params).slug, x = pasCher(slug); if (x) return <PasCherPage x={x} />;
  const g = pageTcg(slug); if (g) return <TcgPage x={g} />;
  const t = tranche(slug); if (!t) notFound();
  const k = choix(t), c = t.c, day = meta().lastRun?.slice(0, 10) ?? "", mois = liste(c.bestMonths.map((x) => MONTHS[x - 1])), rep = reperes(t);
  const pourquoi = (p: Item) => pct(p) >= 5 ? `${pct(p)} % sous son prix habituel, au plus bas connu` : p.v.reason;
  const reponse = `${day ? `Au ${date(day)}, ` : ""}${k.n} ${c.name.toLowerCase()} entre ${euros(t.a)} et ${euros(t.b)} € sont en stock chez les marchands belges que nous suivons.`
    + (k.affaire ? ` Notre choix du moment : ${k.affaire.name}, à ${rond(price(k.affaire))} chez ${k.chez(k.affaire)} (${pourquoi(k.affaire).replace(/\.$/, "")}).` : "")
    + (k.bas ? ` Le moins cher : ${k.bas.name}, à ${rond(price(k.bas))}.` : "")
    + (k.marques.length > 1 ? ` Marques les plus présentes : ${liste(k.marques)}.` : "");
  const cartes = [k.affaire && { r: "Meilleure affaire du jour", p: k.affaire, x: pourquoi(k.affaire) }, k.haut && { r: "Le plus complet du budget", p: k.haut, x: "Le modèle le plus cher de la fourchette, à un prix qui n’est pas au plus haut." }, k.bas && { r: "Le moins cher", p: k.bas, x: "Le prix le plus bas de la fourchette aujourd’hui." }].filter((x) => !!x);
  const faq = [{ q: t.q, a: reponse },
    ...(rep.length ? [{ q: `Que permet un budget de ${euros(t.a)} à ${euros(t.b)} € ?`, a: rep.join(" ") }] : []),
    { q: `Quand acheter ${c.one} ?`, a: `Les mois les plus favorables sont en général ${mois}. ${c.why}` },
    { q: "Comment cette sélection est-elle faite ?", a: "À partir des prix relevés chaque jour chez les marchands belges : prix du jour, plus bas prix connu et écart entre magasins. Nous ne testons pas les appareils ; la sélection indique où un modèle se situe par rapport à son propre historique de prix." }];
  const autres = duRayon(t.cat).filter((x) => x.slug !== t.slug), pc = pasCherDu(t.cat);
  const links = [{ title: "Autres budgets", list: [...autres.map((x) => ({ href: x.path, label: x.short })), ...kind("budget").filter((x) => x.cat === t.cat).map((x) => ({ href: x.path, label: x.short }))] },
    { title: "Voir aussi", list: [{ href: `/meilleur-moment-pour-acheter/${t.cat}/`, label: `Quand acheter ${c.one} ?` }, ...(pc ? [{ href: pc.path, label: pc.short }] : []), ...GUIDES.filter((g) => g.cat === t.cat).slice(0, 4).map((g) => ({ href: `/guides/${g.slug}/`, label: g.short })), { href: "/meilleur/", label: "Tous les budgets" }] }];
  return <Listing pub={{ cat: t.cat }} h1={t.h1} crumb={[{ href: "/", label: "Accueil" }, { href: `/meilleur-moment-pour-acheter/${t.cat}/`, label: c.name }]} items={t.items} faq={faq} links={links} what={c.name.toLowerCase()}>
    <p className="lead">{reponse}</p>
    {cartes.length > 0 && <section className="choix"><h2>Notre sélection</h2><div className="gl">{cartes.map((x) => <a key={x.r} href={`/produit/${x.p.slug}/`}>{x.p.image ? <img src={x.p.image} alt="" loading="lazy" width={84} height={84} /> : <i>{x.p.name[0]}</i>}<span><em>{x.r}</em><b>{x.p.name}</b><small>{rond(price(x.p))} chez {k.chez(x.p)}. {x.x}</small></span></a>)}</div></section>}
    {rep.length > 0 && <section><h2>Ce que ce budget permet</h2>{rep.map((x) => <p key={x}>{x}</p>)}<p className="muted">Repères généraux ; les prix ci-dessous sont ceux du jour.</p></section>}
    <h2>{k.n} modèles entre {euros(t.a)} et {euros(t.b)} €</h2>
  </Listing>;
}
