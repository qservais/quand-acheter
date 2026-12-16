import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import ProductCard from "@/components/ProductCard";
import SoldesSilo from "@/components/SoldesSilo";
import Courbe30 from "@/components/Courbe30";
import { ChiffresSite } from "@/components/BlocSoldes";
import { eur, meta } from "@/lib/data";
import { nextSales } from "@/lib/events";
import { crumbs, itemList, ldJson } from "@/lib/market";
import { page as share } from "@/lib/share";
import { exemples, le, saison, VP_MIN, vraiesPromos, vraiesPromosOk } from "@/lib/soldes-silo";
import { sansMarque } from "@/lib/titres";
import { SITE_NAME } from "../../../../config/site.mjs";
// Fille du silo soldes : la règle du prix de référence et les produits qui la passent aujourd'hui (lib/soldes, promo).
// Indexée seulement avec au moins VP_MIN vraies promos ; sinon en ligne, hors index et hors plan du site.
const s = nextSales(), y = s.from.slice(0, 4), sa = saison(s);
export function generateMetadata() {
  const n = vraiesPromos().length, titre = `Soldes ${sa} ${y} : vraie ou fausse promo ?`;
  return { ...share({ title: titre, absolute: sansMarque(titre, SITE_NAME), description: `Le prix barré doit être le plus bas des 30 jours précédents. Nous le vérifions chaque jour : ${n} produit${n > 1 ? "s" : ""} en vraie promo aujourd’hui, la règle et nos critères.`, path: "/soldes/vraies-promos/", img: "soldes" }), robots: { index: vraiesPromosOk(), follow: true } };
}
export default function Page() {
  const run = meta().lastRun?.slice(0, 10) ?? "", l = vraiesPromos(), open = run >= s.from && run <= s.to, ex = exemples();
  const faq = [{ q: "Comment savoir si une promo des soldes est vraie ?", a: "Comparez le prix soldé avec le prix le plus bas pratiqué par le magasin pendant les 30 jours qui précèdent la réduction. C’est ce prix que la loi impose comme prix de référence, pas un prix conseillé ni un ancien prix plus élevé." },
    { q: "Quel prix barré un magasin peut-il afficher pendant les soldes ?", a: "Le prix le plus bas qu’il a lui-même pratiqué pendant les 30 jours précédents. Un prix conseillé par le fabricant ou un prix gonflé juste avant les soldes ne peut pas servir de référence." },
    { q: "Peut-on solder un produit qui vient d’arriver en magasin ?", a: "Non. Un article soldé doit avoir été proposé à la vente pendant au moins 30 jours avant les soldes. Une nouveauté arrivée en décembre ne peut pas être soldée en janvier." },
    { q: "Comment vérifiez-vous les promos ?", a: `Nous relevons le prix de chaque produit chaque jour. Un produit compte comme vraie promo s’il est en stock, relevé au moins 14 jours sur le mois écoulé, au moins 5 % sous son plus bas des 30 jours précédents, et s’il n’a pas été augmenté juste avant de baisser.` },
    { q: "Que faire face à une fausse promo ?", a: "Signalez-la au SPF Économie, sur son point de contact en ligne. Si vous avez déjà acheté, gardez la preuve du prix affiché : une capture d’écran datée suffit souvent." }];
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Soldes", "/soldes/"], ["Vraie ou fausse promo ?", "/soldes/vraies-promos/"]), itemList("Vraies promos du jour", l.slice(0, 30).map((x) => [x.p.name, `/produit/${x.p.slug}/`])), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[["Soldes", "/soldes/"], ["Vraie ou fausse promo ?", "/soldes/vraies-promos/"]]} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>Soldes : vraie ou fausse promo ?</span></h1>
    <p className="lead">Pendant les soldes comme le reste de l’année, une réduction annoncée se calcule sur le prix le plus bas des 30 jours précédents. Nous comparons chaque jour le prix de chaque produit à ce plus bas{l.length > 0 ? ` : aujourd’hui, ${l.length} produit${l.length > 1 ? "s passent" : " passe"} le test.` : "."}</p>
    <div className="g-sum"><h2>La règle</h2><ul>
      <li><b>Prix de référence</b>{" "}: le prix le plus bas pratiqué par le magasin pendant les 30 jours qui précèdent la réduction.</li>
      <li><b>Article soldé</b>{" "}: en vente depuis au moins 30 jours avant les soldes, et encore en stock au début des soldes.</li>
      <li><b>Prix conseillé</b>{" "}: il ne prouve aucune baisse, même barré. <a href="/guides/prix-conseille-barre/">Pourquoi</a>.</li>
      <li><b>{s.name} {y}</b>{" "}: du {le(s.from)} au {le(s.to)}. <a href="/soldes/dates/">Toutes les dates</a>.</li></ul></div>
    <h2>Comment nous vérifions</h2>
    <p>Nos relevés notent le prix de chaque produit chaque jour, chez chaque magasin suivi. Un produit est une vraie promo s’il remplit quatre conditions&nbsp;: il est en stock&nbsp;; nous l’avons relevé au moins 14 jours sur le mois écoulé, pour connaître son vrai plus bas&nbsp;; son prix du jour est au moins 5 % sous ce plus bas des 30 jours précédents&nbsp;; et son prix n’a pas été augmenté juste avant de baisser. Les autres baisses, plus petites ou mal mesurées, ne sont pas annoncées.</p>
    {(ex.vraie || ex.fausse) && <><h2>Le test sur un vrai produit</h2>{ex.vraie && <Courbe30 r={ex.vraie} titre="La ligne verte est le prix de référence légal :" />}{ex.fausse && <Courbe30 r={ex.fausse} titre="Hausse puis baisse : la « promo » ne passe pas le test :" />}</>}
    <h2>Le test sur tous nos produits aujourd’hui</h2><ChiffresSite />
    {l.length > 0 ? <section><h2>{open ? "Les vraies promos des soldes aujourd’hui" : "Les vraies promos aujourd’hui"}</h2><p className="stat">Prix du <time dateTime={run}>{le(run)}</time>, la plus forte remise d’abord.</p>
      <div className="products">{l.slice(0, 36).map((x) => <div key={x.p.id} className="deal"><ProductCard p={x.p} /><p><b>−{Math.round(x.off * 100)} %</b> sous le plus bas relevé depuis le {le(x.depuis)} ({eur(x.bas)})</p></div>)}</div></section>
      : <section><h2>Pas assez de vraies promos aujourd’hui</h2><p>Moins de {VP_MIN} produits passent le test aujourd’hui. Revenez pendant les soldes, ou suivez <a href="/baisses/">les baisses du jour</a>.</p></section>}
    <div className="chips"><a href="/guides/vraie-promo/">Reconnaître une vraie promo</a><a href="/guides/soldes-ou-black-friday/">Soldes ou Black Friday ?</a><a href="/guides/retour-article-solde/">Rendre un article soldé</a><a href="/baisses/">Les baisses du jour</a></div>
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <SoldesSilo ici="/soldes/vraies-promos/" />
    <section className="sources"><h2>Sources</h2><ul role="list"><li><a href="https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" rel="noopener">SPF Économie : ventes en soldes</a></li><li><a href="https://eur-lex.europa.eu/eli/dir/2019/2161/oj" rel="noopener">Directive (UE) 2019/2161</a></li></ul></section></>);
}
