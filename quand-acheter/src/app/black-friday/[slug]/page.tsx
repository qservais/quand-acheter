import { notFound } from "next/navigation";
import Listing from "@/components/Listing";
import LogoMarchand from "@/components/LogoMarchand";
import { date } from "@/lib/market";
import { coherent, page as share } from "@/lib/share";
import { edition, guide, magasinBF, magasinsBF, MIN, resume, saison } from "@/lib/black-friday";
export const dynamicParams = false;
export const generateStaticParams = () => magasinsBF().map((x) => ({ slug: x.m.slug }));
const e = edition(), an = e.an;
// Indexée seulement si une édition passée compte assez de produits mesurés chez ce magasin ; sinon en ligne, hors index et hors plan du site.
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const x = magasinBF((await params).slug); if (!x) return {};
  const m = x.m, b = x.bilans.find((y) => y.ok);
  return coherent({ ...share({ title: `Black Friday ${an} ${m.name} : vraies promos ou pas ?`, description: b ? `Black Friday ${an} chez ${m.name} le ${date(e.bf)}. En ${b.an}, produits ${m.name} moins chers que leur plus bas des 3 mois précédents : ${b.moins} sur ${b.n}. Ses prix suivis chaque jour.` : `Black Friday ${an} chez ${m.name} le ${date(e.bf)}. ${m.items.length.toLocaleString("fr-BE")} produits ${m.name} suivis chaque jour, avec leur plus bas prix connu.`, path: x.path, img: "black-friday" }), robots: { index: x.ok, follow: true } });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const x = magasinBF((await params).slug); if (!x) notFound();
  const m = x.m, b = x.bilans.find((y) => y.ok);
  const faq = [{ q: `Quand a lieu le Black Friday ${an} chez ${m.name} ?`, a: `Le Black Friday ${an} tombe le ${date(e.bf)} et le Cyber Monday le ${date(e.cm)}. Les offres peuvent commencer plus tôt dans la semaine.` },
    { q: `Les promos Black Friday de ${m.name} sont-elles de vraies promos ?`, a: b ? `Black Friday ${b.an} chez ${m.name} : ${resume(b)}` : `Nos relevés ne couvrent pas encore assez de produits ${m.name} aux Black Friday précédents pour le dire en chiffres. Comparez chaque prix avec son plus bas connu.` },
    { q: `Comment vérifier une promo ${m.name} ?`, a: `Le prix barré doit être le plus bas pratiqué par ${m.name} pendant les 30 jours précédents. Ouvrez la fiche du produit : sa courbe montre les prix relevés et son plus bas connu.` }];
  return <Listing logo={<LogoMarchand nom={m.name} />} h1={`Black Friday ${an} chez ${m.name}`} crumb={[{ href: "/", label: "Accueil" }, { href: "/black-friday/", label: `Black Friday ${an}` }]} items={m.items} faq={faq} what={`produits chez ${m.name}`} max={24}
    links={[{ title: "Black Friday dans les autres magasins", list: magasinsBF().filter((y) => y.ok && y.m.slug !== m.slug).map((y) => ({ href: y.path, label: y.m.name })) }, { title: "À voir aussi", list: [{ href: m.path, label: `Tous les prix ${m.name}` }, { href: "/cyber-monday/", label: "Cyber Monday" }, { href: guide("prix-conseille-barre"), label: "Prix conseillé et prix barré" }] }]}>
    <p className="lead">Le Black Friday {an} tombe le {date(e.bf)}, le Cyber Monday le {date(e.cm)}. Voici ce que nos relevés de prix ont montré chez {m.name} aux éditions précédentes.</p>
    <section><h2>{m.name} aux Black Friday précédents</h2>
      {x.bilans.length ? x.bilans.map((y) => <p key={y.an}><b>Black Friday {y.an}</b>{" "}: {y.ok ? resume(y) : `trop peu de produits ${m.name} mesurés (${y.n}) pour en tirer un pourcentage.`}{y.ok && y.apres ? ` Après le Cyber Monday, jusqu’au ${date(y.apres.jusqua)}, produits repassés sous leur prix du Black Friday : ${y.apres.plus} sur ${y.apres.n}.` : ""}</p>)
        : <p>Nos relevés ne couvrent pas assez de produits {m.name} aux Black Friday précédents : il faut au moins {MIN} produits avec un prix avant et pendant la semaine du Black Friday.</p>}
      <p className="stat">Plus bas prix relevé en stock du lundi au Cyber Monday, comparé au plus bas des 3 mois précédents. <a href="/black-friday/">Notre méthode</a>.</p></section>
    <h2>{saison() && m.baisses.length ? `Les prix ${m.name} aujourd’hui, vraies promos en tête` : `Les prix ${m.name} aujourd’hui`}</h2>
  </Listing>;
}
