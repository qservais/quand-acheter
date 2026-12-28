import Ariane from "@/components/Ariane";
import ProductCard from "@/components/ProductCard";
import { deals } from "@/lib/deals";
import { eur, meta } from "@/lib/data";
import { joursJusqua, sales } from "@/lib/events";
import { crumbs, date, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { fine } from "@/lib/typo";
import { bilans, debut, edition, guide, magasinsBF, MIN, resume, saison } from "@/lib/black-friday";
const e = edition(), an = e.an, dernier = bilans().find((b) => b.ok);
const jour = (d: string) => new Date(d).toLocaleDateString("fr-BE", { weekday: "long", timeZone: "UTC" });
export const metadata = share({ title: `Black Friday ${an} en Belgique : date et vraies promos`, description: `Black Friday le ${jour(e.bf)} ${date(e.bf)}, Cyber Monday le ${date(e.cm)}. ${dernier ? `En ${dernier.an}, produits moins chers que leur plus bas des 3 mois précédents : ${dernier.moins} sur ${dernier.n}. ` : ""}Comment vérifier une promo.`, path: "/black-friday/", img: "black-friday" });
export default function Page() { const run = meta().lastRun?.slice(0, 10) ?? "", j = joursJusqua(e.bf), hiver = sales(an + 1)[0], liste = magasinsBF(), parAn = bilans().map((b) => ({ b, l: liste.flatMap((x) => x.bilans.filter((y) => y.an === b.an && y.ok).map((y) => ({ x, y }))) }));
  const etat = j > 1 ? `Dans ${j} jours.` : j === 1 ? "Demain." : j === 0 ? "Aujourd’hui." : "Les offres continuent jusqu’au Cyber Monday.";
  const essentiel: [string, string][] = [[`Black Friday ${an}`, `${jour(e.bf)} ${date(e.bf)}, le lendemain de Thanksgiving.`], [`Cyber Monday ${an}`, `${jour(e.cm)} ${date(e.cm)}.`],
    ["Prix barré", "une réduction se calcule sur le prix le plus bas pratiqué par le magasin pendant les 30 jours qui précèdent."], [`Soldes d’hiver ${an + 1}`, `du ${date(hiver.from)} au ${date(hiver.to)}.`]];
  const faq = [{ q: `Quand a lieu le Black Friday ${an} en Belgique ?`, a: `Le ${jour(e.bf)} ${date(e.bf)}. Le Cyber Monday suit le ${jour(e.cm)} ${date(e.cm)}. Beaucoup de magasins commencent leurs offres plus tôt dans la semaine.` },
    { q: "Les promos du Black Friday sont-elles de vraies promos ?", a: dernier ? `Pas toutes. Black Friday ${dernier.an} : ${resume(dernier)}` : "Nos relevés ne couvrent pas encore assez de produits pour le dire en chiffres. Comparez chaque prix avec son historique avant d’acheter." },
    { q: "Comment vérifier une promo du Black Friday ?", a: "Le prix « avant » affiché doit être le plus bas pratiqué par le magasin pendant les 30 jours précédents. Comparez aussi avec l’historique du produit et avec le prix des autres magasins : une vraie promo passe sous les prix déjà pratiqués." },
    { q: "Vaut-il mieux attendre les soldes ?", a: dernier?.apres ? `Entre le Cyber Monday ${dernier.an} et le ${date(dernier.apres.jusqua)}, produits repassés sous leur prix du Black Friday : ${dernier.apres.plus} sur ${dernier.apres.n}. Les soldes d’hiver ${an + 1} auront lieu du ${date(hiver.from)} au ${date(hiver.to)}.` : `Les soldes d’hiver ${an + 1} auront lieu du ${date(hiver.from)} au ${date(hiver.to)}. Elles concernent surtout la mode ; en high-tech, comparez avec le plus bas prix connu.` }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs([`Black Friday ${an}`]), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[[`Black Friday ${an}`, "/black-friday/"]]} />
    <h1>Black Friday {an} en Belgique</h1><p className="lead">Le {jour(e.bf)} {date(e.bf)}. {etat} Ce que nos relevés de prix ont montré aux Black Friday précédents, et comment repérer une vraie promo.</p>
    <div className="g-sum"><h2>L’essentiel</h2><ul>{essentiel.map(([b, t]) => <li key={b}><b>{b}</b>{" "}: {t}</li>)}</ul></div>
    {saison() && deals.length > 0 && <section><h2>Les vraies promos du moment</h2><p className="stat">Prix du <time dateTime={run}>{date(run)}</time>, au plus bas connu et sous le prix habituel relevé.</p><div className="products">{deals.slice(0, 12).map((x) => <div key={x.p.id} className="deal"><ProductCard type p={x.p} /><p><b>−{Math.round(x.d.off * 100)} %</b> par rapport à son prix habituel, {eur(x.d.median)}</p></div>)}</div><p className="all"><a className="btn" href="/baisses/">Les {deals.length} vraies promos</a></p></section>}
    <section><h2>Ce que nos relevés ont montré</h2>
      <p>Pour chaque produit, nous comparons le plus bas prix relevé en stock pendant la semaine du Black Friday (du lundi au Cyber Monday) au plus bas relevé dans les 3 mois précédents. C’est plus exigeant que la règle des 30 jours. Nos relevés quotidiens ont commencé le {date(debut())} ; avant, les prix viennent d’archives publiques du web, plus espacées.</p>
      {parAn.length ? parAn.map(({ b, l }) => <div key={b.an}><h3>Black Friday {b.an}</h3>
        <p>{b.ok ? fine(resume(b)) : `Trop peu de produits mesurés (${b.n}) pour en tirer un pourcentage.`}</p>
        {b.ok && b.apres && <p>{fine(`Après le Cyber Monday, jusqu’au ${date(b.apres.jusqua)}, produits repassés sous leur prix du Black Friday : ${b.apres.plus} sur ${b.apres.n}.`)}</p>}
        {l.length > 0 && <ul>{l.map(({ x, y }) => <li key={x.m.slug}><a href={x.path}><b>{x.m.name}</b></a>{" "}: {fine(resume(y))}</li>)}</ul>}
        {l.length > 0 && l.length < liste.length && <p className="stat">Les autres magasins comptent moins de {MIN} produits mesurés cette année-là.</p>}
      </div>) : <p>Nos relevés ne couvrent pas encore assez de produits pour les Black Friday précédents.</p>}
    </section>
    <section><h2>Comment repérer une vraie promo</h2><ul>
      <li>{fine("Le prix barré doit être le plus bas pratiqué par le magasin pendant les 30 jours qui précèdent la réduction. Un « prix conseillé » ne compte pas.")}</li>
      <li>{fine("Regardez la courbe du produit : une vraie promo passe sous les prix déjà pratiqués les mois précédents.")}</li>
      <li>{fine("Comparez le même modèle dans plusieurs magasins : le prix du jour varie souvent de l’un à l’autre.")}</li>
      </ul><div className="chips"><a href={guide("prix-conseille-barre")}>Prix conseillé et prix barré</a></div></section>
    <section><h2>Préparer le Black Friday</h2><ul>
      <li>Dès octobre, écrivez le modèle exact, votre budget et un second choix, et notez le prix de chaque produit. Le jour venu, achetez seulement ce qui passe sous ce prix.</li>
      <li>{fine("Créez une alerte de prix sur la fiche du produit : vous serez prévenu dès qu’il baisse.")}</li>
      <li>{fine("Gardez la preuve d’achat et surveillez le prix pendant le délai de rétractation : un achat en ligne peut en principe être rendu sous 14 jours.")}</li></ul>
      <div className="chips"><a href={guide("droit-de-retractation")}>Droit de rétractation</a></div></section>
    <section><h2>Black Friday par magasin</h2><div className="chips">{liste.map((x) => <a key={x.m.slug} href={x.path}>{x.m.name}</a>)}</div></section>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{fine(x.q)}</summary><p>{fine(x.a)}</p></details>)}</section>
    <h2>À voir aussi</h2><div className="chips"><a href="/cyber-monday/">Cyber Monday</a><a href="/baisses/">Les baisses du jour</a><a href="/calendrier/">Calendrier des achats</a><a href="/soldes/">Soldes</a></div></>); }
