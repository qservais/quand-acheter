import type { Case } from "./Defil";
import "./banniere.css";
import "./case-grille.css";
// Case grand format glissée dans la grille d'un rayon, à la place de deux produits : offre partenaire (lien sponsorisé, clic compté)
// ou baisse du moment. Pas de classe .product : le tri et les filtres (Sort) l'ignorent, et elle disparaît dès qu'un tri est choisi.
const eur = (v: number) => v.toLocaleString("fr-BE", { style: "currency", currency: "EUR" });
// Test de trois publicités pour une offre à coupons. Le serveur rend les trois ; un script choisit la variante du visiteur
// (tirée une fois, gardée dans localStorage) ; sans script, A. Chaque lien compte ses clics sous grille-<marchand>-<variante>.
// A vitrine (photos de produits du marchand), B deal du jour (un produit en stock chez lui, coupon déduit ; seulement s'il y en a un),
// C coupons géants.
function Test({ x, n }: { x: Case; n: number }) {
  const t = x.test!, m = (x.ext ?? "").toLowerCase(), cle = `ab-${m}`;
  const deal = t.produits?.[0], remise = deal ? [...t.paliers].reverse().find(([seuil]) => deal.p >= seuil)?.[1] : undefined;
  const lien = (v: string) => ({ href: x.href, rel: "sponsored nofollow noopener", target: "_blank", "data-m": x.ext, "data-z": `grille-${m}-${v.toLowerCase()}`, "data-n": n });
  const logo = <span className="ab-lg"><img src={t.logo} alt={x.ext} width={132} height={36} loading="lazy" /></span>;
  const titre = (s: string) => <strong className="ab-ti">{s}<span>.</span></strong>;
  return (<aside className="cg ab" aria-label="Offre partenaire" data-v="A" data-ab={cle} data-b={deal && remise ? "1" : undefined}>
    <a className="ab-a" {...lien("A")}><span className="ab-tx">{logo}{titre(t.a[0])}<span className="ab-so">{t.a[1]}</span><span className="ab-tag">{t.a[2]}</span></span>
      <span className="ab-sol" aria-hidden="true" />{t.vitrine.map((i) => <img key={i} className="ab-pv" src={i} alt="" width={240} height={240} loading="lazy" />)}<span className="ab-dc">› {t.a[3]}</span></a>
    {deal && remise && <a className="ab-b" {...lien("B")}><span className="ab-tx">{logo}{titre(t.b[0])}<span className="ab-so">{t.b[1].replace("{0}", String(remise))}</span>
      <span className="ab-nm">{deal.n}</span><span className="ab-mn">{t.b[3]}</span><span className="ab-go">{t.b[2]}</span></span>
      <span className="ab-sc"><img src={deal.i} alt="" width={300} height={300} loading="lazy" /><span className="ab-bu"><s>{eur(deal.p)}</s><b>{eur(deal.p - remise)}</b></span></span></a>}
    <a className="ab-c" {...lien("C")}><span className="ab-tx">{logo}{titre(t.c[0])}<span className="ab-so">{t.c[1]}</span></span>
      <span className="ab-tk">{t.coupons.map(([v, s]) => <span key={v} className="ab-t"><b>{v}</b><small>{s}</small></span>)}</span>
      <span className="ab-pd"><span className="ab-go">{t.c[3]}</span><span className="ab-tag">{t.c[2]}</span></span></a>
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
