// Cycle de l'année (silos TV et Apple) : les 12 mois, le mois en cours, les phases habituelles sous leurs mois et des repères datés.
// Rendu serveur, sans script. Les phases sont générales (config/tv-cycle.mjs, config/apple-cycle.mjs) ; les repères viennent des relevés ou des dates calculées.
// Abréviations sans ambiguïté (juin, juil.).
const MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
// À l'étroit (téléphone, colonne d'un guide), les phases passent en liste sous les mois, avec leur période en toutes lettres,
// et les mois se réduisent à leur initiale (le nom entier reste lu par les lecteurs d'écran).
const NOMS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
export type Phase = { mois: number[]; nom: string; texte: string; vente?: boolean; bas?: boolean };
export type Repere = { texte: string; rumeur?: boolean };
export default function CycleAnnee({ phases, reperes = [], label, auj = new Date() }: { phases: Phase[]; reperes?: Repere[]; label: string; auj?: Date }) {
  const m0 = auj.getUTCMonth() + 1;
  return (<figure className="cy" aria-label={label}>
    <ol className="cy-g" role="list">{MOIS.map((m, i) => <li key={m} className={`cy-m${i + 1 === m0 ? " now" : ""}`} aria-current={i + 1 === m0 ? "date" : undefined}><span className="sr">{NOMS[i]}</span><span className="cy-ab" aria-hidden="true">{m}</span><span className="cy-ini" aria-hidden="true">{NOMS[i][0].toUpperCase()}</span></li>)}
      {phases.map((p) => <li key={`${p.nom}-${p.mois[0]}`} className={`cy-ph${p.vente ? " vente" : ""}${p.bas ? " r3" : ""}`} style={{ gridColumn: `${Math.min(...p.mois)} / ${Math.max(...p.mois) + 1}` }}><b>{p.nom}</b><small className="cy-quand">{NOMS[Math.min(...p.mois) - 1]}{p.mois.length > 1 ? ` à ${NOMS[Math.max(...p.mois) - 1]}` : ""}</small><span>{p.texte}</span></li>)}</ol>
    {reperes.length > 0 && <ul className="cy-rep">{reperes.map((r) => <li key={r.texte} className={r.rumeur ? "rum" : undefined}>{r.texte}</li>)}</ul>}
    <figcaption className="muted">{label}</figcaption></figure>);
}
