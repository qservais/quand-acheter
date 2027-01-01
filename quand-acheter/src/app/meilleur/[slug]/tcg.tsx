// Cartes à collectionner par jeu et format (/meilleur/display-pokemon/) ou par extension (/meilleur/pokemon-regne-delta/) : les produits scellés en stock, au prix d’aujourd’hui.
import Listing from "@/components/Listing";
import { meta, MONTHS, rond } from "@/lib/data";
import { facts, price, type Item } from "@/lib/collections";
import { best } from "@/lib/offers";
import { date } from "@/lib/market";
import { coherent, page as share } from "@/lib/share";
import { pagesCoffrets } from "@/lib/coffrets";
import { asiatique, edition, EDITIONS, FORMATS, formatTcg, pagesDuJeu, type PageTcg } from "@/lib/tcg-pages";
const liste = (l: string[]) => l.join(", ").replace(/, ([^,]+)$/, " et $1");
const moinsCher = (l: Item[]) => l.toSorted((a, b) => price(a) - price(b))[0];
const mot = (x: PageTcg) => FORMATS.find((f) => f.id === x.fmt)?.mot ?? "";
export const metaTcg = (x: PageTcg) => {
  const f = facts(x.items), dont = f.low.length ? `, dont ${f.low.length} au plus bas prix connu` : "", n = f.here.length, fm = FORMATS.filter((k) => f.here.some((p) => formatTcg(p) === k.id)).map((k) => k.mot);
  const description = x.fmt ? `${n} ${mot(x)} ${x.jeu.nom} en stock en Belgique, de ${rond(f.min!)} à ${rond(f.max!)}${dont}. Prix du jour comparés entre marchands, édition indiquée quand le nom la donne.`
    : `${n} produits scellés ${x.h1} en stock en Belgique, de ${rond(f.min!)} à ${rond(f.max!)}${dont}${fm.length ? ` : ${liste(fm)}` : ""}. Prix du jour comparés entre marchands.`;
  return coherent({ ...share({ title: x.title, description, path: x.path, img: `meilleur-${x.slug}` }), robots: { index: x.ok, follow: true } });
};
export default function TcgPage({ x }: { x: PageTcg }) {
  const c = x.c, f = facts(x.items), day = meta().lastRun?.slice(0, 10) ?? "", mois = liste(c.bestMonths.map((m) => MONTHS[m - 1]));
  // Les éditions japonaises et chinoises, bien moins chères, à part : le moins cher se compare à édition égale.
  const asie = f.here.filter(asiatique), reste = f.here.filter((p) => !asiatique(p)), bas = moinsCher(reste), basA = moinsCher(asie);
  const quoi = x.fmt ? `${f.here.length} ${mot(x)} ${x.jeu.nom}` : `${f.here.length} produits scellés ${x.h1}`;
  const cher = bas ? `${bas.name}, à ${rond(price(bas))} chez ${best(bas).name}` : "";
  const reponse = `${day ? `Au ${date(day)}, ` : ""}${quoi} sont en stock chez les marchands belges que nous suivons, de ${rond(f.min!)} à ${rond(f.max!)}.`
    + (bas ? asie.length ? ` Le moins cher hors éditions japonaises et chinoises : ${cher}.` : ` Le moins cher : ${cher}.` : "")
    + (asie.length === 1 ? ` Une édition japonaise ou chinoise, à ${rond(price(basA))}.` : asie.length > 1 ? ` Éditions japonaises ou chinoises : ${asie.length}, dès ${rond(price(basA))}.` : "")
    + (f.low.length ? ` Au plus bas prix connu aujourd’hui : ${f.low.length}.` : "");
  // Par édition : seulement quand au moins un nom la donne.
  const eds = [...EDITIONS.map((e) => ({ nom: e.nom, l: f.here.filter((p) => edition(p) === e.id) })), { nom: "Non précisée", l: f.here.filter((p) => !edition(p)) }].filter((e) => e.l.length);
  const autres = pagesDuJeu(x.cat).filter((p) => p !== x), formats = autres.filter((p) => p.fmt), exts = autres.filter((p) => p.ext);
  // Par format (pages d'extension) : le lien vers la page du format quand elle existe.
  const parFormat = x.ext ? FORMATS.map((k) => ({ k, l: f.here.filter((p) => formatTcg(p) === k.id), page: pagesDuJeu(x.cat).find((p) => p.fmt === k.id) })).filter((r) => r.l.length) : [];
  const methode = "Nous ne testons pas les produits ; la page se fonde sur les prix relevés chaque jour chez les marchands belges. Le format (display, coffret, deck, booster), l’extension et l’édition viennent du nom du produit ; l’édition n’est indiquée que quand le nom la donne. Les cartes à l’unité ne sont pas suivies.";
  const faq = [...(bas ? [{ q: `${x.h1} : lequel est le moins cher aujourd’hui ?`, a: asie.length ? `Hors éditions japonaises et chinoises : ${cher}.` : `${cher}.` }] : []),
    ...(asie.length ? [{ q: "Pourquoi les éditions japonaises et chinoises sont-elles moins chères ?", a: "Elles sont imprimées pour d’autres marchés, avec des cartes en japonais ou en chinois, et leurs boosters comptent souvent moins de cartes. Comparez les prix à édition égale." }] : []),
    { q: `Quand acheter ${c.one} ?`, a: `Les mois les plus favorables sont en général ${mois}. ${c.why}` },
    { q: "Comment cette page est-elle faite ?", a: methode }];
  const cf = pagesCoffrets().find((p) => p.type?.id === "cartes");
  const links = [{ title: `Autres formats ${x.jeu.nom}`, list: formats.map((p) => ({ href: p.path, label: p.short })) },
    { title: `Extensions ${x.jeu.nom}`, list: exts.map((p) => ({ href: p.path, label: p.short })) },
    { title: "Voir aussi", list: [{ href: `/meilleur-moment-pour-acheter/${x.cat}/`, label: `${c.name} : tous les produits` }, ...(cf ? [{ href: cf.path, label: "Coffrets de cartes à collectionner" }] : [])] }];
  return <Listing pub={{ cat: x.cat }} h1={x.h1} crumb={[{ href: "/", label: "Accueil" }, { href: `/meilleur-moment-pour-acheter/${x.cat}/`, label: c.name }]} items={x.items} faq={faq} links={links} what={x.fmt ? mot(x) : "produits"}>
    <p className="lead">{reponse}</p>
    {parFormat.length > 1 && <section><h2>Par format</h2><div className="dv-wrap" tabIndex={0} role="group" aria-label="Par format"><table className="dv"><thead><tr><th scope="col">Format</th><th scope="col">En stock</th><th scope="col">Dès</th></tr></thead><tbody>
      {parFormat.map((r) => <tr key={r.k.id}><th scope="row">{r.page ? <a href={r.page.path}>{r.k.court}</a> : r.k.court}</th><td>{r.l.length}</td><td>{rond(price(moinsCher(r.l)))}</td></tr>)}</tbody></table></div></section>}
    {eds.length > 1 && <section><h2>Par édition</h2><div className="dv-wrap" tabIndex={0} role="group" aria-label="Par édition"><table className="dv"><thead><tr><th scope="col">Édition</th><th scope="col">En stock</th><th scope="col">La moins chère</th></tr></thead><tbody>
      {eds.map((e) => { const p = moinsCher(e.l); return <tr key={e.nom}><th scope="row">{e.nom}</th><td>{e.l.length}</td><td><a href={`/produit/${p.slug}/`}>{p.name}</a> : {rond(price(p))}</td></tr>; })}</tbody></table></div>
      <p className="muted">L’édition n’est indiquée que quand le nom du produit la donne. Comparez les prix à édition égale.</p></section>}
    <p className="muted">{methode}</p>
    <h2>{x.fmt ? `Les ${f.here.length} ${mot(x)} ${x.jeu.nom} en stock` : `Les ${f.here.length} produits ${x.h1} en stock`}</h2>
  </Listing>;
}
