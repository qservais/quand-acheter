import { page as share } from "@/lib/share";
import { CONTACT_EMAIL, SITE_NAME } from "../../../config/site.mjs";
import Doc from "@/components/Doc";
export const metadata = share({ title: "Mentions légales", path: "/mentions-legales/", img: "accueil" });
export default function Page() {
  return (<Doc title="Mentions légales">
    <section><h2>Éditeur</h2><p>{SITE_NAME} est édité par un particulier, à titre personnel, en Belgique.</p>
    <p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
</section>
    <section><h2>Hébergeur</h2><p>Cloudflare, Inc., États-Unis (cloudflare.com).</p>
</section>
    <section><h2>Liens affiliés</h2><p>Certains liens, dont ceux vers Coolblue (réseau Awin), bol et Amazon, sont affiliés et nous rapportent une commission. En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises.</p>
</section>
    <section><h2>Données personnelles</h2><p><a href="/confidentialite/">Politique de confidentialité</a></p></section></Doc>);
}
