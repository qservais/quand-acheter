import { page as share } from "@/lib/share";
import Doc from "@/components/Doc";
export const metadata = share({ title: "Notre robot de relevé de prix", description: "QuandAcheterBot : fréquence des relevés, respect de robots.txt et demande de retrait.", path: "/robot/", img: "accueil" });
export default function Page() {
  return (<Doc title="QuandAcheterBot">
    <section><h2>Ce qu’il lit</h2><p>Le prix public des produits suivis, à partir des données structurées (schema.org) des pages produits.</p></section>
    <section><h2>À quel rythme</h2><p>Un relevé par jour, au maximum une requête toutes les 1,5 seconde par site.</p></section>
    <section><h2>Les demandes de visiteurs</h2><p>Un lien envoyé n’est lu que s’il mène à une fiche d’un magasin déjà relevé : quinze ajouts par jour au plus, trois cents au total.</p></section>
    <section><h2>Ses règles</h2><p>Il respecte le fichier robots.txt et s’identifie clairement.</p></section>
    <section><h2>Retrait ou flux produit</h2><p>Marchand ? <a href="/contact/">Contactez-nous</a>.</p></section>
  </Doc>);
}
