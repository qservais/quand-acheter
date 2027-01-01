// Prochaines sorties d'un jeu de cartes (ou de tous) : dates de l'éditeur, source citée, et les fiches suivies qui portent le nom du set.
import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import { MONTHS, byCategory, inStock, meta, rond, withVerdict } from "@/lib/data";
import { SITE_URL } from "../../../config/site.mjs";
import { crumbs, date, ldJson } from "@/lib/market";
import { LANGUE } from "@/lib/langue";
import { anAchat } from "@/lib/events";
import { coherent, page as share } from "@/lib/share";
import { debut, jeux, LANGUES, quand, quandIso, rayonDe, RACINE, TYPES, verifieLe, ensembleOk, type Jeu, type Ligne } from "@/lib/tcg-sorties";
import "./sorties.css";
const fr = () => (LANGUE as string) !== "nl";
const hote = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const mois = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
export function metaJeu(j: Jeu) {
  const n = j.officiels[0], an = anAchat();
  const description = n ? `${j.officiels.length} sorties ${j.nom} annoncées par l’éditeur, la prochaine le ${quand(n)} (${n.nom}). Chaque date renvoie à sa source officielle ; vérifié le ${date(j.verifie)}.`
    : `Aucune date officielle à venir pour ${j.nom} au ${date(j.verifie)}. Les dernières sorties, leurs dates et les prix du jour en Belgique.`;
  return coherent({ ...share({ title: `Prochaines sorties ${j.nom} : ${j.quoi} ${an}`, description, path: j.path, img: `rayon-${j.cat}` }), robots: { index: j.ok, follow: true } });
}
export function metaEnsemble() {
  const l = jeux().filter((j) => j.officiels.length), an = anAchat();
  return coherent({ ...share({ title: `Prochaines sorties des cartes à collectionner ${an} : dates officielles`, description: `Les prochaines extensions et boosters ${l.map((j) => j.nom).join(", ")} : dates annoncées par chaque éditeur, source citée, vérifiées le ${date(verifieLe())}.`, path: RACINE, img: "calendrier" }), robots: { index: ensembleOk(), follow: true } });
}
// Une sortie : date (à sa précision), nom, type, langue de la version datée, statut et source ; puis les fiches suivies du même set.
function Sortie({ s, jeu }: { s: Ligne; jeu?: string }) {
  const iso = quandIso(s), vendu = s.fiches.filter((f) => f.stock);
  return <li className={s.statut === "officiel" ? "ts-s" : "ts-s ts-conf"}>
    <p className="ts-d">{iso ? <time dateTime={iso}>{quand(s)}</time> : <span>{quand(s)}</span>}</p>
    <div className="ts-c">
      <h3>{jeu && <small>{jeu}</small>}{s.nom}{s.code && <span className="ts-code"> [{s.code}]</span>}</h3>
      <p className="ts-m"><span>{TYPES[s.type.split(" ")[0]] ?? "Extension"}</span><span>{LANGUES[s.langue] ?? LANGUES.en}</span>
        <b className={s.statut === "officiel" ? "ts-ok" : "ts-ac"}>{s.statut === "officiel" ? "Date officielle" : "À confirmer"}</b></p>
      {fr() && s.note && <p className="ts-n">{s.note}</p>}
      <p className="ts-src">Source : <a href={s.source} rel="noopener" target="_blank">{hote(s.source)}</a></p>
      {s.fiches.length > 0 && <p className="ts-f">{vendu.length ? <>Suivi chez nous : {vendu.slice(0, 3).map((f, i) => <span key={f.p.id}>{i > 0 && ", "}<a href={`/produit/${f.p.slug}/`}>{f.p.name}</a> {rond(f.prix)}</span>)}{vendu.length > 3 && <> et {vendu.length - 3} autre{vendu.length > 4 ? "s" : ""}</>}</>
        : <>Suivi chez nous, pas en stock aujourd’hui : <a href={`/produit/${s.fiches[0].p.slug}/`}>{s.fiches[0].p.name}</a></>}</p>}
    </div>
  </li>;
}
export function PageJeu({ j }: { j: Jeu }) {
  const c = rayonDe(j), an = anAchat(), autres = jeux().filter((x) => x !== j);
  const st = j.rayon ? byCategory(j.cat).map(withVerdict).filter(inStock) : [], min = st.length ? Math.min(...st.map((p) => p.v.current)) : 0;
  const n = j.officiels[0], jour = meta().lastRun?.slice(0, 10);
  const lignes = j.avenir.map((s) => `${s.nom}, ${quand(s)}${s.statut === "officiel" ? "" : " (à confirmer)"}`);
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Prochaines sorties", RACINE], [j.nom]),
      ...(lignes.length ? [{ "@context": "https://schema.org", "@type": "ItemList", name: `Prochaines sorties ${j.nom}`, numberOfItems: lignes.length, itemListElement: lignes.map((name, i) => ({ "@type": "ListItem", position: i + 1, name })) }] : [])]) }} />
    <Ariane l={[["Prochaines sorties", RACINE]]} />
    <h1 className="h-ic"><Icon id={j.cat} className="ic-xl" /><span>Nouvelle extension {j.nom} : les prochaines sorties</span></h1>
    <p className="lead ts-lead">{n ? <>Prochaine date annoncée par l’éditeur : <b>{quand(n)}</b>, {n.nom}.</> : <>Aucune date officielle à venir pour le moment.</>} Les dates des produits scellés {j.nom} ({j.quoi}) viennent du site de l’éditeur, avec un lien vers la page citée. Vérifié le {date(j.verifie)}.</p>
    <section aria-labelledby="ts-avenir"><h2 id="ts-avenir">Prochaines sorties {j.nom} en {an}</h2>
      {j.avenir.length ? <ol className="ts-l">{j.avenir.map((s) => <Sortie key={s.nom + s.source} s={s} />)}</ol> : <p>Aucune sortie annoncée pour le moment.</p>}</section>
    {j.dernieres.length > 0 && <section aria-labelledby="ts-dernieres"><h2 id="ts-dernieres">Dernières sorties {j.nom}</h2>
      <ol className="ts-l">{j.dernieres.map((s) => <Sortie key={s.nom + s.source} s={s} />)}</ol></section>}
    <section aria-labelledby="ts-quand"><h2 id="ts-quand">Quand acheter des cartes {j.nom} ?</h2>
      <p>Les mois les plus favorables sont en général {mois(c.bestMonths)}. {c.why}</p>
      {j.rayon ? <p>{st.length && jour ? <>Au {date(jour)}, {st.length} produits {j.nom} sont en stock chez les marchands que nous suivons, dès {rond(min)}. </> : null}<a href={`/meilleur-moment-pour-acheter/${j.cat}/`}>Prix du jour du rayon {c.name}</a></p>
        : <p>Nous ne suivons pas encore de produits {j.nom} en stock.</p>}
    </section>
    <section aria-labelledby="ts-methode"><h2 id="ts-methode">D’où viennent ces dates ?</h2>
      <p>Nous reprenons seulement les dates écrites par l’éditeur sur son site ; le lien « Source » mène à la page lue. Une date donnée par un revendeur ou un site de fans reste « à confirmer », ou n’est pas reprise. Quand l’éditeur annonce seulement un mois ou un trimestre, nous n’écrivons pas de jour. La date de la version anglaise peut différer de celle de la version française. Une date peut changer : la page de l’éditeur fait foi.</p></section>
    <h2>Les autres jeux</h2>
    <div className="chips">{autres.map((x) => <a key={x.cat} href={x.path}>{x.nom}</a>)}<a href={RACINE}>Toutes les prochaines sorties</a></div>
  </>;
}
export function PageEnsemble() {
  const l = jeux(), tout = l.flatMap((j) => j.avenir.map((s) => ({ s, j }))).sort((a, b) => debut(a.s).localeCompare(debut(b.s)));
  return <>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Prochaines sorties"]), { "@context": "https://schema.org", "@type": "ItemList", name: "Prochaines sorties des cartes à collectionner", numberOfItems: l.length, itemListElement: l.map((j, i) => ({ "@type": "ListItem", position: i + 1, name: `Prochaines sorties ${j.nom}`, url: SITE_URL + j.path })) }]) }} />
    <Ariane l={[]} />
    <h1>Prochaines sorties des cartes à collectionner</h1>
    <p className="lead ts-lead">Les prochaines extensions, boosters et decks annoncés par chaque éditeur, jeu par jeu. Chaque date renvoie à sa source officielle ; vérifié le {date(verifieLe())}.</p>
    <ul className="ts-jeux">{l.map((j) => { const n = j.officiels[0]; return <li key={j.cat}><a href={j.path}><Icon id={j.cat} className="ts-ic" /><span><b>{j.nom}</b>
      <small>{n ? <>{quand(n)} : {n.nom}</> : "Pas de date officielle à venir"}</small></span></a></li>; })}</ul>
    <section aria-labelledby="ts-tout"><h2 id="ts-tout">Toutes les dates à venir</h2>
      <ol className="ts-l">{tout.map(({ s, j }) => <Sortie key={j.cat + s.nom + s.source} s={s} jeu={j.nom} />)}</ol></section>
  </>;
}
