import { page as share } from "@/lib/share";
import { CONTACT_EMAIL, SITE_NAME } from "../../../config/site.mjs";
import Doc from "@/components/Doc";
export const metadata = share({ title: "Contact", description: `Écrire à ${SITE_NAME} : erreur de prix, question ou flux produit.`, path: "/contact/", img: "accueil" });
export default function Page() {
  return (<Doc title="Contact" note={`${SITE_NAME} est un site indépendant édité à titre personnel en Belgique.`}>
    <a className="mail" href={`mailto:${CONTACT_EMAIL}`}><small>Écrire un e-mail</small><b>{CONTACT_EMAIL}</b></a>
    <section><h2>Erreur de prix</h2><p>Indiquez le lien de la fiche et le prix que vous voyez chez le marchand.</p></section>
    <section><h2>Marchands</h2><p>Pour retirer vos produits ou proposer un flux, écrivez à la même adresse.</p></section>
  </Doc>);
}
