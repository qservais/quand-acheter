import { generations, suivies } from "@/lib/apple";
import { rayonsSoldes } from "@/lib/soldes";
import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import LogoMarque from "@/components/LogoMarque";
import { categories, eur } from "@/lib/data";
import { collections, facts, kind, price } from "@/lib/collections";
import { members } from "@/lib/families";
import { indexees } from "@/lib/indexee";
import { duels } from "@/lib/versus";
import { best } from "@/lib/offers";
import { des } from "@/lib/prix-fiable";
import { set } from "@/lib/market";
import { coherent, page as share } from "@/lib/share";
const mine = () => collections().filter((c) => c.kind === "marque");
const get = (s: string) => mine().find((c) => c.slug === s);
export const dynamicParams = false;
export const generateStaticParams = () => mine().map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = get((await params).slug); if (!c) return {}; const f = facts(c.items);
  return coherent({ ...share({ title: c.title, description: `${f.here.length.toLocaleString("fr-BE")} produits ${c.h1} en stock en Belgique, de ${eur(f.min ?? 0)} à ${eur(f.max ?? 0)}${f.low.length ? `, dont ${f.low.length} au plus bas prix connu` : ""}.`, path: c.path, img: `marque-${c.slug}` }), robots: { index: c.ok, follow: true } });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const c = get((await params).slug); if (!c) notFound();
  const f = facts(c.items), cats = categories.filter((x) => c.items.some((p) => p.category === x.slug)), ids = new Set(c.items.map((p) => p.id));
  // Le titre de la page promet « soldes » : les pages soldes des rayons où la marque a le plus de produits.
  const nb = (slug: string) => c.items.filter((p) => p.category === slug).length, soldes = rayonsSoldes().filter((x) => nb(x.slug) > 0).toSorted((a, b) => nb(b.slug) - nb(a.slug)).slice(0, 6);
  const fam = indexees().filter((x) => { const m = members(x); return m.length > 0 && m.filter((p) => ids.has(p.id)).length >= 1 && m.every((p) => (p.brand ?? "").toLowerCase().includes(c.h1.toLowerCase()) || ids.has(p.id)); });
  // Gammes qui ont leur page « Quand acheter » et dont six fiches sur dix au moins portent la marque : prix d'entrée du jour (lib/prix-fiable, des : offres en stock à prix fiable) et fiches en stock, avant la grille.
  const dela = (p: { brand?: string | null; name: string }) => (p.brand ?? "").toLowerCase() === c.h1.toLowerCase() || (!p.brand && p.name.toLowerCase().startsWith(`${c.h1.toLowerCase()} `)); // les fiches bol n'ont souvent pas de marque : lue dans le nom
  const gammes = indexees().map((x) => { const m = members(x), mq = m.filter(dela), st0 = suivies(x.slug, mq).filter((p) => best(p).stock) /* mêmes générations suivies que le hub Apple et la page de la gamme : sinon « iPad Air dès 754 € » ici, 959 € là-bas */, med = st0.map((p) => best(p).price).sort((a, b) => a - b)[Math.floor(st0.length / 2)] ?? 0, st = st0.filter((p) => best(p).price >= med * 0.25); /* sous 25 % (40 % écartait de vrais écouteurs Sony à 65 €) du prix médian de la gamme : un accessoire rangé avec elle (un étui donné comme « iPad dès ») */ return { x, ok: m.length > 0 && mq.length >= m.length * 0.6 && (c.h1.toLowerCase() !== "apple" || generations(x.slug).length > 0) /* Apple : seulement les gammes aux générations suivies : leur « dès » est celui du hub et de leur page ; une gamme mère (iPad, MacBook) calcule le sien autrement */, n: st.length, des: des(st), photo: st.toSorted((a, b) => best(a).price - best(b).price).find((p) => p.image)?.image ?? null }; }).filter((g) => g.ok && g.n > 0 && g.des != null).sort((a, b) => b.n - a.n).slice(0, 6);
  const faq = [...(f.cheap ? [{ q: `Quel est le produit ${c.h1} le moins cher ?`, a: `${f.cheap.name}, à ${eur(price(f.cheap))}.` }] : []), ...(f.top ? [{ q: `Quelle est la plus forte baisse ${c.h1} ?`, a: `${f.top.name}, à ${eur(price(f.top))} : ${Math.round(f.off(f.top) * 100)} % sous son prix habituel.` }] : [])];
  // Autres marques : par ordre alphabétique ; au-delà d'une trentaine, les 30 marques aux plus nombreux produits d'abord, les autres repliées (liens gardés dans la page).
  const autres = kind("marque").filter((x) => x.slug !== c.slug), az = (a: { h1: string }, b: { h1: string }) => a.h1.localeCompare(b.h1, "fr", { sensitivity: "base" }), lien = (x: { path: string; h1: string }) => ({ href: x.path, label: x.h1 });
  const tete = (autres.length > 36 ? autres.toSorted((a, b) => b.items.length - a.items.length).slice(0, 30) : autres).toSorted(az), reste = autres.filter((x) => !tete.includes(x)).toSorted(az);
  return <Listing logo={<LogoMarque slug={c.slug} />} h1={`${c.h1} : prix et baisses en Belgique`} crumb={[{ href: "/", label: "Accueil" }, { href: "/marque/", label: "Marques" }]} items={c.items} faq={faq} what={`produits ${c.h1}`} children={gammes.length >= 2 ? <section className="mq-g" aria-labelledby="mq-g"><h2 id="mq-g">Par gamme</h2><ul role="list">{gammes.map((g) => <li key={g.x.slug}><a href={`/quand-acheter/${g.x.slug}/`}><span className="ap-i">{g.photo && <img src={g.photo} srcSet={set(g.photo)} sizes="72px" alt="" width={72} height={72} loading="lazy" decoding="async" />}</span><span><b>{g.x.name}</b><span>dès <strong>{eur(g.des!)}</strong></span><small>{g.n} versions en stock</small></span></a></li>)}</ul></section> : undefined} links={[{ title: "Quand acheter", list: fam.map((x) => ({ href: `/quand-acheter/${x.slug}/`, label: x.name })) }, { title: "Comparer", list: duels().filter((d) => d.a.brand.toLowerCase() === c.h1.toLowerCase()).slice(0, 12).map((d) => ({ href: `/comparer/${d.slug}/`, label: `${d.a.full} ou ${d.b.full}` })) }, { title: "Rayons", list: cats.map((x) => ({ href: `/meilleur-moment-pour-acheter/${x.slug}/`, label: x.name })) }, ...(soldes.length ? [{ title: "Soldes", list: soldes.map((x) => ({ href: `/soldes/${x.slug}/`, label: `Soldes ${(/^.[a-zà-ÿ]/.test(x.name) ? x.name[0].toLowerCase() + x.name.slice(1) : x.name)}` })) }] : []), { title: "Autres marques", list: tete.map(lien), suite: { titre: `Voir les ${reste.length} autres marques`, list: reste.map(lien) } }]} />;
}
