import { deals } from "@/lib/deals";
import { nextSales } from "@/lib/events";
import { coffrets } from "@/lib/coffrets";
// Bandeau du haut : une seule phrase, selon la saison, fixée à la publication (chaque jour).
// Noël jusqu'au 24 décembre ; les soldes dix jours avant et pendant ; le reste de l'année, les vraies baisses du jour.
export default function Bandeau() {
  const now = new Date(), t = now.toISOString().slice(0, 10), s = nextSales(now), jour = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
  // Du 1er au 24 décembre inclus (décision du 9 décembre 2026) : les coffrets cadeaux chaque jour (s'il y en a assez), sinon les idées cadeaux par budget ; dès le 25, le rythme habituel.
  const c = coffrets(), [href, texte] = now.getUTCMonth() === 11 && now.getUTCDate() <= 24 ? (c.ok ? [c.path, "Coffrets cadeaux de Noël au prix du jour"] : ["/idees-cadeaux/", "Idées cadeaux de Noël par budget"])
    : t >= s.from ? ["/soldes/", `${s.name} : seulement les vraies baisses`]
    : Date.parse(s.from) - Date.parse(t) <= 10 * 864e5 ? ["/soldes/", `${s.name} le ${jour(s.from)} : les vrais prix à surveiller`]
    : ["/baisses/", deals.length > 1 ? `${deals.length} vraies baisses aujourd’hui` : "Les vraies baisses du jour"];
  return (<a className="bandeau" href={href}><span>{texte}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg></a>);
}
