// Chiffres clés : un chiffre, son nom.
export default function Facts({ items }: { items: { l: string; v: React.ReactNode }[] }) {
  return <dl className="facts">{items.map((x) => <div key={x.l}><dt>{x.l}</dt><dd>{x.v}</dd></div>)}</dl>;
}
