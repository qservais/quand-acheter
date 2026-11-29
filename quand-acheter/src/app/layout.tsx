import type { Metadata } from "next";
import Link from "next/link";
import { Gloock, Hanken_Grotesk } from "next/font/google";
import Logo, { Wordmark } from "@/components/Logo";
import { GUIDES } from "@/lib/guides";
import Ticker from "@/components/Ticker";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "../../config/site.mjs";
import { allProducts, categories, withVerdict } from "@/lib/data";
import { quote } from "@/lib/market";

const display = Gloock({ weight: "400", subsets: ["latin"], variable: "--display" });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--body" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} – Le bon moment pour acheter`, template: `%s | ${SITE_NAME}` },
  openGraph: { type: "website", locale: "fr_BE", siteName: SITE_NAME },
  twitter: { card: "summary_large_image" },
  description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const quotes = allProducts().map(withVerdict).map(quote).sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 16);
  return (
    <html lang="fr-BE" className={`${display.variable} ${body.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@graph": [
          { "@type": "Organization", "@id": `${SITE_URL}/#org`, name: SITE_NAME, url: `${SITE_URL}/`, logo: `${SITE_URL}/logo.svg` },
          { "@type": "WebSite", "@id": `${SITE_URL}/#site`, name: SITE_NAME, url: `${SITE_URL}/`, inLanguage: "fr-BE", publisher: { "@id": `${SITE_URL}/#org` } }] }) }} />
        <Ticker items={quotes} />
        <a className="skip" href="#contenu">Aller au contenu</a>
        <header>
          <nav aria-label="Catégories">{categories.slice(0, 4).map((c) => <Link key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link>)}</nav>
          <Link href="/" aria-label={`${SITE_NAME}, accueil`} className="brand"><Logo /></Link>
          <nav aria-label="Outils" className="tools"><Link href="/produits">Produits</Link><Link href="/guides">Guides</Link><Link href="/black-friday">Black Friday</Link><Link href="/suivi">Mes suivis</Link></nav>
        </header>
        <main id="contenu">{children}</main>
        <footer>
          <div className="foot">
            <div><p className="foot-title">Acheter au bon moment</p><Link className="btn" href="/suivi">Mes prix suivis</Link></div>
            <nav aria-label="Catégories, pied de page"><p>Catégories</p>{categories.map((c) => <Link key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link>)}</nav>
            <nav aria-label="Guides, pied de page"><p>Guides</p><Link href="/calendrier">Calendrier des achats</Link><Link href="/black-friday">Black Friday</Link>{GUIDES.map((g) => <Link key={g.slug} href={`/guides/${g.slug}`}>{g.short}</Link>)}</nav>
            <nav aria-label="Informations"><p>Infos</p><Link href="/produits">Tous les produits</Link><Link href="/contact">Contact</Link><Link href="/confidentialite">Confidentialité</Link><Link href="/robot">Robot</Link></nav>
          </div>
          <Wordmark className="foot-mark" />
          <p className="legal">Certains liens sont affiliés et nous rapportent une commission. En tant que Partenaire Amazon, nous réalisons un bénéfice sur les achats remplissant les conditions requises.</p>
        </footer>
      </body>
    </html>
  );
}
