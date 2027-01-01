import { soldesMagasin } from "@/lib/soldes-silo";
import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import LogoMarchand from "@/components/LogoMarchand";
import { categories, eur } from "@/lib/data";
import { offers } from "@/lib/offers";
import { off } from "@/lib/collections";
import { magasin, magasins } from "@/lib/magasins";
import { magasinBF } from "@/lib/black-friday";
import { coherent, page as share } from "@/lib/share";
export const dynamicParams = false;
export const generateStaticParams = () => magasins().map((m) => ({ slug: m.slug }));
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const m = magasin((await params).slug); if (!m) return {};
  return coherent({ ...share({ title: `${m.name} : vrais prix et promos du jour en Belgique`, description: m.moins.length ? `${m.items.length.toLocaleString("fr-BE")} produits ${m.name} en stock, prix relevés chaque jour. ${m.name} est le moins cher sur ${m.moins.length} d’entre eux${m.baisses.length ? `, ${m.baisses.length} en vraie promo` : ""}.` : `${m.items.length.toLocaleString("fr-BE")} produits ${m.name} en stock, prix relevés chaque jour en Belgique, avec leur plus bas prix connu.`, path: m.path, img: `magasin-${m.slug}` }), robots: { index: m.ok, follow: true } });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const m = magasin((await params).slug); if (!m) notFound();
  const bf = magasinBF(m.slug), sm = soldesMagasin(m.slug);
  const compares = m.items.filter((p) => offers(p).filter((o) => o.stock).length > 1).length, pct = compares ? Math.round((m.moins.length / compares) * 100) : 0;
  const top = m.baisses[0], cheap = m.items.toSorted((a, b) => m.prix(a).price - m.prix(b).price)[0];
  const parRayon = new Map<string, number>(); for (const p of m.items) parRayon.set(p.category, (parRayon.get(p.category) ?? 0) + 1);
  const cats = categories.filter((c) => parRayon.has(c.slug)).toSorted((a, b) => parRayon.get(b.slug)! - parRayon.get(a.slug)!).slice(0, 24);
  const faq = [
    ...(compares ? [{ q: `${m.name} est-il moins cher qu’ailleurs ?`, a: `Sur les ${compares} produits que nous comparons avec au moins un autre magasin, ${m.name} est le moins cher pour ${m.moins.length}, soit ${pct} %. Le prix de chaque magasin est relevé chaque jour.` }] : []),
    ...(top ? [{ q: `Quelle est la meilleure promo chez ${m.name} aujourd’hui ?`, a: `${top.name}, à ${eur(m.prix(top).price)} : ${Math.round(off(top) * 100)} % sous son prix habituel.` }] : []),
    { q: `Les promos ${m.name} sont-elles de vraies promos ?`, a: `Nous comparons chaque prix au prix habituel relevé les mois précédents, pas au prix barré du magasin. Aujourd’hui, ${m.baisses.length.toLocaleString("fr-BE")} produits sont au moins 5 % sous ce prix chez ${m.name}.` },
    ...(cheap ? [{ q: `Quel est le produit le moins cher chez ${m.name} ?`, a: `${cheap.name}, à ${eur(m.prix(cheap).price)}.` }] : []),
  ];
  return <Listing logo={<LogoMarchand nom={m.name} />} h1={`${m.name} : vrais prix et promos`} crumb={[{ href: "/", label: "Accueil" }, { href: "/magasin/", label: "Magasins" }]} items={m.items} faq={faq} what={`produits chez ${m.name}`}
    links={[{ title: "Rayons", list: cats.map((c) => ({ href: `/meilleur-moment-pour-acheter/${c.slug}/`, label: c.name })) }, ...(sm?.ok ? [{ title: "Soldes", list: [{ href: sm.path, label: `Soldes chez ${m.name}` }] }] : []), ...(bf?.ok ? [{ title: "Black Friday", list: [{ href: bf.path, label: `Black Friday chez ${m.name}` }] }] : []), { title: "Autres magasins", list: magasins().filter((x) => x.ok && x.slug !== m.slug).map((x) => ({ href: x.path, label: x.name })) }]}>
    {compares > 0
      ? <p className="lead">{m.name} est le moins cher sur {m.moins.length} des {compares} produits que nous comparons avec d’autres magasins. En tête : les vraies promos chez {m.name}, puis les produits où il est le moins cher. Le prix affiché sur chaque produit est le meilleur du jour, tous magasins confondus.</p>
      : <p className="lead">{m.items.length.toLocaleString("fr-BE")} produits {m.name} suivis chaque jour, les vraies promos en tête. Chaque prix est comparé à son plus bas connu.</p>}
  </Listing>;
}
