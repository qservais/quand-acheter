import { CONTACT_EMAIL, SITE_NAME } from "../../../config/site.mjs";
export const metadata = { title: "Mentions légales", alternates: { canonical: "/mentions-legales/" } };
export default function Page() {
  return (<article className="guide"><h1>Mentions légales</h1>
    <h2>Éditeur</h2><p>{SITE_NAME} est édité par un particulier, à titre personnel, en Belgique.</p>
    <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
    <h2>Hébergeur</h2><p>Cloudflare, Inc., 101 Townsend Street, San Francisco, CA 94107, États-Unis.</p>
    <h2>Liens affiliés</h2><p>Certains liens sont affiliés et nous rapportent une commission. En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises.</p>
    <p><a href="/confidentialite/">Politique de confidentialité</a></p></article>);
}
