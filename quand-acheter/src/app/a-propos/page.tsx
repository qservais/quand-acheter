import { page as share } from "@/lib/share";
import { SITE_NAME, SITE_URL } from "../../../config/site.mjs";
import { MERCHANTS } from "../../../config/merchants.mjs";
import { live } from "@/lib/data";
import { ldJson } from "@/lib/market";
import Doc from "@/components/Doc";
export const metadata = share({ title: "À propos de QuandAcheter", description: "Qui édite QuandAcheter, comment les prix sont relevés chaque jour et comment le verdict « acheter ou attendre » est calculé.", path: "/a-propos/", img: "accueil" });
// Les faits de cette page viennent du code (lib/data, config/merchants) et des pages Robot, Mentions légales et Contact : à garder alignés.
export default function Page() {
  const n = live().length, ids = new Set(live().map((p) => p.merchant)), magasins = MERCHANTS.filter((m) => ids.has(m.id)).map((m) => m.name).sort((a, b) => a.localeCompare(b, "fr"));
  const ld = { "@context": "https://schema.org", "@type": "AboutPage", "@id": `${SITE_URL}/a-propos/#page`, url: `${SITE_URL}/a-propos/`, name: "À propos de QuandAcheter", inLanguage: "fr-BE", about: { "@id": `${SITE_URL}/#org` }, isPartOf: { "@id": `${SITE_URL}/#site` } };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
  <Doc title="À propos" note={`${SITE_NAME} est un site indépendant édité à titre personnel en Belgique.`}>
    <section><h2>Ce que fait le site</h2><p>Chaque jour, {SITE_NAME} relève le prix de {n.toLocaleString("fr-BE")} produits chez des magasins en ligne qui vendent en Belgique, garde leur historique et dit s’il vaut mieux acheter maintenant ou attendre. Le site existe en français et en néerlandais.</p></section>
    <section><h2>Qui l’édite</h2><p>Un particulier, en Belgique, à titre personnel. Aucun magasin ni aucune marque ne possède le site ni ne relit ses verdicts. Les détails sont dans les <a href="/mentions-legales/">mentions légales</a>.</p></section>
    <section><h2>D’où viennent les prix</h2><p>Notre robot lit une fois par jour le prix public, TVA comprise, sur la fiche du produit chez le magasin. Magasins relevés : {magasins.join(", ")}.</p>
      <p>Une forte baisse n’est annoncée qu’une fois confirmée par le relevé suivant. Certains anciens prix viennent d’archives publiques du web : ils sont marqués « ancien prix ». Le fonctionnement du robot est décrit sur <a href="/robot/">sa page</a>.</p></section>
    <section><h2>Comment le verdict est calculé</h2><p>Le prix du jour est comparé aux prix connus des 18 derniers mois. Il faut au moins trois prix antérieurs, sur deux mois différents, pour juger.</p>
      <ul><li><b>Prix bas</b> : au niveau du plus bas connu, et au moins 5 % sous le prix habituel.</li><li><b>Prix haut</b> : au moins 10 % au-dessus du plus bas connu, et au-dessus du prix habituel.</li><li><b>Moins cher ailleurs</b> : un autre magasin vend le même produit au moins 5 % moins cher.</li></ul>
      <p>Pour chaque rayon, la page « meilleur moment pour acheter » explique pourquoi certains mois sont plus favorables. Toutes les règles sont détaillées sur la page <a href="/methodologie/">Notre méthode</a>.</p></section>
    <section><h2>Comment le site gagne de l’argent</h2><p>Certains liens vers les magasins sont affiliés : si vous achetez après avoir cliqué, le magasin nous verse une commission. Le prix reste le même pour vous. Dans les sélections de la page d’accueil, les produits de nos magasins partenaires passent en premier. Le verdict, lui, ne dépend que des prix. Les encarts marqués « Partenaire » sont des publicités.</p></section>
    <section><h2>Une erreur, une question ?</h2><p>Un prix faux, un produit à suivre ou une remarque : passez par la page <a href="/contact/">Contact</a>.</p></section>
  </Doc></>);
}
