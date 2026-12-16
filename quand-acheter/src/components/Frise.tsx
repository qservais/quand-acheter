// Frise des soldes : périodes à l'échelle (période d'attente, soldes…), repères datés et « Aujourd’hui ». Rendu serveur, sans JavaScript.
// Toutes les dates viennent des pages (lib/events, lib/soldes-fr) : la frise suit chaque édition.
const MOIS = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });
const court = (d: string) => MOIS.format(new Date(d)).replace(/^1 /, "1er ");
const jour = (d: string) => Date.parse(d) / 864e5;
export type Etape = { nom: string; from: string; to: string; ton: "attente" | "soldes" | "neutre" };
// Une étape vide ou à l'envers (dates simulées, fin de période) est ignorée : jamais de largeur négative.
export default function Frise({ etapes: toutes, reperes = [], label, auj = new Date() }: { etapes: Etape[]; reperes?: { d: string; nom: string }[]; label: string; auj?: Date }) {
  const etapes = toutes.filter((e) => e.to >= e.from); if (!etapes.length) return null;
  const a = jour(etapes[0].from), b = jour(etapes.at(-1)!.to) + 1, w = (x: number) => `${((x - a) / (b - a)) * 100}%`, t = auj.toISOString().slice(0, 10), ici = jour(t);
  return (<figure className="frise" aria-label={label}>
    <div className="frise-bar">{etapes.map((e) => <div key={e.from} className={`frise-${e.ton}`} style={{ width: w(jour(e.to) + 1 - jour(e.from) + a) }}><b>{e.nom}</b><span>{court(e.from)} – {court(e.to)}</span></div>)}
      {ici >= a && ici < b && <i className={`frise-ici${(ici - a) / (b - a) < 0.1 ? " deb" : (ici - a) / (b - a) > 0.9 ? " fin" : ""}`} style={{ left: w(ici) }}><span>Aujourd’hui</span></i>}</div>
    {reperes.filter((r) => jour(r.d) >= a && jour(r.d) < b).length > 0 && <ol className="frise-rep">{reperes.filter((r) => jour(r.d) >= a && jour(r.d) < b).map((r) => <li key={r.nom} className={(jour(r.d) - a) / (b - a) > 0.55 ? "fin" : undefined} style={{ left: w(jour(r.d)) }}><time dateTime={r.d}>{court(r.d)}</time> {r.nom}</li>)}</ol>}
    <figcaption>{label}</figcaption></figure>);
}
