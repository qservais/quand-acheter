import Link from "next/link";
export const metadata = { title: "Notre robot de relevé de prix", alternates: { canonical: "/robot/" } };
export default function Page() {
  return (<><h1>QuandAcheterBot</h1>
    <p>Notre robot relève une fois par jour le prix public des produits suivis, à partir des données structurées (schema.org) des pages produits.
      Il respecte le fichier robots.txt, s'identifie clairement et espace ses requêtes (au maximum une toutes les 1,5 seconde par site).</p>
    <p>Marchand souhaitant être retiré ou proposer un flux produit : <Link href="/contact">contactez-nous</Link>.</p></>);
}
