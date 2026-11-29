import type { Metadata } from "next";
import Link from "next/link";
import { categories, MONTHS } from "@/lib/data";
export const metadata: Metadata = { title: "Calendrier : quel mois acheter quoi ?", description: "Le calendrier des meilleurs moments pour acheter TV, smartphones, ordinateurs, consoles et électroménager en Belgique.", alternates: { canonical: "/calendrier/" } };
const EVENTS: [number, string][] = [[1, "Soldes d'hiver (Belgique : à partir du 3 janvier)"], [3, "Sortie des nouvelles TV"], [7, "Soldes d'été (1er juillet) · Prime Day"], [8, "Rentrée scolaire"], [9, "Sortie des nouveaux iPhone"], [11, "Singles Day (11/11) · Black Friday · Cyber Monday"], [12, "Fêtes de fin d'année"]];
export default function Page() {
  return (<>
    <h1>Quel mois acheter quoi ?</h1>
    <div className="cal">{MONTHS.map((m, i) => (
      <div key={m}><strong>{m}</strong>
        {EVENTS.filter((e) => e[0] === i + 1).map((e) => <div key={e[1]} className="muted">{e[1]}</div>)}
        {categories.filter((c) => c.bestMonths.includes(i + 1)).map((c) => <div key={c.slug}>✓ <Link href={`/meilleur-moment-pour-acheter/${c.slug}`}>{c.name}</Link></div>)}
      </div>))}</div>
  </>);
}
