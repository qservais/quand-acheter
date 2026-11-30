import type { Metadata, Viewport } from "next";
import { Hanken_Grotesk } from "next/font/google";
import Logo, { Wordmark } from "@/components/Logo";
import { FEATURED } from "@/lib/guides";
import Motion from "@/components/Motion";
import Ticker from "@/components/Ticker";
import TabBar from "@/components/TabBar";
import Dock from "@/components/Dock";
import "./globals.css";
import "./mobile.css";
import "./pages.css";
import "./scroll.css";
import "./widgets.css";
import { GA_ID, GTM_ID, SITE_NAME, SITE_URL } from "../../config/site.mjs";
import { inStock, live, navCategories, withVerdict } from "@/lib/data";
import { quote } from "@/lib/market";

const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `J’achète ou j’attends ? Prix high-tech en Belgique | ${SITE_NAME}`, template: `%s | ${SITE_NAME}` },
  openGraph: { type: "website", locale: "fr_BE", siteName: SITE_NAME, images: [{ url: "/partage/accueil.png", width: 1200, height: 630, alt: SITE_NAME }] },
  twitter: { card: "summary_large_image" },
  description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover", themeColor: "#e8190c" };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const quotes = live().filter(inStock).map(withVerdict).map(quote).sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).filter((q, i, all) => q.change !== 0 || all.filter((x, j) => j < i && x.category === q.category).length < 2).slice(0, 16);
  return (
    <html lang="fr-BE" suppressHydrationWarning className={body.variable}>
      <head>
        {/* Google Analytics sans cookie : tout stockage est refusé avant le chargement de la balise ; rien n'est envoyé si le navigateur demande de ne pas être suivi. */}
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',functionality_storage:'denied',personalization_storage:'denied'});gtag('set','ads_data_redaction',true);gtag('set','allow_google_signals',false);gtag('set','allow_ad_personalization_signals',false);if(navigator.globalPrivacyControl||navigator.doNotTrack==='1')window['ga-disable-${GA_ID}']=true;gtag('js',new Date());` }} />
        <script async src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
      </head>
      <body>
        <link rel="preconnect" href="https://image.coolblue.nl" />
        <script dangerouslySetInnerHTML={{ __html: 'document.documentElement.dataset.scrolled=scrollY>60?"1":"0"' }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/apple-icon`, description: "Prix high-tech relevés chaque jour en Belgique et historique des prix.", areaServed: "BE" },
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "fr-BE", potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/produits/?q={search_term_string}`, "query-input": "required name=search_term_string" }, publisher: { "@id": `${SITE_URL}/#org` } }] }) }} />
        <Ticker items={quotes} />
        <header className="site-head">
          <a className="skip" href="#contenu">Aller au contenu</a>
          <nav aria-label="Catégories principales">{navCategories.slice(0, 4).map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</nav>
          <a href="/" aria-label={`${SITE_NAME}, accueil`} className="brand"><Logo /></a>
          <nav aria-label="Outils" className="tools"><a href="/baisses/">Baisses</a><a href="/moins-cher/">Moins cher</a><a href="/comparer/" className="t-x">Comparer</a><a href="/quand-acheter/">Quand acheter</a><a href="/guides/">Guides</a></nav>
        </header>
        <main id="contenu" tabIndex={-1}>{children}</main>
        <footer className="site-foot">
          <div className="foot">
            <div><p className="foot-title">Acheter au bon moment</p><a className="btn" href="/produits/">Tous les produits</a></div>
            <nav aria-label="Catégories, pied de page"><p>Catégories</p>{navCategories.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</nav>
            <nav aria-label="Guides, pied de page"><p>Guides</p><a href="/quand-acheter/">Quand acheter</a><a href="/calendrier/">Calendrier des achats</a><a href="/guides/">Tous les guides</a>{FEATURED.slice(0, 4).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}>{g.short}</a>)}</nav>
            <nav aria-label="Informations"><p>Infos</p><a href="/baisses/">Baisses du jour</a><a href="/moins-cher/">Moins cher ailleurs</a><a href="/comparer/">Comparer</a><a href="/idees-cadeaux/">Idées cadeaux</a><a href="/cyber-monday/">Cyber Monday</a><a href="/soldes/">Soldes</a><a href="/marque/">Marques</a><a href="/ajouter/">Faire suivre un produit</a><a href="/barometre/">Baromètre</a><a href="/produits/">Tous les produits</a><a href="/contact/">Contact</a><a href="/confidentialite/">Confidentialité</a><a href="/robot/">Robot</a><a href="/mentions-legales/">Mentions légales</a></nav>
          </div>
          <Wordmark className="foot-mark" />
        </footer>
        <TabBar />
        <Dock />
        <Motion />
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: JSON.stringify({ prefetch: [{ where: { href_matches: "/*" }, eagerness: "moderate" }] }) }} />
      </body>
    </html>
  );
}
