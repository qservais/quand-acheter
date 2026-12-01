import Icon from "@/components/Icon";
import { page as share } from "@/lib/share";
import type { Metadata } from "next";
import { navCategories, MONTHS } from "@/lib/data";
export const metadata = share({ title: "Calendrier : quel mois acheter quoi ?", description: "Le calendrier des meilleurs moments pour acheter TV, smartphones, ordinateurs, consoles et électroménager en Belgique.", path: "/calendrier/", img: "calendrier" });
const EVENTS: Record<number, string[]> = { 1: ["Soldes d’hiver, dès le 3 janvier"], 3: ["Nouveaux téléviseurs"], 7: ["Soldes d’été, dès le 1er juillet", "Prime Day"], 8: ["Rentrée scolaire"], 9: ["Nouveaux iPhone"], 11: ["Singles Day", "Black Friday", "Cyber Monday"], 12: ["Fêtes de fin d’année"] };
export default function Page() {
  const now = new Date().getMonth();
  return (<>
    <h1 className="h-ic"><Icon id="calendrier" className="ic-xl" /><span>Quel mois acheter quoi ?</span></h1>
    <ol className="months">{MONTHS.map((m, i) => { const cats = navCategories.filter((c) => c.bestMonths.includes(i + 1)); return (
      <li key={m} className={`${i === now ? "now" : ""}${cats.length ? "" : " quiet"}`}>
        <h2>{m[0].toUpperCase() + m.slice(1)}{i === now && <small>ce mois-ci</small>}</h2>
        <p>{EVENTS[i + 1]?.join(", ")}</p>
        {cats.length ? <div className="chips">{cats.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}</div> : <p>Pas de période favorable.</p>}
      </li>); })}</ol>
  </>);
}
