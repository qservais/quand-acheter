import { navCategories } from "@/lib/data";
import { nextSales, cyberMonday } from "@/lib/events";
// Bande de rayons sous la barre du haut (comme Coolblue ou Amazon) : le rendez-vous du moment mis en avant,
// les baisses du jour, puis les rayons les plus cherchés. Fixée à la publication (chaque jour).
const RAYONS = ["smartphones", "televiseurs", "ordinateurs-portables", "consoles", "ecouteurs-casques", "tablettes", "montres-connectees", "machines-a-cafe", "aspirateurs-robots", "friteuses-air", "lave-linge", "refrigerateurs", "lego", "croquettes-chat"];
// Noël jusqu'au 24 décembre, soldes à partir d'une semaine avant (25 décembre, 23 juin) jusqu'à la fin, Black Friday en novembre.
export function saison(now = new Date()): [string, string] | null {
  const t = now.toISOString().slice(0, 10), s = nextSales(now), m = now.getUTCMonth(), j = now.getUTCDate();
  if (m === 11 && j <= 24) return ["/idees-cadeaux/", "Idées cadeaux"];
  if (Date.parse(s.from) - Date.parse(t) <= 8 * 864e5) return ["/soldes/", "Soldes"];
  if (m === 10 && t <= cyberMonday(now.getUTCFullYear())) return ["/black-friday/", "Black Friday"];
  return null;
}
export default function Bande() {
  const s = saison(), l = RAYONS.map((r) => navCategories.find((c) => c.slug === r)).filter((c) => !!c);
  return (<nav aria-label="Catégories principales" className="bande">
    {s && <a className="bd-s" href={s[0]}>{s[1]}</a>}
    <a className="bd-b" href="/baisses/">Baisses du jour</a>
    {l.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}
  </nav>);
}
