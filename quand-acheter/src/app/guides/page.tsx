import Link from "next/link";
import { GUIDES } from "@/lib/guides";
export const metadata = { title: "Guides d’achat", description: "Soldes, promotions et faux sites : les guides pour acheter au bon prix en Belgique.", alternates: { canonical: "/guides/" } };
export default function Page() {
  return (<><h1>Guides d’achat</h1><div className="guides">{GUIDES.map((g) => <Link key={g.slug} href={`/guides/${g.slug}`}><h2>{g.title}</h2><p>{g.description}</p></Link>)}</div></>);
}
