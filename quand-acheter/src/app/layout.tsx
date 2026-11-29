import type { Metadata } from "next";
import Link from "next/link";
import { Gloock, Hanken_Grotesk } from "next/font/google";
import Logo from "@/components/Logo";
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
  description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  const quotes = allProducts().map(withVerdict).map(quote).sort((a, b) => Math.abs(b.changePct) - Math.abs(a.changePct)).slice(0, 16);
  return (
    <html lang="fr-BE" className={`${display.variable} ${body.variable}`}>
      <body>
        <Ticker items={quotes} />
        <header>
          <Link href="/" aria-label={`${SITE_NAME}, accueil`}><Logo /></Link>
          <nav>
            {categories.slice(0, 4).map((c) => <Link key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link>)}
            <Link href="/black-friday">Black Friday</Link><Link href="/calendrier">Calendrier</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer>
          Prix relevés automatiquement chaque jour sur les sites des marchands. Les liens vers les marchands peuvent être affiliés :
          nous touchons alors une commission, sans surcoût pour vous. <Link href="/robot">Notre robot</Link> · <Link href="/confidentialite">Confidentialité</Link> · <Link href="/contact">Contact</Link>
        </footer>
      </body>
    </html>
  );
}
