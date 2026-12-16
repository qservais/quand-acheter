import Courbe30 from "@/components/Courbe30";
import Facts from "@/components/Facts";
import { MONTHS } from "@/lib/data";
import { sales } from "@/lib/events";
import { bilans, pct, resume } from "@/lib/black-friday";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { rayonsSoldes, suivis } from "@/lib/soldes";
import { decembreJanvier, DJ_MIN, exemples, le, stats30, statsSite, type Stats30 } from "@/lib/soldes-silo";
// Données des articles reliés au silo soldes (src/lib/guides.ts, champ « bloc ») : chiffres calculés à chaque publication, jamais écrits dans le texte.
// Pages belges en français seulement (comme src/components/SoldesSilo.tsx).
const p100 = (x: number) => `${Math.round(x * 100)} %`;
export type Bloc = "decembre" | "courbe" | "bf" | "quoi";
// Chiffres propres à une liste de produits (rayon, magasin, tout le site) : lib/soldes-silo, stats30.
export function Chiffres30({ s }: { s: Stats30 }) {
  const n = (x: number) => x.toLocaleString("fr-BE");
  return <Facts items={[{ l: "Produits suivis depuis 14 jours", v: n(s.n) }, { l: "Au plus bas des 30 jours", v: `${n(s.auPlusBas)} (${s.n ? Math.round((s.auPlusBas / s.n) * 100) : 0} %)` }, { l: "Au moins 1 % dessous", v: n(s.sous) }, ...(s.mediane !== null ? [{ l: "Baisse médiane", v: `−${p100(s.mediane)}` }] : []), ...(s.meilleure ? [{ l: "Meilleure baisse", v: `−${p100(s.meilleure.off)}` }] : [])]} />;
}
export const ChiffresSite = () => <Chiffres30 s={statsSite()} />;
export default function BlocSoldes({ id }: { id: Bloc }) {
  if (LANGUE !== "fr" || PAYS !== "BE") return null;
  if (id === "courbe") { const e = exemples(); return (<aside className="g-mid" aria-label="Exemple réel"><h2>Un exemple réel, relevé chaque jour</h2>
    {e.vraie && <Courbe30 r={e.vraie} titre="La ligne verte est le prix de référence légal :" />}{e.fausse && <Courbe30 r={e.fausse} titre="Hausse puis baisse, une fausse bonne affaire :" />}<ChiffresSite />
    <p className="all"><a href="/soldes/vraies-promos/">Les vraies promos du jour</a></p></aside>); }
  if (id === "bf") { const b = bilans()[0]; if (!b) return null; return (<aside className="g-mid" aria-label="Nos relevés"><h2>Black Friday {b.an} : ce que nos relevés ont mesuré</h2><p>{resume(b)}</p>
    {b.apres ? <Facts items={[{ l: "Mesurés après le Cyber Monday", v: b.apres.n }, { l: "Repassés sous leur prix du Black Friday", v: `${b.apres.plus} (${pct(b.apres.plus, b.apres.n)} %)` }, { l: "Relevés jusqu’au", v: le(b.apres.jusqua) }]} />
      : <p className="stat">Pas encore assez de produits mesurés après le Cyber Monday pour comparer avec les soldes : ce bloc se complète à chaque relevé, jusqu’à la fin des soldes d’hiver {b.an + 1}.</p>}
    <p className="all"><a href={`/black-friday/`}>Le Black Friday et ses magasins</a></p></aside>); }
  if (id === "decembre") { const d = decembreJanvier(), r = rayonsSoldes().map((c) => ({ c, s: stats30(suivis(c.slug)) })).filter((x) => x.s.n >= 8).sort((a, b) => b.s.auPlusBas / b.s.n - a.s.auPlusBas / a.s.n).slice(0, 12);
    return (<aside className="g-mid" aria-label="Nos relevés"><h2>Décembre contre janvier, d’après nos relevés</h2>
      {d.ok ? <Facts items={[{ l: `Produits relevés en décembre ${Number(d.edition.from.slice(0, 4)) - 1} et pendant les soldes`, v: d.n }, { l: "Moins chers pendant les soldes", v: `${d.moins} (${pct(d.moins, d.n)} %)` }, { l: "Écart médian", v: `${d.mediane! < 0 ? "−" : "+"}${p100(Math.abs(d.mediane!))}` }]} />
        : <p>{d.n ? `Nos relevés quotidiens ne couvrent que ${d.n} produit${d.n > 1 ? "s" : ""}` : "Nos relevés quotidiens ne couvrent encore aucun produit"} à la fois en décembre {Number(d.edition.from.slice(0, 4)) - 1} et pendant les {d.edition.name.toLowerCase()} {d.edition.from.slice(0, 4)} : trop peu (moins de {DJ_MIN}) pour un chiffre honnête. La comparaison s’affichera ici après les {d.edition.name.toLowerCase()} {Number(d.edition.from.slice(0, 4)) + 1} ({le(sales(Number(d.edition.from.slice(0, 4)) + 1)[0].from)} – {le(sales(Number(d.edition.from.slice(0, 4)) + 1)[0].to)}). En attendant, voici où en sont les prix aujourd’hui.</p>}
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Prix du jour par rayon"><table className="qa-table sd-c sd-t"><thead><tr><th scope="col">Rayon</th><th scope="col">Au plus bas des 30 jours</th><th scope="col">Meilleurs mois</th></tr></thead><tbody>
        {r.map(({ c, s }) => <tr key={c.slug}><th scope="row"><a href={`/soldes/${c.slug}/`}>{c.name}</a></th><td>{Math.round((s.auPlusBas / s.n) * 100)} %<small>{s.auPlusBas} sur {s.n}</small></td><td className={c.bestMonths.includes(1) ? "sd-ok" : undefined}>{c.bestMonths.map((m) => MONTHS[m - 1]).join(", ")}</td></tr>)}</tbody></table></div></aside>); }
  const l = rayonsSoldes(), oui = l.filter((c) => c.bestMonths.includes(1)), non = l.filter((c) => !c.bestMonths.includes(1));
  return (<aside className="g-mid" aria-label="Par rayon"><h2>Par rayon : janvier ou un autre mois</h2>
    <Facts items={[{ l: "Rayons où janvier est un bon mois", v: oui.length }, { l: "Rayons à acheter un autre mois", v: non.length }]} />
    <div className="qa-wrap" tabIndex={0} role="group" aria-label="Meilleurs mois par rayon"><table className="qa-table sd-c sd-t"><thead><tr><th scope="col">Rayon</th><th scope="col">Meilleurs mois</th><th scope="col">Pendant les soldes</th></tr></thead><tbody>
      {[...oui, ...non].map((c) => <tr key={c.slug}><th scope="row"><a href={`/soldes/${c.slug}/`}>{c.name}</a></th><td>{c.bestMonths.map((m) => MONTHS[m - 1]).join(", ")}</td><td className={c.bestMonths.includes(1) ? "sd-ok" : "sd-mt"}>{c.bestMonths.includes(1) ? "Bon moment" : "Attendre ou comparer"}</td></tr>)}</tbody></table></div></aside>);
}
