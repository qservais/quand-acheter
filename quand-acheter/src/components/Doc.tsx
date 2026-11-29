// Page de texte : titre à gauche, blocs à droite.
export default function Doc({ title, note, children }: { title: string; note?: React.ReactNode; children: React.ReactNode }) {
  return (<article className="doc"><header><h1>{title}</h1>{note && <p className="muted">{note}</p>}</header><div className="doc-body">{children}</div></article>);
}
