import Courbe30 from "@/components/Courbe30";
import Facts from "@/components/Facts";
import { MONTHS } from "@/lib/data";
import { sales } from "@/lib/events";
import { bilans, pct, resume } from "@/lib/black-friday";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { rayonsSoldes, suivis } from "@/lib/soldes";
import { decembreJanvier, DJ_MIN, exemples, fenetreCourte, le, stats30, statsSite, vraiesPromosOk, type Stats30 } from "@/lib/soldes-silo";
import type { Guide } from "@/lib/guides";
// Données des articles reliés au silo soldes (src/lib/guides.ts, champ « bloc ») : chiffres calculés à chaque publication, jamais écrits dans le texte.
// Pages belges en français seulement (comme src/components/SoldesSilo.tsx).
const p100 = (x: number) => `${Math.round(x * 100)} %`;
export type Bloc = "decembre" | "courbe" | "bf" | "quoi";
// Les mois de la colonne « Promotions habituelles » viennent du calendrier commercial (config/categories.mjs) : on le dit sous le tableau.
const NOTE_MOIS = <p className="muted">« En baisse aujourd’hui » vient de nos relevés quotidiens. « Promotions habituelles » reprend le calendrier commercial du rayon (soldes, Black Friday, rentrée) : ce n’est pas une mesure de prix.</p>;
// Chiffres propres à une liste de produits (rayon, magasin, tout le site) : lib/soldes-silo, stats30.
export function Chiffres30({ s }: { s: Stats30 }) {
  const n = (x: number) => x.toLocaleString("fr-BE"), part = (x: number) => { const k = s.n ? Math.round((x / s.n) * 100) : 0; return `${n(x)} (${x > 0 && k === 0 ? "moins de 1" : k} %)`; }, court = fenetreCourte(s.depuis, s.jour);
  return <Facts items={[{ l: "Modèles suivis depuis 14 jours", v: n(s.n) }, { l: court ? `Sous leur plus bas relevé depuis le ${le(s.depuis)}` : "Sous leur plus bas des 30 jours", v: part(s.sous) },
    { l: "Au plus bas, après une baisse", v: part(s.apresBaisse) }, { l: "Prix stables, sans baisse", v: part(s.stables) }, ...(s.mediane !== null ? [{ l: "Baisse médiane", v: `−${p100(s.mediane)}` }] : []), ...(s.meilleure ? [{ l: "Meilleure baisse", v: `−${p100(s.meilleure.off)}` }] : [])]} />;
}
export const ChiffresSite = () => <Chiffres30 s={statsSite()} />;
export default function BlocSoldes({ id }: { id: Bloc }) {
  if (LANGUE !== "fr" || PAYS !== "BE") return null;
  if (id === "courbe") { const e = exemples(); return (<aside className="g-mid" aria-label="Exemple réel"><h2>{e.vraie || e.fausse ? "Un exemple réel, relevé chaque jour" : "Nos relevés aujourd’hui"}</h2>
    {e.vraie && <Courbe30 r={e.vraie} cas="vraie" />}{e.fausse && <Courbe30 r={e.fausse} cas="fausse" />}<ChiffresSite />
    {vraiesPromosOk() && <p className="all"><a href="/soldes/vraies-promos/">Les vraies promos du jour</a></p>}</aside>); }
  if (id === "bf") { const b = bilans()[0]; if (!b) return null; return (<aside className="g-mid" aria-label="Nos relevés"><h2>Black Friday {b.an} : ce que nos relevés ont mesuré</h2><p>{resume(b)}</p>
    {b.apres ? <Facts items={[{ l: "Mesurés après le Cyber Monday", v: b.apres.n }, { l: "Repassés sous leur prix du Black Friday", v: `${b.apres.plus} (${pct(b.apres.plus, b.apres.n)} %)` }, { l: "Relevés jusqu’au", v: le(b.apres.jusqua) }]} />
      : <p className="stat">Pas encore assez de produits mesurés après le Cyber Monday pour comparer avec les soldes : ce bloc se complète à chaque relevé, jusqu’à la fin des soldes d’hiver {b.an + 1}.</p>}
    <p className="all"><a href={`/black-friday/`}>Le Black Friday et ses magasins</a></p></aside>); }
  if (id === "decembre") { const d = decembreJanvier(), r = rayonsSoldes().map((c) => ({ c, s: stats30(suivis(c.slug)) })).filter((x) => x.s.n >= 8 && x.s.sous + x.s.apresBaisse > 0).sort((a, b) => (b.s.sous + b.s.apresBaisse) / b.s.n - (a.s.sous + a.s.apresBaisse) / a.s.n).slice(0, 12), y0 = Number(d.edition.from.slice(0, 4)), suivante = sales(y0 + 1)[0];
    return (<aside className="g-mid" aria-label="Nos relevés"><h2>Décembre contre janvier, d’après nos relevés</h2>
      {d.ok ? <Facts items={[{ l: `Produits relevés en décembre ${y0 - 1} et pendant les soldes`, v: d.n }, { l: "Moins chers pendant les soldes", v: `${d.moins} (${pct(d.moins, d.n)} %)` }, { l: "Écart médian", v: `${d.mediane! < 0 ? "−" : "+"}${p100(Math.abs(d.mediane!))}` }]} />
        : <p>{d.n ? `Nos relevés quotidiens ne couvrent que ${d.n} produit${d.n > 1 ? "s" : ""}` : "Nos relevés quotidiens ne couvrent encore aucun produit"} à la fois en décembre {y0 - 1} et pendant les {d.edition.name.toLowerCase()} {y0} : trop peu (moins de {DJ_MIN}) pour un chiffre honnête. La comparaison s’affichera ici après les {suivante.name.toLowerCase()} {y0 + 1} ({le(suivante.from)} – {le(suivante.to)}).{r.length > 0 && " En attendant, les rayons où des prix baissent déjà :"}</p>}
      {r.length > 0 && <div className="qa-wrap" tabIndex={0} role="group" aria-label="Baisses du jour par rayon"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Rayon</th><th scope="col">En baisse aujourd’hui</th><th scope="col">Promotions habituelles</th></tr></thead><tbody>
        {r.map(({ c, s }) => <tr key={c.slug}><th scope="row"><a href={`/soldes/${c.slug}/`}>{c.name}</a></th><td data-l="En baisse aujourd’hui">{s.sous + s.apresBaisse} modèle{s.sous + s.apresBaisse > 1 ? "s" : ""}<small>sur {s.n} suivis{s.mediane !== null ? `, baisse médiane −${p100(s.mediane)}` : ""}</small></td><td data-l="Promotions habituelles">{c.bestMonths.map((m) => MONTHS[m - 1]).join(", ")}</td></tr>)}</tbody></table></div>}{r.length > 0 && NOTE_MOIS}</aside>); }
  // « Quoi acheter aux soldes » : ce qui est mesuré aujourd’hui, rayon par rayon (les mois du calendrier commercial ne sont pas une mesure).
  const l = rayonsSoldes().map((c) => ({ c, s: stats30(suivis(c.slug)) })).filter((x) => x.s.n >= 8 && x.s.sous + x.s.apresBaisse > 0).sort((a, b) => (b.s.sous + b.s.apresBaisse) / b.s.n - (a.s.sous + a.s.apresBaisse) / a.s.n);
  return (<aside className="g-mid" aria-label="Par rayon"><h2>Par rayon : ce qui est déjà en baisse</h2><ChiffresSite />
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Baisses du jour par rayon"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Rayon</th><th scope="col">En baisse aujourd’hui</th><th scope="col">Promotions habituelles</th></tr></thead><tbody>
      {l.map(({ c, s }) => <tr key={c.slug}><th scope="row"><a href={`/soldes/${c.slug}/`}>{c.name}</a></th><td data-l="En baisse aujourd’hui" className={s.sous + s.apresBaisse > 0 ? "sd-ok" : undefined}>{s.sous + s.apresBaisse} modèle{s.sous + s.apresBaisse > 1 ? "s" : ""}<small>sur {s.n} suivis{s.mediane !== null ? `, baisse médiane −${p100(s.mediane)}` : ""}</small></td><td data-l="Promotions habituelles">{c.bestMonths.map((m) => MONTHS[m - 1]).join(", ")}</td></tr>)}</tbody></table></div>{NOTE_MOIS}</aside>);
}
// Chapeau du guide calculé quand le titre pose une question chiffrée (« Soldes ou Black Friday ») : la réponse et le chiffre dès la première phrase.
export function chapeau(g: Guide): string | null {
  if (g.bloc !== "bf" || LANGUE !== "fr" || PAYS !== "BE") return null;
  const b = bilans()[0]; if (!b?.ok) return null;
  const avant = `au Black Friday ${b.an}, ${pct(b.moins, b.n)} % des ${b.n} produits mesurés étaient moins chers que leur plus bas des trois mois précédents`;
  if (!b.apres) return `D’après nos relevés, ${avant} ; la comparaison avec les soldes se complète à chaque relevé.`;
  const k = pct(b.apres.plus, b.apres.n), hiver = sales(b.an + 1)[0];
  if (b.apres.jusqua < hiver.to) return `Verdict provisoire, avant la fin des soldes d’hiver (${le(hiver.from)} – ${le(hiver.to)}) : ${avant}, et ${k} % sont repassés plus bas depuis (relevés jusqu’au ${le(b.apres.jusqua)}).`;
  return `${k < 50 ? "Plutôt au Black Friday" : "Plutôt après le Black Friday"} : ${avant}, et ${k < 50 ? "seuls " : ""}${k} % sont repassés plus bas ensuite (relevés jusqu’au ${le(b.apres.jusqua)}).`;
}
