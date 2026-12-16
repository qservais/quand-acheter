import { deals } from "@/lib/deals";
import { nextSales } from "@/lib/events";
import { coffrets } from "@/lib/coffrets";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { vraiesPromosOk } from "@/lib/soldes-silo";
// Bandeau du haut : deux ou trois rendez-vous qui tournent (5 s chacun), fixés à la publication (chaque jour).
// Noël jusqu'au 24 décembre : d'abord les idées cadeaux par budget (la plus belle page), puis les coffrets, puis les baisses.
// Le reste de l'année : soldes (dix jours avant et pendant, plus le test des vraies promos pendant) ou baisses du jour, puis les idées cadeaux.
// Rotation en CSS seul (pas de JS) ; pause au survol ; une seule phrase si l'appareil demande moins d'animations.
// Formateur créé une seule fois (une date invalide donne « Invalid Date », comme toLocaleDateString).
const JOUR = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" });
const ARRIVE = <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
export default function Bandeau() {
  const now = new Date(), t = now.toISOString().slice(0, 10), s = nextSales(now), jour = (d: string) => { const x = new Date(d); return isNaN(+x) ? "Invalid Date" : JOUR.format(x); };
  const c = coffrets(), noel = now.getUTCMonth() === 11 && now.getUTCDate() <= 24;
  const baisses: [string, string] = ["/baisses/", "Les baisses du jour"];
  const l: [string, string][] = noel ? [["/idees-cadeaux/", "Idées cadeaux de Noël par budget"], ...(c.ok ? [[c.path, "Coffrets cadeaux de Noël au prix d’aujourd’hui"] as [string, string]] : []), baisses]
    : t >= s.from ? [["/soldes/", `${s.name} : les prix sous leur niveau habituel`], ...(LANGUE === "fr" && PAYS === "BE" && vraiesPromosOk() ? [["/soldes/vraies-promos/", "Vraie ou fausse promo ? Le test des 30 jours"] as [string, string]] : []), ["/idees-cadeaux/", "Idées cadeaux par budget"]]
    : Date.parse(s.from) - Date.parse(t) <= 10 * 864e5 ? [["/soldes/", `${s.name} le ${jour(s.from)} : les prix à surveiller`], baisses]
    : [baisses, ["/idees-cadeaux/", "Idées cadeaux par budget"]];
  return (<div className={`bandeau n${l.length}`}>{l.map(([href, texte], i) => <a key={href} href={href} style={l.length > 1 ? { animationDelay: `${i * 5 - 0.3}s` } : undefined}><span>{texte}</span>{ARRIVE}</a>)}</div>);
}
