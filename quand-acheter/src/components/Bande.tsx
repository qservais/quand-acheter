import { navCategories } from "@/lib/data";
import { nextSales, cyberMonday } from "@/lib/events";
// Bande de rayons sous la barre du haut (comme Coolblue ou Amazon) : le rendez-vous du moment mis en avant,
// les baisses du jour, puis les rayons les plus cherchés. Fixée à la publication (chaque jour).
const RAYONS = ["smartphones", "televiseurs", "ordinateurs-portables", "consoles", "ecouteurs-casques", "tablettes", "machines-a-cafe"];
// Noël jusqu'au 24 décembre, soldes à partir d'une semaine avant (25 décembre, 23 juin) jusqu'à la fin, Black Friday en novembre.
export function saison(now = new Date()): [string, string] | null {
  const t = now.toISOString().slice(0, 10), s = nextSales(now), m = now.getUTCMonth(), j = now.getUTCDate();
  if (m === 11 && j <= 24) return ["/idees-cadeaux/", "Idées cadeaux"];
  if (Date.parse(s.from) - Date.parse(t) <= 8 * 864e5) return ["/soldes/", "Soldes"];
  if (m === 10 && t <= cyberMonday(now.getUTCFullYear())) return ["/black-friday/", "Black Friday"];
  return null;
}
// Les intentions d'abord (baisses, quand acheter, calendrier, comparer), puis quelques rayons et l'accès à tous : rien n'est coupé à droite.
const OUTILS: [string, string][] = [["/baisses/", "Baisses du jour"], ["/quand-acheter/", "Quand acheter"], ["/calendrier/", "Calendrier"], ["/comparer/", "Comparer"]];
export default function Bande() {
  const s = saison(), l = RAYONS.map((r) => navCategories.find((c) => c.slug === r)).filter((c) => !!c);
  return (<nav aria-label="Navigation principale du site" className="bande">
    {s && <a className="bd-s" href={s[0]}>{s[1]}</a>}
    {OUTILS.map(([h, t]) => <a key={h} className="bd-o" href={h}>{t}</a>)}
    {l.map((c) => <a key={c.slug} className="bd-r" href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a>)}
    <a className="bd-o bd-t" href="/produits/">Tous les rayons</a>
  </nav>);
}
// Téléphone, accueil : les mêmes intentions sous l'en-tête (la bande y est masquée).
export function LiensHaut() {
  const s = saison();
  return <nav aria-label="Accès rapides" className="lh">{s && <a className="lh-s" href={s[0]}>{s[1]}</a>}{OUTILS.map(([h, t]) => <a key={h} href={h}>{t}</a>)}<a href="/produits/">Tous les rayons</a></nav>;
}
