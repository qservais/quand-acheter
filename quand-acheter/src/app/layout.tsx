import AssistantPlein from "@/components/AssistantPlein";
import { LETTRE } from "../../config/lettre.mjs";
import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Logo, { Wordmark } from "@/components/Logo";
import { FEATURED } from "@/lib/guides";
import Motion from "@/components/Motion";
import Bandeau from "@/components/Bandeau";
import TabBar from "@/components/TabBar";
import Dock from "@/components/Dock";
import Search from "@/components/Search";
import { souvent } from "@/lib/souvent";
import EncartLettre from "@/components/EncartLettre";
import Suivis from "@/components/Suivis";
import Menu, { Burger } from "@/components/Menu";
import Bande from "@/components/Bande";
import Espace from "@/components/Espace";
import { VUE } from "@/lib/vue";
import { meta } from "@/lib/data";
import "./globals.css";
import "./mobile.css";
import "./pages.css";
import "./scroll.css";
import "./widgets.css";
import "./icons.css";
import "./facing-encre.css";
import "./facing-electro.css";
import "./facing-tech.css";
import "./facing-saison.css";
import "./facing-meubles.css";
import "./facing-tcg.css";
import "./facing-lego.css";
import "./facing-jouets.css";
import "./facing-univers.css";
import "./ux-retours.css";
import "./ux-espace.css";
import "./ux-focus.css";
import "./premier-ecran.css";
import { SITE_NAME, SITE_URL } from "../../config/site.mjs";
import { AUTRE, LANGUE } from "@/lib/langue";
import { STORE } from "../../config/extension.mjs";
import { OUVERT } from "../../config/langues.mjs";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  // Icône iPhone en PNG avec extension : le serveur ajoute un « / » aux chemins sans extension (ancien /apple-icon en 404).
  icons: { icon: [{ url: "/icones/180.png", type: "image/png", sizes: "180x180" }], apple: "/icones/180.png" },
  title: { default: `J’achète ou j’attends ? Prix high-tech en Belgique | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  openGraph: { type: "website", locale: "fr_BE", siteName: SITE_NAME, images: [{ url: "/partage/accueil.png", width: 1200, height: 630, alt: SITE_NAME }] },
  twitter: { card: "summary_large_image" },
  // Auteur et date lisibles par les moteurs (Google « qui a créé ce contenu », date de mise à jour) : les prix sont relevés par nous, chaque jour.
  authors: [{ name: SITE_NAME, url: `${SITE_URL}/a-propos/` }],
  description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e8190c" };
// Bandeau : calculé une fois pour toutes les pages. Les produits qui ont bougé, sinon deux par rayon.
// Navigateur réglé en néerlandais (ou en français, sur l'autre site) : même page dans sa langue, une fois. Un choix fait à la main est retenu sur l'appareil.
// Les moteurs de recherche et les navigateurs dans une autre langue ne sont jamais redirigés.
// Le lien cherché est celui que déclare langues() (src/lib/langue.ts) : hreflang="nl" sur le site français, "fr-BE" sur le site néerlandais.
// Le code « fr-BE » n'est pas écrit d'un bloc : nl/textes.json le traduit en « nl-BE » (attribut lang, dates).
const SUIVRE = `(function(){try{var d=document,s=localStorage,u=new URL(location.href),k="langue";if(u.searchParams.has(k)||u.hash==="#"+k){s.setItem(k,"1");u.searchParams.delete(k);if(u.hash==="#"+k)u.hash="";history.replaceState(null,"",u.pathname+u.search+u.hash)}function go(){var a=d.querySelector('link[rel="alternate"][hreflang="${LANGUE === "fr" ? "nl" : "fr"}${LANGUE === "fr" ? "" : "-BE"}"]')||d.querySelector('meta[name="page-${LANGUE === "fr" ? "nl" : "fr"}${LANGUE === "fr" ? "" : "-BE"}"]');return a&&(a.href||a.content)}if(!s.getItem(k)){var l=(navigator.languages||[navigator.language]).map(function(x){return x.slice(0,2).toLowerCase()}).filter(function(x){return x==="fr"||x==="nl"})[0];if(l==="${LANGUE === "fr" ? "nl" : "fr"}"&&!/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)){var h=go();if(h){location.replace(h+location.hash);return}}}addEventListener("DOMContentLoaded",function(){var h=go();d.querySelectorAll("a[data-langue]").forEach(function(a){if(h)a.href=h+"#langue"})})}catch(e){}})()`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const run = meta().lastRun, maj = run?.slice(0, 10);
  return (
    <html lang="fr-BE" suppressHydrationWarning className={body.variable}>
      <body>
        {OUVERT && <script dangerouslySetInnerHTML={{ __html: SUIVRE }} />}
        <script dangerouslySetInnerHTML={{ __html: VUE }} />
        {/* Photos : 98 % viennent de media.s-bol.com (data/photos.json), dont l'image principale des fiches et des listes ; Coolblue ensuite. */}
        <link rel="preconnect" href="https://media.s-bol.com" />
        <link rel="preconnect" href="https://image.coolblue.nl" />
        <link rel="alternate" type="application/rss+xml" title="Baisses de prix vérifiées" href="/baisses.xml" />
        {/* Invitation d'installation (Chrome, Edge) : gardée pour « Mes produits » au lieu de s'afficher toute seule (lib/installer). */}
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.dataset.scrolled=scrollY>60?"1":"0";addEventListener("beforeinstallprompt",function(e){e.preventDefault();window.qaInstall=e})' }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/icones/512.png`, description: "Prix high-tech relevés chaque jour en Belgique et historique des prix.", areaServed: "BE", publishingPrinciples: `${SITE_URL}/methodologie/`, contactPoint: { "@type": "ContactPoint", contactType: "customer support", url: `${SITE_URL}/contact/` },
            // Entité reconnaissable par les moteurs et les assistants : le nom de domaine comme autre nom (« quand acheter » est une expression courante), le site jumeau, les langues.
            alternateName: [new URL(SITE_URL).hostname], knowsLanguage: ["fr", "nl"], sameAs: [SITE_URL.includes("wanneerkopen") ? "https://quandacheter.com/" : "https://wanneerkopen.com/"] },
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "fr-BE", potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/produits/?q={search_term_string}`, "query-input": "required name=search_term_string" }, publisher: { "@id": `${SITE_URL}/#org` }, ...(maj ? { dateModified: maj } : {}) }] }) }} />
        {/* Lien d'évitement avant le bandeau : premier arrêt de tabulation de la page. */}
        <a className="skip" href="#contenu">Aller au contenu</a>
        <Bandeau />
        <header className="site-head">
          <Burger />
          <button type="button" className="hd-b hd-m" popoverTarget="menu" aria-haspopup="dialog" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg></button>
          <a href="/" aria-label={`${SITE_NAME}, accueil`} className="brand"><Logo /></a>
          <div className="hd-q"><Search id="hq" souvent={souvent()} /></div>
          <nav aria-label="Outils" className="tools"><AssistantPlein /><Suivis /></nav>
          <button type="button" className="hd-b hd-s" popoverTarget="raccourcis" aria-haspopup="dialog" aria-label="Rechercher"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21" /></svg></button>
          <Suivis className="sv sv-m" />
          <Bande />
        </header>
        <main id="contenu" tabIndex={-1}>{children}</main>
        <footer className="site-foot">
          <div className="foot">
            <div><p className="foot-title">Acheter au bon moment</p><a className="btn" href="/produits/">Tous les produits</a></div>
            <nav aria-label="Payer moins cher, pied de page"><p>Payer moins cher</p><a href="/baisses/">Baisses du jour</a><a href="/moins-cher/">Moins cher ailleurs</a><a href="/magasin/">Par magasin</a><a href="/comparer/">Comparer deux modèles</a><a href="/meilleur/">Par budget</a>{LETTRE.fr.liste > 0 && <a href="/newsletter/">La lettre du jeudi</a>}<a href="/barometre/">Baromètre des prix</a><a href="/soldes/">Soldes</a><a href="/black-friday/">Black Friday</a><a href="/cyber-monday/">Cyber Monday</a><a href="/idees-cadeaux/">Idées cadeaux</a><a href="/cuisine/">Équiper sa cuisine</a></nav>
            <nav aria-label="Guides, pied de page"><p>Guides</p><a href="/quand-acheter/">Quand acheter</a><a href="/calendrier/">Calendrier des achats</a>{LANGUE === "fr" && <a href="/fr/" hrefLang="fr-FR">Acheter en France</a>}{FEATURED.slice(0, 4).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}>{g.short}</a>)}<a href="/guides/">Tous les guides</a></nav>
            <nav aria-label="Informations"><p>Le site</p><a href="/ajouter/">Faire suivre un produit</a><a href="/mes-produits/">Mes produits</a>{STORE && <a href="/extension/">Extension Chrome</a>}<a href="/a-propos/">À propos</a><a href="/methodologie/">Notre méthode</a><a href="/contact/">Contact</a><a href="/robot/">Robot</a><a href="https://www.google.com/preferences/source?q=quandacheter.com" target="_blank" rel="noopener">Nous ajouter à vos sources Google</a>{OUVERT && <a data-langue="" suppressHydrationWarning href={`${AUTRE}/#langue`} hrefLang={LANGUE === "fr" ? "nl" : "fr"} lang={LANGUE === "fr" ? "nl" : "fr"}>Nederlands</a>}<a href="/confidentialite/">Confidentialité</a><a href="/mentions-legales/">Mentions légales</a></nav>
          </div>
          <p className="foot-aff">Certains liens, dont ceux vers Coolblue (réseau Awin), Bol et Amazon.fr, sont affiliés et nous rapportent une commission. En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises.</p>
          {run && <p className="foot-aff">Prix relevés par {SITE_NAME}, mis à jour le <time dateTime={maj}>{new Date(run).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Brussels" })}</time>.</p>}
          <Wordmark className="foot-mark" />
        </footer>
        <TabBar />
        <Dock souvent={souvent()} />
        <EncartLettre />
        <Menu />
        <script dangerouslySetInnerHTML={{ __html: '(function(){var m=document.getElementById("menu");if(!m)return;m.addEventListener("beforetoggle",function(e){if(e.newState!=="open")return;var b=document.querySelector(".bandeau");m.style.setProperty("--mh",Math.max(0,Math.round(b?b.getBoundingClientRect().bottom:0))+"px")})})()' }} />
        <Motion />
        <Espace />
        <script src="/clics.js" defer />
        {LANGUE === "fr" && <script src="/france.js" defer />}
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({ prefetch: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] }) }} />
      </body>
    </html>
  );
}
