import { LANGUE } from "@/lib/langue";
import { rayonsSoldes } from "@/lib/soldes";
import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import { category, eur, MONTHS } from "@/lib/data";
import { collections, facts, kind, price } from "@/lib/collections";
import { GUIDES } from "@/lib/guides";
import { indexees } from "@/lib/indexee";
// Liens « Quand acheter » : familles indexées seulement (lib/indexee, seuils de tous les silos).
const families = indexees();
import { coherent, page as share } from "@/lib/share";
import { duRayon } from "@/lib/tranches";
import { pasCherDu } from "@/lib/pas-cher";
import { coffrets } from "@/lib/coffrets";
const mine = () => collections().filter((c) => c.kind !== "marque");
const get = (s: string) => mine().find((c) => c.slug === s);
export const dynamicParams = false;
export const generateStaticParams = () => mine().map((c) => ({ slug: c.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const c = get((await params).slug); if (!c) return {}; const f = facts(c.items);
  return coherent({ ...share({ title: c.title, description: c.kind === "envie" ? `${f.here.length} idées en stock en Belgique (${c.cats!.map((x) => category(x)!.name.toLowerCase()).join(", ")}), dès ${eur(f.min ?? 0)}${f.low.length ? `, dont ${f.low.length} au plus bas prix connu` : ""}. Prix comparés entre marchands.` : `${f.here.length.toLocaleString("fr-BE")} produits en stock à moins de ${c.max} € en Belgique, dès ${eur(f.min ?? 0)}${f.low.length ? `, dont ${f.low.length} au plus bas prix connu` : ""}. Prix comparés entre marchands.`, path: c.path, img: `selection-${c.slug}` }), robots: { index: c.ok && (LANGUE as string) !== "nl", follow: true } });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const c = get((await params).slug); if (!c) notFound();
  const f = facts(c.items), cat = c.cat ? category(c.cat)! : null, n = cat ? cat.name.toLowerCase() : "idées";
  const faq = [...(f.cheap ? [{ q: cat ? `Quel est le moins cher ?` : `Quel est le cadeau le moins cher de la sélection ?`, a: `${f.cheap.name}, à ${eur(price(f.cheap))}.` }] : []),
    ...(f.top ? [{ q: "Quelle est la plus forte baisse ?", a: `${f.top.name}, à ${eur(price(f.top))} : ${Math.round(f.off(f.top) * 100)} % sous son prix habituel.` }] : []),
    ...(cat ? [{ q: `Quand acheter ${cat.one} ?`, a: `Les mois les plus favorables sont en général ${cat.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}. ${cat.why}` }] : [])];
  const links = cat ? [{ title: "Autres budgets", list: [...kind("budget").filter((x) => x.cat === c.cat && x.slug !== c.slug).map((x) => ({ href: x.path, label: x.short })), ...duRayon(c.cat!).map((x) => ({ href: x.path, label: x.short }))] }, { title: "Même budget", list: kind("budget").filter((x) => x.max === c.max && x.cat !== c.cat).map((x) => ({ href: x.path, label: x.h1 })) }, { title: "Voir aussi", list: [...(rayonsSoldes().some((x) => x.slug === c.cat) ? [{ href: `/soldes/${c.cat}/`, label: `Soldes ${(/^.[a-zà-ÿ]/.test(cat.name) ? cat.name[0].toLowerCase() + cat.name.slice(1) : cat.name)}` }] : []), { href: `/meilleur-moment-pour-acheter/${c.cat}/`, label: `Quand acheter ${cat.one} ?` }, ...[pasCherDu(c.cat!)].filter((x) => !!x).map((x) => ({ href: x.path, label: x.short })), ...families.filter((x) => x.cat === c.cat).slice(0, 8).map((x) => ({ href: `/quand-acheter/${x.slug}/`, label: x.name })), ...GUIDES.filter((g) => g.cat === c.cat).slice(0, 4).map((g) => ({ href: `/guides/${g.slug}/`, label: g.short }))] }]
    : c.kind === "envie" ? [{ title: "Autres envies", list: kind("envie").filter((x) => x.slug !== c.slug).map((x) => ({ href: x.path, label: x.short })) }, { title: "Par budget", list: kind("cadeau").map((x) => ({ href: x.path, label: x.short })) }, { title: "Les rayons", list: c.cats!.map((x) => ({ href: `/meilleur-moment-pour-acheter/${x}/`, label: `Quand acheter ${category(x)!.one} ?` })) }]
    : [{ title: "Autres budgets", list: kind("cadeau").filter((x) => x.slug !== c.slug).map((x) => ({ href: x.path, label: x.short })) }, { title: "Par envie", list: kind("envie").map((x) => ({ href: x.path, label: x.short })) }, { title: "Voir aussi", list: [...(coffrets().ok ? [{ href: coffrets().path, label: "Coffrets cadeaux" }] : []), { href: "/baisses/", label: "Les vraies promos du jour" }, { href: "/moins-cher/", label: "Moins cher ailleurs" }] }];
  return <Listing pub={{ cat: c.cat ?? undefined }} h1={c.h1} crumb={cat ? [{ href: "/", label: "Accueil" }, { href: `/meilleur-moment-pour-acheter/${c.cat}/`, label: cat.name }] : [{ href: "/", label: "Accueil" }, { href: "/idees-cadeaux/", label: "Idées cadeaux" }]} items={c.items} faq={faq} links={links} what={n} />;
}
