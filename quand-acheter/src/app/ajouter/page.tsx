import Icon from "@/components/Icon";
import Ask from "@/components/Ask";
import ProductCard from "@/components/ProductCard";
import { ajouts } from "@/lib/demandes";
import { live, navCategories } from "@/lib/data";
import { magasins } from "@/lib/magasins";
import { page as share } from "@/lib/share";
import { CONTACT_EMAIL } from "../../../config/site.mjs";
import { SHOPS } from "../../../config/links.mjs";
export const metadata = share({ title: "Faire suivre le prix d’un produit", description: "Collez le lien d’un produit vendu en Belgique : son prix est analysé, puis relevé chaque jour.", path: "/ajouter/", img: "ajouter" });
// Page de demande : le formulaire d'abord, puis ce qu'on obtient, comment ça marche, les produits déjà ajoutés et les questions.
export default function Page() {
  const l = ajouts(8), n = live().length, pages = new Map(magasins().filter((m) => m.ok).map((m) => [m.slug, m.path]));
  return (<>
    <section className="aj-hero">
      <div className="aj-tete"><h1 className="h-ic"><Icon id="ajouter" className="ic-xl" /><span>Faire suivre un produit</span></h1>
        <p className="lead">Collez le lien d’une fiche produit. Dès le prochain relevé, son prix est noté chaque jour et nous vous disons s’il vaut mieux acheter ou attendre.</p></div>
      <Ask mail={CONTACT_EMAIL} />
      <noscript><p className="lead">Envoyez le lien à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p></noscript>
      <div className="aj-shops"><p>Liens acceptés</p><ul>{SHOPS.map((s) => <li key={s.id}>{pages.has(s.id) ? <a href={pages.get(s.id)}>{s.name}</a> : <span>{s.name}</span>}</li>)}</ul></div>
    </section>
    <section className="aj-etapes"><h2>Comment ça marche</h2>
      <ol>
        <li><b>Collez le lien</b><p>Depuis la fiche du produit, copiez l’adresse de la page. Si le même produit est déjà suivi, vous le voyez tout de suite.</p></li>
        <li><b>Analyse au prochain relevé</b><p>En général le lendemain matin. Revenez coller le même lien pour voir le résultat.</p></li>
        <li><b>Le prix, jour après jour</b><p>La fiche montre l’historique, le plus bas relevé et le conseil du jour. Ajoutez-la à vos produits pour la retrouver.</p></li>
      </ol>
      <p className="aj-chiffres"><b>{n.toLocaleString("fr-BE")}</b><span>produits déjà suivis chaque jour</span><b>{navCategories.length}</b><span>rayons suivis</span><a className="btn" href="/produits/">Voir les rayons</a></p>
    </section>
    {l.length > 0 && <section><h2>Ajoutés grâce aux visiteurs</h2><div className="products">{l.map((p) => <ProductCard type key={p.id} p={p} />)}</div></section>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>
      <details className="acc" open><summary>C’est gratuit ?</summary><p>Oui. Aucun compte et aucune adresse e-mail ne sont demandés.</p></details>
      <details className="acc"><summary>Quels produits sont acceptés ?</summary><p>Ceux des rayons déjà suivis : high-tech, électroménager, maison, jouets, sport… Un produit d’un autre type est refusé, sans frais.</p></details>
      <details className="acc"><summary>Pourquoi seulement ces magasins ?</summary><p>Ce sont les magasins dont nous savons lire une fiche à partir de son lien. Les autres sont relevés par leurs catalogues : cherchez le produit avec la loupe, il est peut-être déjà suivi.</p></details>
      <details className="acc"><summary>Combien de demandes puis-je faire ?</summary><p>Cinq par jour. Les demandes sont traitées au relevé suivant, dans l’ordre d’arrivée.</p></details>
    </section>
  </>);
}
