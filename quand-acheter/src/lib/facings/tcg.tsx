import Icon from "@/components/Icon";
import { byCategory, category, inStock, rond, withVerdict, type Category } from "@/lib/data";
import { pagesDuJeu } from "@/lib/tcg-pages";
import { jour } from "@/lib/when";
import type { Facing, P } from "./types";
// Cartes à collectionner (TCG) : un habillage propre aux jeux de cartes. En tête, un bandeau holographique qui passe d'un jeu à l'autre,
// sur la carte le format du produit scellé (booster, display, coffret, deck), et un reflet « foil » au survol (facing-tcg.css).
export const JEUX = ["cartes-pokemon", "cartes-magic", "cartes-lorcana", "cartes-yu-gi-oh", "cartes-dragon-ball", "cartes-one-piece", "cartes-star-wars"];
// Format d'un produit scellé, d'après son nom (le premier qui convient) : un display avant un booster, un deck avant un coffret.
const FORMATS = [
  ["display", "Display", /display|booster ?box|boîte de boosters|\b(18|24|36) ?(boosters?|packs?)\b/i],
  ["deck", "Deck", /deck|starter|structure/i],
  ["coffret", "Coffret", /elite trainer|\betb\b|coffret|collection|\btins?\b|pok[ée] ?box|gift ?set|bundle|trove|premium|\bbox\b|boîte/i],
  ["booster", "Booster", /booster|blister|\bpack\b/i],
] as const;
export const format = (name: string) => FORMATS.find(([, , r]) => r.test(name)) ?? null;
const nomCourt = (c: Category) => c.name.replace(/^Cartes /, "");
// Titre du rayon : les formats que l'on cherche (« display pokémon », « coffret ETB »), le « quand acheter » reste dans la description et la section du bas.
const mots = (c: Category) => c.slug === "cartes-pokemon" ? "boosters, displays et coffrets ETB" : "boosters, displays et coffrets";
// Bandeau du rayon : les jeux suivis en onglets, puis trois repères du rayon ouvert.
function Haut({ c, ps }: { c: Category; ps: P[] }) {
  const jeux = JEUX.map((s) => ({ s, c: category(s)!, n: byCategory(s).length })).filter((x) => x.n > 0);
  // Pas de prix « dès » par format : les éditions japonaises et chinoises, bien moins chères, fausseraient la comparaison.
  const st = ps.filter(inStock), bas = st.filter((p) => p.v.current <= p.v.minAll * 1.005).length;
  // « Au plus bas » n'a de sens qu'après deux semaines de relevés ; avant, la date de début du suivi.
  const debut = ps.map((p) => p.history[0].d).sort()[0], neuf = Date.now() - Date.parse(debut) < 14 * 864e5;
  // Les pages du jeu par format (display, ETB…) puis par extension, quand elles existent.
  const fp = pagesDuJeu(c.slug);
  return (<section className="tcg-haut" aria-label="Jeux de cartes suivis">
    <nav className="tcg-jeux" aria-label="Jeux de cartes">{jeux.map((x) => <a key={x.s} href={`/meilleur-moment-pour-acheter/${x.s}/`} aria-current={x.s === c.slug ? "page" : undefined}><Icon id={x.s} /><span>{nomCourt(x.c)}</span><small>{x.n}</small></a>)}</nav>
    <dl className="tcg-k">
      <div><dt>Produits scellés suivis</dt><dd>{ps.length}</dd></div>
      <div><dt>En stock</dt><dd>{st.length}</dd></div>
      {neuf ? <div><dt>Prix relevés depuis le</dt><dd>{jour(debut)}</dd></div> : bas > 0 && <div><dt>Au plus bas relevé</dt><dd>{bas}</dd></div>}
    </dl>
    {fp.length > 0 && <nav className="tcg-f" aria-label="Par format et par extension">{fp.map((p) => <a key={p.slug} href={p.path}>{p.short}<small>{p.items.length}</small></a>)}</nav>}
  </section>);
}
export const tcg: Facing = {
  id: "tcg",
  cats: JEUX,
  h1: (c) => `${c.name} : ${mots(c)}`,
  meta: (c) => {
    const st = byCategory(c.slug).filter(inStock).map(withVerdict); if (!st.length) return null;
    return { title: `${c.name} : ${mots(c)} au prix d’aujourd’hui en Belgique`, description: `Boosters, displays, coffrets et decks ${nomCourt(c)} scellés : ${st.length} produits en stock en Belgique, dès ${rond(Math.min(...st.map((p) => p.v.current)))}. Prix du jour comparés à leur plus bas relevé, et quand acheter ${c.one}.` };
  },
  lead: () => <>Boosters, displays, coffrets et decks scellés : le prix relevé chaque jour, comparé à son plus bas. Les cartes à l’unité, classeurs et lots au hasard sont écartés.</>,
  reperes: () => [{ id: "format", nom: "Format", opts: FORMATS.map(([v, l]) => ({ v, l, t: (name: string) => format(name)?.[0] === v })) }],
  carte: (p) => { const f = format(p.name); return f ? { puce: <span className={`tcg-fmt tcg-${f[0]}`}>{f[1]}</span> } : null; },
  Haut,
  habille: true,
};
