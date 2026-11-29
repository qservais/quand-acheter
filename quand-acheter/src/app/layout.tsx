import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";
import { SITE_NAME, SITE_URL } from "../../config/site.mjs";
import { categories } from "@/lib/data";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} – Le bon moment pour acheter`, template: `%s | ${SITE_NAME}` },
  description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-BE">
      <body>
        <header>
          <Link href="/" className="logo">⏱ {SITE_NAME}</Link>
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
