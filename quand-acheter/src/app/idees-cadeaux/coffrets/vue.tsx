// Page de coffrets cadeaux : l'accueil de la section, un budget ou un type. Prix, magasin et verdict : ceux des fiches, relevés le jour même.
import Listing from "@/components/Listing";
import { category, categories, eur, meta, rond } from "@/lib/data";
import { facts, price } from "@/lib/collections";
import { coffrets, pagesCoffrets, type Page } from "@/lib/coffrets";
import { best } from "@/lib/offers";
import { date } from "@/lib/market";
import { pagesTcg } from "@/lib/tcg-pages";
import { coherent, page as share } from "@/lib/share";
export function metaCoffrets(x: Page) {
  const f = facts(x.items), dont = f.low.length ? `, dont ${f.low.length} au plus bas prix connu` : "";
  const description = !f.here.length ? "Aucun coffret en stock dans ce budget aujourd’hui. Les autres budgets et types de coffrets, au prix d’aujourd’hui en Belgique."
    : x.slug ? `${f.here.length} coffrets en stock en Belgique, dès ${eur(f.min!)}${dont}. Prix du jour comparés entre marchands, avec le verdict de chaque fiche.`
    : `${f.here.length} coffrets cadeaux en stock en Belgique, dès ${eur(f.min!)}${dont} : cartes à collectionner, LEGO et jouets, soin, packs console + jeu… Prix du jour comparés entre marchands.`;
  return coherent({ ...share({ title: x.title, description, path: x.path, img: x.slug ? `coffrets-${x.slug}` : "coffrets-cadeaux" }), robots: { index: x.ok, follow: true } });
}
export default function Coffrets({ x }: { x: Page }) {
  const f = facts(x.items), day = meta().lastRun?.slice(0, 10) ?? "", pages = pagesCoffrets(), budgets = pages.filter((p) => p.budget), types = pages.filter((p) => p.type);
  const pct = f.top ? Math.round(f.off(f.top) * 100) : 0;
  const reponse = !f.here.length ? "Aucun coffret en stock dans ce budget aujourd’hui. Les autres budgets sont ci-dessous."
    : `${day ? `Au ${date(day)}, ` : ""}${f.here.length} coffrets sont en stock chez les marchands belges que nous suivons, de ${rond(f.min!)} à ${rond(f.max!)}.`
      + (f.cheap ? ` Le moins cher : ${f.cheap.name}, à ${rond(price(f.cheap))} chez ${best(f.cheap).name}.` : "")
      + (f.top ? ` La plus forte baisse : ${f.top.name}, ${pct} % sous son prix habituel.` : "");
  const methode = "Nous ne testons pas les produits ; la sélection se fonde sur les prix relevés. Ce sont les produits suivis dont le nom indique un coffret, un set cadeau ou un pack : console avec un jeu, appareil photo avec ses films, outil livré en coffret avec sa batterie. Les boîtes de rangement, présentoirs, recharges et calendriers de l’Avent ne sont pas comptés. Le verdict de chaque fiche dit si le prix du jour est bon ou s’il vaut mieux attendre.";
  const faq = [...(f.cheap ? [{ q: "Quel est le coffret le moins cher ?", a: `${f.cheap.name}, à ${rond(price(f.cheap))} chez ${best(f.cheap).name}.` }] : []),
    ...(f.top ? [{ q: "Quel coffret est en vraie promo ?", a: `${f.top.name}, à ${rond(price(f.top))} : ${pct} % sous son prix habituel.` }] : []),
    { q: "Comment cette sélection est-elle faite ?", a: methode }];
  // Rayons du type (cartes Pokémon, Magic…) : pour voir tous les produits, pas seulement les coffrets.
  const rayons = (x.type?.cats ?? []).filter((c) => categories.some((k) => k.slug === c)).map((c) => ({ href: `/meilleur-moment-pour-acheter/${c}/`, label: category(c)!.name }));
  // Cartes : les pages coffrets et ETB de chaque jeu.
  const jeux = x.type?.id === "cartes" ? pagesTcg().filter((p) => p.fmt === "coffret" || p.fmt === "etb").map((p) => ({ href: p.path, label: p.h1 })) : [];
  // L'accueil montre déjà budgets et types en haut de page.
  const links = [...(x.slug ? [{ title: "Par budget", list: budgets.filter((p) => p !== x).map((p) => ({ href: p.path, label: p.short })) },
    { title: "Par type", list: types.filter((p) => p !== x).map((p) => ({ href: p.path, label: p.short })) }] : []),
    ...(rayons.length ? [{ title: "Les rayons", list: rayons }] : []), ...(jeux.length ? [{ title: "Par jeu", list: jeux }] : []),
    { title: "Voir aussi", list: [...(x.slug ? [{ href: coffrets().path, label: "Tous les coffrets cadeaux" }] : []), { href: "/idees-cadeaux/", label: "Idées cadeaux par budget" }, { href: "/baisses/", label: "Les vraies promos du jour" }] }];
  const crumb = [{ href: "/", label: "Accueil" }, { href: "/idees-cadeaux/", label: "Idées cadeaux" }, ...(x.slug ? [{ href: coffrets().path, label: "Coffrets cadeaux" }] : [])];
  // Le résumé chiffré passe sous les produits : les coffrets d'abord.
  return <Listing h1={x.h1} crumb={crumb} items={x.items} faq={faq} links={links} what="coffrets" max={150} apres={<p className="lead ls-apres">{reponse}</p>}>
    {!x.slug && <section className="cof-par" aria-labelledby="coffrets-par"><h2 id="coffrets-par">Par budget et par type</h2>
      <div className="chips">{budgets.map((p) => <a key={p.slug} href={p.path}>{p.short} · {p.items.length}</a>)}</div>
      <div className="chips">{types.map((p) => <a key={p.slug} href={p.path}>{p.short} · {p.items.length}</a>)}</div></section>}
  </Listing>;
}
