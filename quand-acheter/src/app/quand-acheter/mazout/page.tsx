import "../../chart.css";
import "./mazout.css";
import type { Metadata } from "next";
import Icon from "@/components/Icon";
import Facts from "@/components/Facts";
import PriceChart from "@/components/PriceChart";
import { page as share } from "@/lib/share";
import { crumbs, ldJson } from "@/lib/market";
import { category, rond } from "@/lib/data";
import { ADRESSE, litre, mazout } from "@/lib/mazout";
import { PROMOS } from "../../../../config/bannieres.mjs";
import { SITE_NAME, SITE_URL } from "../../../../config/site.mjs";
// « Quand acheter du mazout ? » : le prix maximum officiel du jour (SPF Économie) situé dans l'année écoulée. Aucune prévision.
const date = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
const court = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "numeric", timeZone: "UTC" });
const nb = (t: string) => t.replace(/ ([?!:;])/g, " $1");
const euros = (n: number) => rond(Math.round(n));
// Le tarif officiel, dans la langue du site (traduit avec les textes).
const SPF = "https://economie.fgov.be/fr/themes/energie/prix-de-lenergie/prix-maximum-des-produits/tarif-officiel-des-produits";
export async function generateMetadata(): Promise<Metadata> {
  const m = mazout();
  return share({ title: m ? `Prix du mazout aujourd’hui (${court(m.jour)}) : ${litre(m.prix)}. Acheter ou attendre ?` : "Quand acheter du mazout ? Prix maximum officiel du jour", absolute: true,
    description: m ? `Prix maximum officiel du mazout de chauffage le ${date(m.jour)} : ${litre(m.prix)} (moins de 2 000 L). Plus cher que ${m.sous} % des jours de l’année écoulée. Courbe sur un an, source SPF Économie.` : undefined,
    path: ADRESSE, img: "mazout" });
}
type Promo = { emplacements: string[]; du: string; au: string; lien: string; marchand?: string; etiquette?: string; titre?: string; detail?: string; bouton?: string };
export default function Page() {
  const m = mazout();
  if (!m) return <><h1>Quand acheter du mazout{" "}?</h1><p className="lead">Le prix maximum officiel n’a pas pu être lu. Il sera de retour au prochain relevé.</p></>;
  const avis = m.ton === "good" ? { label: "Bon moment pour commander", p: `Le prix du jour est plus bas que ${m.dessus} % des jours de l’année écoulée. Si vous devez remplir votre cuve dans les prochains mois, c’est un prix favorable.` }
    : m.ton === "wait" ? { label: "Prix élevé", p: `Plus cher que ${m.sous} % des jours de l’année écoulée. Si votre cuve le permet, ne commandez que le nécessaire et suivez la courbe : personne ne sait si le prix va baisser.` }
    : { label: "Prix dans la moyenne de l’année", p: `${m.sous} % des jours de l’année écoulée étaient moins chers, ${m.dessus} % plus chers. Cuve presque vide : commandez ce qu’il vous faut. Sinon, suivez la courbe : personne ne sait si le prix va monter ou baisser.` };
  const change = m.prec ? (m.depuis === m.jour ? `Nouveau prix aujourd’hui. Avant : ${litre(m.prec[1])}.` : `Prix inchangé depuis le ${date(m.depuis)}. Avant : ${litre(m.prec[1])}.`) : "";
  const ecart = m.grand ? m.prix - m.grand : 0, an = m.jour.slice(0, 4), moy = m.annees.map((x) => x[1]), maxi = Math.max(...moy, 0.01);
  const pire = m.annees.length ? m.annees.reduce((a, b) => (b[1] > a[1] ? b : a)) : null, mieux = m.annees.length ? m.annees.reduce((a, b) => (b[1] < a[1] ? b : a)) : null;
  // Emplacement partenaire (config/bannieres.mjs, emplacement « mazout ») : vide tant qu'aucune offre n'y est inscrite.
  const jour = new Date().toISOString().slice(0, 10), partenaire = (PROMOS as Promo[]).find((x) => x.emplacements.includes("mazout") && x.du <= jour && jour <= x.au);
  const voisins = ["chauffages", "poeles", "couvertures-chauffantes"].map((s) => category(s)).filter((c) => !!c);
  const faq = [
    { q: "Quel est le prix du mazout aujourd’hui ?", a: `Le ${date(m.jour)}, le prix maximum officiel du gasoil de chauffage est de ${litre(m.prix)} TVA comprise pour une livraison de moins de 2 000 litres${m.grand ? `, et de ${litre(m.grand)} à partir de 2 000 litres` : ""}. 1 000 litres coûtent donc au plus ${euros(m.prix * 1000)}.` },
    { q: "Faut-il commander son mazout maintenant ou attendre ?", a: `${avis.p} Notre avis situe le prix du jour dans l’année écoulée : ce n’est pas une prévision.` },
    { q: "Le prix maximum est-il le prix que je vais payer ?", a: "Non, c’est un plafond. Le SPF Économie fixe le prix que les vendeurs ne peuvent pas dépasser, et le publie chaque jour. Beaucoup vendent un peu en dessous : demandez plusieurs prix et comparez-les à ce maximum." },
    { q: "Pourquoi le mazout est-il moins cher à partir de 2 000 litres ?", a: `Le prix maximum est fixé à part pour les livraisons de 2 000 litres et plus.${ecart > 0 ? ` Aujourd’hui, la différence est de ${litre(ecart)}, soit ${euros(ecart * 2000)} sur 2 000 litres.` : ""} Une commande groupée avec des voisins permet souvent d’atteindre ce seuil.` },
    { q: "Quel sera le prix du mazout demain ?", a: "Personne ne peut le dire avec certitude. Quand le prix maximum change, le SPF Économie publie le nouveau tarif sur son site. Cette page est mise à jour chaque jour avec le prix officiel." },
    { q: "D’où viennent ces prix ?", a: `Du SPF Économie, qui publie le prix maximum officiel des produits pétroliers, et de Statbel, qui en diffuse l’historique en données ouvertes (licence CC BY 4.0). Dernière lecture : le ${date(m.lu)}.` },
  ];
  const ld = [crumbs(["Quand acheter", "/quand-acheter/"], ["Mazout"]),
    { "@context": "https://schema.org", "@type": "FAQPage", dateModified: m.jour, mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) },
    { "@context": "https://schema.org", "@type": "Dataset", name: "Prix maximum officiel du mazout de chauffage en Belgique", description: `Prix maximum du gasoil de chauffage (H0/H7), TVA comprise, livraison de moins de 2 000 litres et à partir de 2 000 litres, du ${date(m.serie[0][0])} au ${date(m.jour)}.`,
      url: SITE_URL + ADRESSE, dateModified: m.jour, temporalCoverage: `${m.serie[0][0]}/${m.jour}`, inLanguage: "fr-BE", spatialCoverage: "Belgique", isAccessibleForFree: true, license: "https://creativecommons.org/licenses/by/4.0/",
      creator: { "@type": "GovernmentOrganization", name: "SPF Économie", url: "https://economie.fgov.be/" }, isBasedOn: SPF, publisher: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` } }];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/quand-acheter/">Quand acheter</a></nav>
    <h1 className="qa-h1">Quand acheter du mazout{" "}?</h1>
    <p className="lead">Le {date(m.jour)}, le prix maximum officiel du mazout de chauffage est de <b>{litre(m.prix)}</b> TVA comprise (moins de 2 000 litres) : plus cher que {m.sous} % des jours de l’année écoulée.</p>
    <Facts items={[{ l: "Moins de 2 000 L", v: litre(m.prix) }, ...(m.grand ? [{ l: "À partir de 2 000 L", v: litre(m.grand) }] : []), { l: "1 000 litres", v: euros(m.prix * 1000) }, { l: "Prix du", v: <time dateTime={m.jour}>{date(m.jour)}</time> }]} />
    <div className="mz-top">
      <div className={`pp-call ${m.ton}`}>{m.ton !== "mid" && <Icon id={m.ton === "good" ? "acheter" : "attendre"} />}<span>Notre avis</span><strong>{avis.label}</strong><p>{avis.p}</p></div>
      <div className="pp-gauge" role="img" aria-label={`Prix du jour ${litre(m.prix)}, entre ${litre(m.bas[1])} et ${litre(m.haut[1])} sur l’année écoulée`}>
        <div className="bar"><i style={{ left: `clamp(9px, ${Math.min(100, Math.max(0, ((m.prix - m.bas[1]) / (m.haut[1] - m.bas[1] || 1)) * 100))}%, calc(100% - 9px))` }} /></div>
        <span>Plus bas sur un an <b>{litre(m.bas[1])}</b><small>{date(m.bas[0])}</small></span><span>Plus haut sur un an <b>{litre(m.haut[1])}</b><small>{date(m.haut[0])}</small></span></div>
      {change && <p className="stat mz-change">{change} Sur 30 jours : de {litre(m.bas30[1])} à {litre(m.haut30[1])}.</p>}
    </div>
    {partenaire && <aside className="mz-part" aria-label="Partenaire"><a href={partenaire.lien} rel="sponsored nofollow noopener" target="_blank" data-m={partenaire.marchand} data-z="banniere-mazout"><span><small>{partenaire.etiquette ?? "Partenaire"}</small><b>{partenaire.titre}</b>{partenaire.detail && <small>{partenaire.detail}</small>}</span><span className="go" aria-hidden="true">↗</span></a></aside>}
    <section className="pp-sec" aria-labelledby="courbe"><h2 id="courbe">Le prix maximum jour après jour</h2>
      <p className="stat">Prix maximum pour 1 000 litres (livraison de moins de 2 000 litres), TVA comprise, sur les {m.jours} derniers jours.</p>
      <PriceChart history={m.serie.map(([d, p]) => ({ d, p: Math.round(p * 1000), s: 1 }))} merchant="Prix maximum, 1 000 L" id="spf" shops={[]} sans /></section>
    <section aria-labelledby="quantite"><h2 id="quantite">Combien coûte une livraison ?</h2>
      <div className="mz-wrap" tabIndex={0} role="group" aria-label="Prix maximum selon la quantité"><table className="mz-table"><thead><tr><th scope="col">Quantité</th><th scope="col">Prix maximum au litre</th><th scope="col">Total maximum</th></tr></thead>
        <tbody>{[500, 1000, 1500, 2000, 3000].map((q) => { const p = q >= 2000 && m.grand ? m.grand : m.prix; return <tr key={q}><th scope="row">{q.toLocaleString("fr-BE")} litres</th><td>{litre(p)}</td><td><b>{euros(p * q)}</b></td></tr>; })}</tbody></table></div>
      {ecart > 0 && <p className="stat">À partir de 2 000 litres livrés en une fois, le litre coûte au plus {litre(ecart)} de moins. Une commande groupée avec des voisins permet souvent d’y arriver.</p>}</section>
    {m.annees.length > 1 && pire && mieux && <section aria-labelledby="annees"><h2 id="annees">Prix moyen par année</h2>
      <p className="stat">Moins de 2 000 litres, TVA comprise. De {litre(mieux[1])} en {mieux[0]} à {litre(pire[1])} en {pire[0]} : le prix du mazout varie beaucoup d’une année à l’autre.</p>
      <ol className="mz-years">{m.annees.map(([y, v]) => <li key={y}><span>{y === an ? `${y} (depuis janvier)` : y}</span><i aria-hidden="true"><b style={{ width: `${Math.round((v / maxi) * 100)}%` }} /></i><strong>{litre(v)}</strong></li>)}</ol></section>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{nb(x.q)}</summary><p>{x.a}</p></details>)}</section>
    <p className="stat mz-src">Source : <a href={SPF} rel="noopener">SPF Économie, tarif officiel des produits pétroliers</a> et Statbel (be.STAT), licence CC BY 4.0. Gasoil de chauffage (H0/H7), prix maximum TVA comprise. Dernière lecture le {date(m.lu)}.</p>
    <h2>Voir aussi</h2><div className="chips"><a href="/quand-acheter/">Quand acheter quoi</a>{voisins.map((c) => <a key={c.slug} href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one}</a>)}</div>
  </>);
}
