import { Fragment } from "react";

/** Fil d’Ariane visible, le pendant du BreadcrumbList JSON-LD (crumbs() dans lib/market). */
export default function Ariane({ l }: { l: [string, string][] }) {
  return <nav className="pp-crumb" aria-label="Fil d’Ariane">{([["Accueil", "/"], ...l] as [string, string][]).map(([n, h], i) => <Fragment key={h}>{i > 0 && <span aria-hidden="true">/</span>}<a href={h}>{n}</a></Fragment>)}</nav>;
}
