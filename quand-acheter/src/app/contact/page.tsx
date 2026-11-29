import { CONTACT_EMAIL, SITE_NAME } from "../../../config/site.mjs";
export const metadata = { title: "Contact", alternates: { canonical: "/contact/" } };
export default function Page() {
  return (<><h1>Contact</h1>
    <p>{SITE_NAME} est un site indépendant édité à titre personnel en Belgique.</p>
    <p>Une question, une erreur de prix, une demande de retrait d’un marchand ou une proposition de flux produit ?
      Écrivez à <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.</p></>);
}
