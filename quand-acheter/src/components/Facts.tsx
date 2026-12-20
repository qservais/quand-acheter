// Chiffres clés : un chiffre, son nom.
export default function Facts({ items }: { items: { l: string; v: React.ReactNode }[] }) {
  return <div className="facts-w" tabIndex={0} role="group" aria-label="Chiffres clés"><dl className="facts">{items.map((x) => <div key={x.l}><dt>{x.l}</dt><dd>{typeof x.v === "number" ? x.v.toLocaleString("fr-BE") : x.v}</dd></div>)}</dl></div>;
}
