import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Logo, { Wordmark } from "@/components/Logo";
import { FEATURED } from "@/lib/guides";
import Motion from "@/components/Motion";
import Ticker from "@/components/Ticker";
import TabBar from "@/components/TabBar";
import Dock from "@/components/Dock";
import Menu, { Burger, PiedRayons } from "@/components/Menu";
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
import "./facing-jeux.css";
import { SITE_NAME, SITE_URL } from "../../config/site.mjs";
import { inStock, live, navCategories, withVerdict } from "@/lib/data";
import { quote } from "@/lib/market";
import { AUTRE, LANGUE } from "@/lib/langue";
import { OUVERT } from "../../config/langues.mjs";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `J’achète ou j’attends ? Prix high-tech en Belgique | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  openGraph: { type: "website", locale: "fr_BE", siteName: SITE_NAME, images: [{ url: "/partage/accueil.png", width: 1200, height: 630, alt: SITE_NAME }] },
  twitter: { card: "summary_large_image" },
  description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e8190c" };
// Bandeau : calculé une fois pour toutes les pages. Les produits qui ont bougé, sinon deux par rayon.
type Q = ReturnType<typeof quote>;
let cotes: Q[] | null = null;
function bandeau(): Q[] {
  if (cotes) return cotes;
  const vus = new Map<string, number>();
  return cotes = live().filter(inStock).map(withVerdict).map(quote).sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).filter((q) => { const n = vus.get(q.category) ?? 0; vus.set(q.category, n + 1); return q.change !== 0 || n < 2; }).slice(0, 16);
}
// Navigateur réglé en néerlandais (ou en français, sur l'autre site) : même page dans sa langue, une fois. Un choix fait à la main est retenu sur l'appareil.
// Les moteurs de recherche et les navigateurs dans une autre langue ne sont jamais redirigés.
const SUIVRE = `(function(){try{var d=document,s=localStorage,u=new URL(location.href),k="langue";if(u.searchParams.has(k)){s.setItem(k,"1");u.searchParams.delete(k);history.replaceState(null,"",u.pathname+u.search+u.hash)}function go(){var a=d.querySelector('link[rel="alternate"][hreflang="${LANGUE === "fr" ? "nl" : "fr"}-BE"]');return a&&a.href}if(!s.getItem(k)){var l=(navigator.languages||[navigator.language]).map(function(x){return x.slice(0,2).toLowerCase()}).filter(function(x){return x==="fr"||x==="nl"})[0];if(l==="${LANGUE === "fr" ? "nl" : "fr"}"&&!/bot|crawl|spider|lighthouse/i.test(navigator.userAgent)){var h=go();if(h){location.replace(h+location.hash);return}}}addEventListener("DOMContentLoaded",function(){var h=go();d.querySelectorAll("a[data-langue]").forEach(function(a){if(h)a.href=h+"?langue=1"})})}catch(e){}})()`;
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const quotes = bandeau();
  return (
    <html lang="fr-BE" suppressHydrationWarning className={body.variable}>
      <body>
        {OUVERT && <script dangerouslySetInnerHTML={{ __html: SUIVRE }} />}
        <link rel="preconnect" href="https://image.coolblue.nl" />
        <link rel="alternate" type="application/rss+xml" title="Baisses de prix vérifiées" href="/baisses.xml" />
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.dataset.scrolled=scrollY>60?"1":"0"' }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/apple-icon`, description: "Prix high-tech relevés chaque jour en Belgique et historique des prix.", areaServed: "BE" },
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "fr-BE", potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/produits/?q={search_term_string}`, "query-input": "required name=search_term_string" }, publisher: { "@id": `${SITE_URL}/#org` } }] }) }} />
        <Ticker items={quotes} />
        <header className="site-head">
          <a className="skip" href="#contenu">Aller au contenu</a>
          <nav aria-label="Catégories principales"><Burger />{navCategories.slice(0, 4).map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</nav>
          <button type="button" className="hd-b hd-m" popoverTarget="menu" aria-haspopup="dialog" aria-label="Menu"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16M4 16h16" /></svg></button>
          <a href="/" aria-label={`${SITE_NAME}, accueil`} className="brand"><Logo /></a>
          <nav aria-label="Outils" className="tools"><a href="/baisses/">Baisses</a><a href="/moins-cher/">Moins cher</a><a href="/comparer/" className="t-x">Comparer</a><a href="/quand-acheter/">Quand acheter</a><a href="/guides/">Guides</a>{OUVERT && <a className="lg" data-langue="" href={`${AUTRE}/?langue=1`} hrefLang={LANGUE === "fr" ? "nl" : "fr"} aria-label="Lire ce site en néerlandais">NL</a>}</nav>
          <button type="button" className="hd-b hd-s" popoverTarget="raccourcis" aria-haspopup="dialog" aria-label="Rechercher"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10.5 4a6.5 6.5 0 1 0 0 13 6.5 6.5 0 0 0 0-13zM15.5 15.5 21 21" /></svg></button>
        </header>
        <main id="contenu" tabIndex={-1}>{children}</main>
        <footer className="site-foot">
          <div className="foot">
            <div><p className="foot-title">Acheter au bon moment</p><a className="btn" href="/produits/">Tous les produits</a></div>
            <nav aria-label="Payer moins cher, pied de page"><p>Payer moins cher</p><a href="/baisses/">Baisses du jour</a><a href="/moins-cher/">Moins cher ailleurs</a><a href="/comparer/">Comparer deux modèles</a><a href="/barometre/">Baromètre des prix</a><a href="/soldes/">Soldes</a><a href="/cyber-monday/">Cyber Monday</a><a href="/idees-cadeaux/">Idées cadeaux</a></nav>
            <nav aria-label="Guides, pied de page"><p>Acheter au bon moment</p><a href="/quand-acheter/">Quand acheter</a><a href="/calendrier/">Calendrier des achats</a>{FEATURED.slice(0, 4).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}>{g.short}</a>)}<a href="/guides/">Tous les guides</a></nav>
            <nav aria-label="Informations"><p>Le site</p><a href="/ajouter/">Faire suivre un produit</a><a href="/mes-produits/">Mes produits</a><a href="/contact/">Contact</a><a href="/robot/">Robot</a><a href="https://www.google.com/preferences/source?q=quandacheter.com" target="_blank" rel="noopener">Nous ajouter à vos sources Google</a>{OUVERT && <a data-langue="" href={`${AUTRE}/?langue=1`} hrefLang={LANGUE === "fr" ? "nl" : "fr"} lang={LANGUE === "fr" ? "nl" : "fr"}>Nederlands</a>}<a href="/confidentialite/">Confidentialité</a><a href="/mentions-legales/">Mentions légales</a></nav>
            <PiedRayons />
          </div>
          <Wordmark className="foot-mark" />
        </footer>
        <TabBar />
        <Dock />
        <Menu />
        <Motion />
        <script src="/clics.js" defer />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({ prefetch: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] }) }} />
      </body>
    </html>
  );
}
