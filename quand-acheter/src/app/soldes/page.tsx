import VoirMagasin from "@/components/VoirMagasin";
import Ariane from "@/components/Ariane";
import Icon from "@/components/Icon";
import Name from "@/components/Name";
import { best, plusBas } from "@/lib/offers";
import { eur, inStock, live, meta, MONTHS, navCategories, withVerdict } from "@/lib/data";
import { magasins } from "@/lib/magasins";
import { attente, joursJusqua, nextSales, sales } from "@/lib/events";
import { crumbs, date as dateBrute, ldJson } from "@/lib/market";
// « 1er janvier », pas « 1 janvier ».
const date = (d: string) => dateBrute(d).replace(/^1 /, "1er ");
import { page as share } from "@/lib/share";
import { sansMarque } from "@/lib/titres";
import { SITE_NAME } from "../../../config/site.mjs";
import { rayonsSoldes, soldesRayon } from "@/lib/soldes";
import Remises from "@/components/Remises";
import { selection, soldes, soldesChez } from "@/lib/soldes-selection";
import { plage } from "@/lib/soldes-silo";
import SoldesSilo from "@/components/SoldesSilo";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
// « du 2 au 31 janvier » : la période dans le titre, comme dans les recherches (« soldes hiver 2027 belgique »).
const court = (a: string, b: string) => { const m = (d: string) => new Date(d).toLocaleDateString("fr-BE", { month: "long", timeZone: "UTC" }), j = (d: string) => Number(d.slice(8, 10)) === 1 ? "1er" : String(Number(d.slice(8, 10))); return m(a) === m(b) ? `du ${j(a)} au ${j(b)} ${m(b)}` : `du ${j(a)} ${m(a)} au ${j(b)} ${m(b)}`; };
const jour = (d: string) => new Date(d).toLocaleDateString("fr-BE", { weekday: "long", timeZone: "UTC" });
const s = nextSales(), open = new Date().toISOString().slice(0, 10) >= s.from, year = s.from.slice(0, 4);
// Mère du silo (docs/seo/2026-12-16-silo-soldes-calendrier-editorial.md) : « soldes d’hiver <année> Belgique », dates et vraies baisses ;
// le calendrier détaillé (début, fin, règle, éditions suivantes) est sur /soldes/dates/. Été : le titre qui marche, avec ses dates (« 1er-31 juillet »).
// Hiver : « janvier » dans le titre (« soldes janvier 2027 belgique » : 5 des 12 premières recherches de la page), par les dates ; pendant les soldes, les baisses du jour.
const titre = s.from.slice(5, 7) === "01" ? (open ? `Soldes d’hiver ${year} Belgique : les vraies baisses du jour` : `Soldes d’hiver ${year} Belgique (${plage(s.from, s.to)}) : vraies baisses`) : `Soldes Belgique ${year} : dates (${plage(s.from, s.to)}) et baisses du jour`;
// Description courte (moins de 155 signes) : les dates d'abord, puis ce que la page montre en plus.
export const metadata = share({ title: titre, absolute: sansMarque(titre, SITE_NAME), description: `${s.name} ${year} en Belgique ${court(s.from, s.to)} : dates légales, règles, et prix relevés chaque jour pour voir quelles baisses sont réelles.`, path: "/soldes/", img: "soldes" });
export default function Page() { const run = meta().lastRun?.slice(0, 10) ?? "";
  // Tout est recalculé à chaque publication (plusieurs fois par jour) : compte à rebours, période d'attente, prochaines soldes.
  // Les plus fortes vraies baisses de tous les rayons (mêmes chiffres que les pages /soldes/<rayon>/), deux par rayon au plus : la page mère avait les visites mais rien à acheter.
  // Pendant les soldes : Coolblue d'abord (le plus grand catalogue soldé de nos partenaires), puis les autres magasins. Rien n'est listé à la main (lib/soldes-selection).
  const cb = soldesChez("coolblue"), choix = cb.length >= 3 ? selection(cb, 12) : [], pris = new Set(choix.map((x) => x.p.id));
  const autres = selection(soldes().filter((x) => !pris.has(x.p.id) && (!choix.length || x.chez !== "coolblue")), 12);
  const parRayon = new Map<string, number>(), fortes = rayonsSoldes().flatMap((c) => soldesRayon(c.slug).baisses).filter((x) => x.off >= 0.05 && x.p.image && !pris.has(x.p.id)).sort((a, b) => Number(b.complet) - Number(a.complet) || b.off - a.off).filter((x) => { const k = (parRayon.get(x.p.category) ?? 0) + 1; parRayon.set(x.p.category, k); return k <= 2; }).slice(0, 12);
  const blocFortes = autres.length >= 3 ? <Remises l={autres} titre={choix.length ? "Aussi en baisse dans les autres magasins" : "Les plus fortes vraies baisses du jour"} lead={choix.length ? 0 : 2} ensemble />
    : !choix.length && fortes.length >= 3 && <Remises l={fortes} titre={open ? "Les plus fortes vraies baisses du jour" : "Déjà sous leur plus bas des 30 jours"} lead={2} />;
  const avant = joursJusqua(s.from), reste = joursJusqua(s.to) + 1, at = attente(s), long = (d: string) => `${jour(d)} ${date(d)}`;
  const autre = [...sales(Number(year)), ...sales(Number(year) + 1)].find((x) => x.from > s.from)!, autreAn = autre.from.slice(0, 4);
  const etat = open ? (reste <= 1 ? "Dernier jour aujourd’hui." : `En cours : encore ${reste} jours, jusqu’au ${long(s.to)}.`)
    : avant === 1 ? `Demain, ${long(s.from)}, jusqu’au ${date(s.to)}.` : avant <= 60 ? `Dans ${avant} jours : du ${long(s.from)} au ${long(s.to)}.` : `Du ${long(s.from)} au ${long(s.to)}.`;
  // Réponse directe à « quand commencent les soldes » (la question la plus tapée), avec la raison quand ils commencent la veille.
  const veille = /-(01-02|06-30)$/.test(s.from), lendemain = new Date(Date.parse(s.from) + 864e5).toISOString().slice(0, 10);
  const reponse = `Les ${s.name.toLowerCase()} ${year} en Belgique commencent le ${long(s.from)} et se terminent le ${long(s.to)}.`;
  const n = open ? reste : avant;
  // Attendre les soldes ou acheter maintenant : les meilleurs mois de chaque grand rayon (config/categories.mjs).
  const mois = Number(s.from.slice(5, 7)), ici = new Date().getUTCMonth() + 1, liste = (l: number[]) => l.map((m) => MONTHS[m - 1]).join(", ");
  const conseils = rayonsSoldes().slice(0, 20).map((c) => ({ c, bon: c.bestMonths.includes(mois), now: c.bestMonths.includes(ici), proche: [...c.bestMonths].sort((x, y) => ((x - ici + 12) % 12) - ((y - ici + 12) % 12))[0] }));
  // Les magasins où nos relevés voient de vraies promos aujourd'hui (page de chaque magasin).
  const chez = magasins().filter((m) => m.ok && m.baisses.length > 0).sort((a, b) => b.baisses.length - a.baisses.length).slice(0, 12);
  const essentiel: [string, string][] = [[`${s.name} ${year}`, `du ${long(s.from)} au ${long(s.to)} inclus.`],
    ["Pré-soldes", `du ${date(at.from)} au ${date(at.to)}, les magasins de vêtements, de chaussures et de maroquinerie ne peuvent pas annoncer de réductions.`],
    ["Prix barré", "le prix « avant » affiché doit être le plus bas pratiqué pendant les 30 jours qui précèdent la réduction."],
    ["High-tech et électroménager", "peu de vraies soldes : comparez avec le plus bas prix connu, ci-dessous, relevé chaque jour."],
    [`${autre.name} ${autreAn}`, `du ${long(autre.from)} au ${long(autre.to)}.`]];
  const silo = LANGUE === "fr" && PAYS === "BE";
  const faq = [{ q: `Quand commencent les ${s.name.toLowerCase()} ${year} en Belgique ?`, a: `Le ${long(s.from)}. Ils durent jusqu’au ${long(s.to)} inclus.` },
    // Silo (français, Belgique) : ces trois questions ont leur page, /soldes/dates/ et /soldes/periode-d-attente/, liées plus bas.
    ...(silo ? [] : [{ q: "Quand commencent les soldes en Belgique ?", a: "La loi fixe leurs dates : du 3 au 31 janvier et du 1er au 31 juillet. Si le premier jour tombe un dimanche, les soldes commencent la veille." },
    { q: `Quand commencent et se terminent les ${autre.name.toLowerCase()} ${autreAn} ?`, a: `Du ${long(autre.from)} au ${long(autre.to)} inclus.` },
    { q: "Qu’est-ce que la période d’attente avant les soldes ?", a: `C’est le mois qui précède les soldes, cette fois du ${date(at.from)} au ${date(at.to)}. Les magasins de vêtements, de chaussures et de maroquinerie ne peuvent alors ni annoncer de réductions ni distribuer de bons de réduction, sauf pendant une braderie locale de quatre jours au plus.` }]),
    { q: "Un magasin peut-il solder n’importe quel produit ?", a: "Non. Le produit doit avoir été proposé à la vente pendant au moins 30 jours avant les soldes et être encore en stock à leur début." },
    { q: "Le high-tech est-il soldé ?", a: "Les soldes concernent surtout la mode. En high-tech, les baisses visent plutôt les fins de série : comparez avec le plus bas prix connu." }];
  const rows = navCategories.map((c) => ({ c, l: live().map(withVerdict).filter((p) => p.category === c.slug && inStock(p) && new Set(p.history.map((h) => h.d)).size >= 3).sort((a, b) => b.history.length - a.history.length).slice(0, 5) })).filter((x) => x.l.length >= 2);
  // Tableau des prix : les dix premières lignes visibles, la suite repliée dans la page (plusieurs centaines de lignes : 108 000 px de haut sur téléphone, FAQ et dates hors d'atteinte).
  // Plus bas connu : jamais au-dessus du prix du jour (lib/offers, plusBas).
  const VISIBLES = 10, tous = rows.flatMap(({ l }) => l);
  const tableau = (l: typeof tous, label: string) => <div className="qa-wrap" tabIndex={0} role="group" aria-label={label}><table className="qa-table sd-t qa-et"><thead><tr><th scope="col">Produit</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas connu</th></tr></thead><tbody>{l.map((p) => { const pb = plusBas(p), o = best(p); return <tr key={p.id}><th scope="row"><a href={`/produit/${p.slug}/`}><Name name={p.name} /></a></th><td data-l="Aujourd’hui"><b>{eur(o.price)}</b>{!o.own && <small>{o.name}</small>}</td><td data-l="Plus bas connu">{eur(pb.p)}<small>{date(pb.d)}</small></td></tr>; })}</tbody></table></div>;
  return (<><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs([`${s.name} ${year}`]), { "@context": "https://schema.org", "@type": "FAQPage", ...(run ? { dateModified: run } : {}), mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }]) }} />
    <Ariane l={[[`${s.name} ${year}`, "/soldes/"]]} />
    <h1 className="h-ic"><Icon id="soldes" className="ic-xl" /><span>{s.name} {year} en Belgique</span></h1><div className="sd-top"><p className="sd-n"><b>{n}</b><span>{open ? (n === 1 ? "dernier jour des soldes" : "jours de soldes restants") : n === 1 ? "jour avant les soldes" : "jours avant les soldes"}</span></p>
      <p className="lead">{reponse}{veille && ` C’est un jour plus tôt que d’habitude : le ${date(lendemain)} tombe un dimanche.`}{open && ` ${etat}`}</p></div>
    {/* Ce qu’on vient chercher d’abord : les rayons, puis les prix déjà bas. Les dates sont en haut ; les règles, plus bas, avec la question à laquelle elles répondent. */}
    {rayonsSoldes().length > 0 && <nav className="chips sd-r" aria-label="Soldes par rayon">{rayonsSoldes().slice(0, 8).map((c) => <a key={c.slug} href={`/soldes/${c.slug}/`}>{c.name}</a>)}<a href="#remises">Tous les rayons ↓</a></nav>}
    {choix.length > 0 && <Remises l={choix} titre="Soldes Coolblue" lead={2} ensemble />}
    {choix.length > 0 && cb.length > choix.length && <p className="all"><a href={LANGUE === "fr" ? "/soldes/magasins/coolblue/" : "/magasin/coolblue/"}>Voir les {cb.length} produits en baisse chez Coolblue</a></p>}
    {blocFortes}
    {conseils.length > 0 && <><h2>Attendre les soldes ou acheter maintenant ?</h2><p className="stat">Les mois où les prix de chaque rayon sont habituellement les plus bas, selon notre calendrier d’achat.</p>
      <div className="qa-wrap" tabIndex={0} role="group" aria-label="Attendre les soldes ou acheter maintenant"><table className="qa-table sd-c sd-t qa-et"><thead><tr><th scope="col">Rayon</th><th scope="col">Meilleurs mois</th><th scope="col">Notre conseil</th></tr></thead><tbody>
        {conseils.map(({ c, bon, now, proche }) => <tr key={c.slug}><th scope="row"><a href={`/soldes/${c.slug}/`}>{c.name}</a></th><td data-l="Meilleurs mois">{liste(c.bestMonths)}</td><td data-l="Notre conseil" className={!bon && now ? "sd-ok" : undefined}>{bon ? <b>Attendre les soldes</b> : now ? "Acheter maintenant" : `Attendre ${MONTHS[proche - 1]}`}</td></tr>)}</tbody></table></div></>}
    <div className="g-sum sd-v"><h2>Comment vérifier une vraie remise</h2><ul>{essentiel.map(([b, t]) => <li key={b}><b>{b}</b>{"\u00a0"}: {t}</li>)}</ul></div>
    {chez.length > 0 && <><h2>Les vraies promos par magasin</h2><p className="stat">Aujourd’hui, sous le prix habituel du produit.</p><div className="chips">{chez.map((m) => <a key={m.slug} href={m.path}>{m.name} · {m.baisses.length}</a>)}</div></>}
    <h2>{open ? "Le bon prix à viser" : "Les prix avant les soldes"}</h2><p className="stat">Prix du <time dateTime={run}>{date(run)}</time>.</p>
    {tableau(tous.slice(0, VISIBLES), "Prix avant les soldes")}
    {tous.length > VISIBLES && <details className="az"><summary>Voir les {(tous.length - VISIBLES).toLocaleString("fr-BE")} autres produits</summary>{tableau(tous.slice(VISIBLES), "Prix avant les soldes, suite")}</details>}
    {rayonsSoldes().length > 0 && <><h2 id="remises">Les vraies remises par rayon</h2><div className="chips">{rayonsSoldes().slice(0, 12).map((c) => <a key={c.slug} href={`/soldes/${c.slug}/`}>{c.name}</a>)}</div>
      {rayonsSoldes().length > 12 && <details className="az az-c"><summary>Voir les {rayonsSoldes().length - 12} autres rayons</summary><div className="chips">{rayonsSoldes().slice(12).map((c) => <a key={c.slug} href={`/soldes/${c.slug}/`}>{c.name}</a>)}</div></details>}</>}
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{x.q.replace(/ \?/g, " ?")}</summary><p>{x.a}</p></details>)}</section>
    <h2>Les prochaines dates</h2><ul className="dates">{[...sales(Number(year)), ...sales(Number(year) + 1)].filter((x) => x.from >= s.from).slice(0, 4).map((x) => <li key={x.from}><b>{x.name}</b><span>du {date(x.from)} au {date(x.to)}</span></li>)}</ul>
    {silo && <p><a href="/soldes/dates/">Calendrier des soldes, fin des soldes et règle légale</a> ; <a href="/soldes/periode-d-attente/">la période d’attente</a>.</p>}
    <SoldesSilo ici="/soldes/" rayons={false} />
    <section className="sources"><h2>Source</h2><ul role="list"><li><a href="https://economie.fgov.be/fr/themes/ventes/formes-de-vente/ventes-en-soldes" rel="noopener">SPF Économie : ventes en soldes</a></li></ul></section>
    <div className="chips"><a href="/baisses/">Les baisses du jour</a><a href="/cyber-monday/">Cyber Monday</a><a href="/calendrier/">Calendrier des achats</a></div></>); }
