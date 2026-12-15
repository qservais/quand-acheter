import type { Case } from "./Defil";
import "./banniere.css";
import "./case-grille.css";
// Case grand format glissée dans la grille d'un rayon, à la place de deux produits : offre partenaire (lien sponsorisé, clic compté)
// ou baisse du moment. Pas de classe .product : le tri et les filtres (Sort) l'ignorent, et elle disparaît dès qu'un tri est choisi.
const eur = (v: number) => v.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
// Test de trois présentations d'une offre à coupons. Le serveur rend les trois ; un script choisit la variante du visiteur
// (tirée une fois, gardée dans localStorage) ; sans script, A. Chaque lien compte ses clics sous grille-<marchand>-<variante>.
function Test({ x, n }: { x: Case; n: number }) {
  const t = x.test!, m = (x.ext ?? "").toLowerCase(), cle = `ab-${m}`, b = t.produits && t.produits.length >= 3;
  const lien = (v: string) => ({ href: x.href, rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `grille-${m}-${v}`, "data-n": n });
  const tickets = <span className="ab-tk">{t.coupons.map(([v, s]) => <span key={v} className="ab-t"><b>{v}</b><small>{s}</small></span>)}</span>;
  return (<aside className="cg ab" aria-label="Offre partenaire" data-v="A" data-ab={cle} data-b={b ? "1" : undefined}>
    <a className="ab-a" {...lien("A")}><span className="ab-hd"><span className="ab-lg"><img src={t.logo} alt={x.ext} width={132} height={36} loading="lazy" /></span><small>Partenaire · {t.fin}</small></span>
      <strong>{t.titre}</strong>{tickets}<span className="ab-go">{x.bouton}</span></a>
    {b && <a className="ab-b" {...lien("B")}><span className="ab-hd"><img src={t.icone} alt="" width={44} height={44} loading="lazy" /><span className="ab-nm"><span className="ab-n1">Noël chez {x.ext}</span><span className="ab-n2">{x.titre}</span></span></span>
      <span className="ab-ps">{t.produits!.map((p) => <span key={p.i} className="ab-p"><img src={p.i} alt="" width={96} height={96} loading="lazy" /><small>{p.n}</small><b>{eur(p.p)}</b></span>)}</span><span className="ab-go">{x.bouton}</span></a>}
    <a className="ab-c" {...lien("C")}><span className="ab-hd"><img src={t.logo} alt={x.ext} width={110} height={30} loading="lazy" /><small>{t.fin}</small></span>
      <span className="ab-in"><strong>{t.titre}</strong>{t.coupons.map(([v, s]) => <span key={v} className="ab-r"><b>{v}</b><span>{s}</span><em>Coupon</em></span>)}<span className="ab-go">{x.bouton} ↗</span></span></a>
    <script dangerouslySetInnerHTML={{ __html: `(function(e){try{var k=e.dataset.ab,v=localStorage.getItem(k);var l=e.dataset.b?"ABC":"AC";if(!v||l.indexOf(v)<0){v=l[Math.floor(Math.random()*l.length)];localStorage.setItem(k,v)}e.dataset.v=v}catch(_){}})(document.currentScript.parentNode)` }} />
  </aside>);
}
export default function CaseGrille({ x, n }: { x: Case; n: number }) {
  if (x.test) return <Test x={x} n={n} />;
  return (<aside className="cg" aria-label={x.ext ? "Offre partenaire" : "Baisse du moment"}>
    <a className={`cg-a${x.ext ? " cg-o" : ""}`} href={x.href} {...(x.ext ? { rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `grille-${n}` } : {})}>
      <span className="bn-fond" aria-hidden="true"><i /><i /><i /></span>
      <span className="cg-txt">
        <small className="cg-e">{x.etiquette}</small>
        <b className="cg-g">{x.gauche}</b><small className="cg-s">{x.sous}</small>
        <strong className="cg-t">{x.titre}</strong>
        {typeof x.bas === "string" ? <span className="cg-d">{x.bas}</span> : x.bas}
        <span className="cg-go">{x.bouton}</span>
      </span>
      <span className="cg-img"><img src={x.image} alt="" width={320} height={320} loading="lazy" decoding="async" /></span>
    </a>
  </aside>);
}
