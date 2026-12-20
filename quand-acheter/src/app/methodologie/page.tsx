import { page as share } from "@/lib/share";
import { SITE_NAME, SITE_URL } from "../../../config/site.mjs";
import { MERCHANTS } from "../../../config/merchants.mjs";
import { live } from "@/lib/data";
import { ldJson } from "@/lib/market";
import Doc from "@/components/Doc";
export const metadata = share({ title: "Comment nous relevons les prix et calculons le verdict", description: "D’où viennent les prix, à quel rythme ils sont relevés, comment le prix habituel, les vraies baisses et le verdict « acheter ou attendre » sont calculés.", path: "/methodologie/", img: "accueil" });
// Chaque règle décrite ici vient du code : src/lib/score.ts (verdict), src/lib/data.ts (deal, early, compare) et src/lib/deals.ts (baisses).
// Changer un seuil dans le code = changer cette page.
export default function Page() {
  const ids = new Set(live().map((p) => p.merchant)), magasins = MERCHANTS.filter((m) => ids.has(m.id)).map((m) => m.name).sort((a, b) => a.localeCompare(b, "fr"));
  const ld = { "@context": "https://schema.org", "@type": "WebPage", "@id": `${SITE_URL}/methodologie/#page`, url: `${SITE_URL}/methodologie/`, name: "Méthode de QuandAcheter", inLanguage: "fr-BE", about: { "@id": `${SITE_URL}/#org` }, isPartOf: { "@id": `${SITE_URL}/#site` } };
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
  <Doc title="Notre méthode" note={`Comment ${SITE_NAME} relève les prix et décide s’il vaut mieux acheter ou attendre.`}>
    <section><h2>D’où viennent les prix</h2><p>Chaque prix est le prix public, TVA comprise, affiché par le magasin. Il est lu de deux façons : sur la fiche du produit chez le magasin, à partir des données structurées de la page, ou dans le flux de produits que certains magasins partenaires mettent à disposition par leur réseau d’affiliation. Magasins relevés : {magasins.join(", ")}.</p>
      <p>Certains anciens prix viennent d’archives publiques du web. Ils sont marqués «&nbsp;ancien prix&nbsp;» sur les fiches et ne servent qu’à compléter l’historique.</p></section>
    <section><h2>À quel rythme</h2><p>Un relevé par jour. Les guides indiquent la date du dernier relevé. Notre robot respecte le fichier robots.txt des magasins ; son fonctionnement est décrit sur <a href="/robot/">sa page</a>.</p></section>
    <section><h2>Le prix habituel</h2><p>C’est le prix médian des relevés des 18 derniers mois, sans compter celui du jour : la moitié des prix connus sont au-dessus, l’autre moitié en dessous. Il faut au moins trois prix antérieurs, sur deux mois différents, pour le calculer.</p></section>
    <section><h2>Ce qu’on appelle une vraie baisse</h2><p>Un produit apparaît dans les baisses quand son prix du jour est au niveau du plus bas connu ou en dessous, et au moins 5 % sous son prix habituel. Une simple réduction affichée par le magasin ne suffit pas. Une forte baisse n’est annoncée qu’une fois confirmée par le relevé suivant.</p></section>
    <section><h2>Le verdict «&nbsp;acheter ou attendre&nbsp;»</h2><p>Après 14 jours de relevés, le prix du jour est comparé au plus bas relevé et au plus haut des 90 derniers jours :</p>
      <ul><li><b>Bon moment</b> : le prix est au plus bas relevé, à 1 % près.</li><li><b>Prix normal</b> : le prix n’a presque pas bougé (moins de 2 % d’écart), ou il reste proche du plus bas.</li><li><b>Attendre</b> : le prix est nettement au-dessus du plus bas relevé. Quand le rayon a une période plus favorable, elle est indiquée.</li></ul>
      <p>Avant 14 jours, l’historique archivé suffit parfois : <b>Prix bas</b> si le prix est au plus bas connu et au moins 5 % sous le prix habituel, <b>Prix haut</b> s’il est au moins 10 % au-dessus du plus bas connu et au-dessus du prix habituel. Sinon, les prix du jour des autres magasins (relevés depuis moins de 3 jours) servent de repère : <b>Moins cher ailleurs</b> si un autre magasin vend le même produit au moins 5 % moins cher, <b>Meilleur prix</b> si ce magasin est au moins 3 % moins cher que les autres.</p></section>
    <section><h2>Les fausses promotions</h2><p>Une fiche affiche «&nbsp;Fausse promo ?&nbsp;» quand le prix a été remonté dans les 30 jours qui la précèdent et que le prix «&nbsp;réduit&nbsp;» ne repasse pas sous le plus bas des 90 derniers jours. Il faut au moins 45 jours de relevés pour le dire.</p></section>
    <section><h2>Les meilleurs mois par rayon</h2><p>Les mois conseillés sur les pages «&nbsp;meilleur moment pour acheter&nbsp;» sont fixés pour chaque rayon d’après ses périodes de soldes et de promotions habituelles. Chaque page explique pourquoi.</p></section>
    <section><h2>Ce que nous ne faisons pas</h2><p>Aucun magasin ni aucune marque ne relit ou ne paie un verdict. Certains liens sont affiliés : le magasin nous verse une commission si vous achetez, sans changer votre prix. Le verdict ne dépend que des prix. Plus de détails sur la page <a href="/a-propos/">À propos</a>.</p></section>
    <section><h2>Une erreur ?</h2><p>Un prix faux ou un verdict qui vous semble étrange : signalez-le par la page <a href="/contact/">Contact</a>.</p></section>
  </Doc></>);
}
