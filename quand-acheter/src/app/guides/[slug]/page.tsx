import { estTv } from "@/lib/tv-silo";
import { pouces } from "@/lib/facings/tech/lire";
import { offreFiable, propres } from "@/lib/prix-fiable";
import { best, offers } from "@/lib/offers";
import VoirMagasin from "@/components/VoirMagasin";
import { Fragment } from "react";
import BonASavoir from "@/components/BonASavoir";
import EspacePub from "@/components/EspacePub";
import Facts from "@/components/Facts";
import BlocSoldes, { chapeau } from "@/components/BlocSoldes";
import { guideOk } from "@/lib/guides-silos";
import { BlocGuideSilo } from "@/components/BlocSilos";
import QuandSilo from "@/components/QuandSilo";
import SoldesSilo from "@/components/SoldesSilo";
import { EcouteursGuide } from "@/components/EcouteursSilo";
import { GUIDE as GUIDE_ECOUTEURS } from "@/lib/ecouteurs-silo";
import { kind, slugify } from "@/lib/collections";
import { duels } from "@/lib/versus";
import { fromFamily } from "@/lib/models";
import { FAMILIES } from "../../../../config/families.mjs";
import { families, type Family } from "@/lib/families";
import { SILO } from "@/lib/consoles-silo";
import { indexee } from "@/lib/indexee";
import { coherent, page as share } from "@/lib/share";
import { notFound } from "next/navigation";
import { GUIDES } from "@/lib/guides";
import ProductCard from "@/components/ProductCard";
import { deals, offreBaisse } from "@/lib/deals";
import { populaire } from "@/lib/populaires";
import { off } from "@/lib/collections";
import { navCategories, byCategory, category, inStock, withVerdict, rond, meta, eur } from "@/lib/data";
import { crumbs, ldJson } from "@/lib/market";
import { LANGUE } from "@/lib/langue";
import { SITE_NAME, SITE_URL } from "../../../../config/site.mjs";
// Tableau des gammes : même prudence que les pages « Quand acheter ». Le prix d’entrée est une offre fiable (lib/prix-fiable), neuve, et pas l’annonce isolée
// d’un vendeur tiers de bol ; le plus bas est celui de nos propres relevés sur ces mêmes fiches. Sans cela : « TV OLED dès 174 € », « iPad dès 104,99 € ».
const USAGE = /traces d.utilisation|refurb|reconditionn|occasion|seconde? ?(main|chance)/i;
// Famille de téléviseurs : seulement les téléviseurs (une diagonale dans le nom), pas le support mural rangé dans la même famille.
const prixGamme = (f: Family, l0: Parameters<typeof best>[0][]) => { const l = estTv(f) ? l0.filter((p) => p.category === "televiseurs" && pouces(p.name, "televiseurs") != null) : l0, fi = l.filter((p) => offreFiable(p) && !USAGE.test(p.name)), multi = fi.filter((p) => offers(p).length > 1 || best(p).id !== "bol"), pool = (multi.length ? multi : fi).toSorted((a, b) => best(a).price - best(b).price);
  const bas = pool.flatMap((p) => propres(p).map((h) => h.p)); return { des: pool.length ? { slug: pool[0].slug, prix: best(pool[0]).price } : null, bas: bas.length ? Math.min(...bas, best(pool[0]).price) : null }; };
export const dynamicParams = false;
export const generateStaticParams = () => GUIDES.map((g) => ({ slug: g.slug }));
const get = (s: string) => GUIDES.find((g) => g.slug === s);
// « L’essentiel » : les points écrits pour le guide, sinon chaque partie résumée par sa première phrase.
// Un point « Titre : texte » met le titre en gras, quand il est court.
const DP = (LANGUE as string) === "nl" ? ": " : "\u00a0: ";
// Première phrase d'une section, en minuscule après « titre : » ; un nom propre (marque, magasin, fête) garde sa majuscule (« Apple a présenté… »).
const PROPRE = /^(Apple|Samsung|Sony|Nintendo|Microsoft|Google|Xiaomi|Huawei|LG|TCL|Philips|Panasonic|Bose|Dyson|Lego|Coolblue|Bol|Amazon|Black|Cyber|Prime|Noël|Pâques|Belgique|France|Europe)\b/u;
const phrase = (t: string) => { const f = t.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? t; return /^\p{Lu}[\p{Ll}’]/u.test(f) && !PROPRE.test(f) ? f[0].toLowerCase() + f.slice(1) : f; };
const coupe = (t: string): [string, string] => { const m = t.match(/^(.{2,48}?)\s?:\s(.+)$/); return m ? [m[1], m[2]] : ["", t]; };
const points = (g: NonNullable<ReturnType<typeof get>>): [string, string][] => g.resume?.map(coupe) ?? g.sections.map((s) => [s.h, phrase(s.p[0])]);
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const g = get((await params).slug); if (!g) return {};
  // Guide du silo TV sans données suffisantes (lib/guides-silos, guideOk) : en ligne, hors index et hors plan du site.
  // La version Markdown du guide (/md/guides/<slug>.md) est annoncée aux assistants par <link rel="alternate" type="text/markdown">.
  const m = share({ title: g.title, description: g.description, path: `/guides/${g.slug}/`, img: `guide-${g.slug}` });
  return coherent({ ...m, alternates: { ...m.alternates, types: { "text/markdown": `/md/guides/${g.slug}.md` } }, ...(guideOk(g) ? {} : { robots: { index: false, follow: true } }) });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const g = get((await params).slug); if (!g) notFound();
  const sum = points(g), pub = g.published;
  const ld = { "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, abstract: sum.map(([b, t]) => b ? b + DP + t : t).join(" "), dateModified: g.updated, ...(pub ? { datePublished: pub } : {}), inLanguage: "fr-BE", mainEntityOfPage: `${SITE_URL}/guides/${g.slug}/`, articleSection: g.topic, image: { "@type": "ImageObject", url: `${SITE_URL}/partage/guide-${g.slug}.png`, width: 1200, height: 630 }, author: { "@type": "Organization", name: SITE_NAME, url: `${SITE_URL}/` }, publisher: { "@id": `${SITE_URL}/#org` }, reviewedBy: { "@id": `${SITE_URL}/#org` }, publishingPrinciples: `${SITE_URL}/methodologie/` };
  const c = g.cat ? category(g.cat) : undefined, here = c ? byCategory(c.slug).filter((p) => inStock(p) && p.image).map(withVerdict) : [], prices = here.map((p) => p.v.current).sort((a, b) => a - b);
  // « Mis à jour » reste la date du texte (et dateModified aussi) : seuls les prix du guide changent à chaque relevé, on l'écrit à part.
  const prixDu = c && here.length > 1 ? meta().lastRun?.slice(0, 10) : undefined;
  // Au milieu du guide, avec parcimonie : 3 vraies baisses du jour, du rayon du guide (ou de tout le site pour un guide général).
  const mid = (c ? deals.filter((x) => x.p.category === c.slug) : deals).slice(0, 3), pris = new Set(mid.map((x) => x.p.id));
  // Les gammes du guide au prix d’aujourd’hui (robots pâtissiers…) : seules les gammes publiées (3 produits au moins) apparaissent.
  const gammes = (g.familles ?? []).flatMap((s) => { const f = (FAMILIES as unknown as Family[]).find((x) => x.slug === s), m = f && fromFamily(f); return f && m ? [{ f, m }] : []; });
  // Fiches montrées : celles des gammes du guide d’abord, puis les plus regardées du rayon, les vraies baisses, les mieux suivies.
  // Sans tri, c’étaient les quatre premières du rayon par ordre alphabétique (un accessoire de hotte sous un guide TV).
  const deGamme = new Set(gammes.flatMap(({ m }) => m.list.map((p) => p.id))), rang = (p: (typeof here)[number]) => [Number(deGamme.has(p.id)), Number(populaire(p)), off(p), p.history.length];
  const seen = new Set<string>(), picks = here.filter((p) => !pris.has(p.id)).toSorted((a, b) => { const x = rang(a), y = rang(b); for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return y[i] - x[i]; return 0; }).filter((p) => { const k = p.name.split(" ").slice(0, 3).join(" "); return !seen.has(k) && !!seen.add(k); }).slice(0, 4);
  // Guide sans rayon propre : les rayons dont il parle (champ « rayons »), pour ne pas finir sur la liste de tous les rayons.
  const rayons = (g.rayons ?? []).flatMap((s) => category(s) ?? []);
  // Titre en forme de question sans FAQ écrite : la question (titre) et sa réponse (chapeau) sont déjà sur la page.
  const faq = g.questions?.length ? g.questions : /\?\s*$/.test(g.title) ? [{ q: g.title, r: g.answer }] : [];
  // Les suivants du même thème d'abord : chaque guide reçoit ainsi des liens.
  const at = GUIDES.indexOf(g), turn = [...GUIDES.slice(at + 1), ...GUIDES.slice(0, at)], peer = turn.filter((x) => x.topic === g.topic), kin = turn.filter((x) => g.cat && x.cat === g.cat);
  // Nos relevés : mois où chaque produit du rayon a touché son plus bas prix connu (le plus récent en cas d’égalité).
  // Seulement avec au moins 10 produits relevés pendant 10 mois différents ou plus : un historique ancien mais troué (3 ou 4 mois relevés) désigne les mois les mieux suivis, pas les moins chers.
  const vieux = here.filter((p) => new Set(p.history.map((h) => h.d.slice(0, 7))).size >= 10), basMois = new Map<number, number>();
  for (const p of vieux) { const lo = Math.min(...p.history.map((h) => h.p)), d = p.history.findLast((h) => h.p === lo)!.d; const m = Number(d.slice(5, 7)); basMois.set(m, (basMois.get(m) ?? 0) + 1); }
  const topMois = vieux.length >= 10 ? [...basMois].sort((a, b) => b[1] - a[1]).slice(0, 3) : [];
  const nomMois = (m: number) => new Date(Date.UTC(2026, m - 1, 15)).toLocaleDateString((LANGUE as string) === "nl" ? "nl-BE" : "fr-BE", { month: "long", timeZone: "UTC" });
  // Espace publicitaire (336 × 280, 300 × 250 sur téléphone) après la 5e partie, sinon la dernière ; loin de « Bon à savoir » (2e) et des baisses (3e) : après les parties d’un guide court.
  const iPub = g.sections.length > 4 ? 4 : g.sections.length - 1 >= 3 ? g.sections.length - 1 : -1;
  // Liens seulement vers des guides ouverts aux moteurs (lib/guides-silos, guideOk).
  const near = [...new Set([...kin.slice(0, 2), ...peer, ...kin, ...turn])].filter(guideOk).slice(0, 4);
  // Une baisse que le guide montre déjà (« En baisse en ce moment », prix du rayon) ne revient pas dans l’espace.
  const pubGuide = <EspacePub page="guide" cat={g.cat ?? undefined} exclure={[...mid.map((x) => x.p.id), ...picks.map((p) => p.id)]} />;
  return (<article className="guide"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(["Guides", "/guides/"], [g.title]), ld, ...(faq.length ? [{ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.r } })) }] : [])]) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href="/guides/">Guides</a></nav><h1>{g.title}</h1><p className="muted">Mis à jour le <time dateTime={g.updated}>{new Date(g.updated).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}</time>{prixDu && <>, prix des fiches relevés le <time dateTime={prixDu}>{new Date(prixDu).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" })}</time></>}</p><p className="lead">{chapeau(g) ?? g.answer}</p>
    {/* Chemin d’achat dès le premier écran : le rayon du guide, ou les rayons dont il parle. */}
    {/* Plusieurs rayons : une ligne de pastilles sous un seul libellé, au lieu de trois gros boutons noirs empilés avant « L'essentiel ». */}
    {!c && rayons.length > 1 && <p className="g-go-n"><span>Prix du jour</span>{rayons.map((x) => <a key={x.slug} href={`/meilleur-moment-pour-acheter/${x.slug}/`}>{x.name}</a>)}</p>}
    {(c || rayons.length === 1) && <p className="all g-go">{(c ? [c] : rayons).map((x) => <a key={x.slug} className="btn" href={`/meilleur-moment-pour-acheter/${x.slug}/`}>Voir les prix du jour : {x.name.toLowerCase()}</a>)}</p>}
    {/* Guide sans rayon (droits, sécurité, promos) : un chemin d’achat quand même, vers les baisses vérifiées du jour, ou vers les soldes pour les guides du silo soldes. */}
    {!c && rayons.length === 0 && <p className="all g-go">{g.bloc ? <a className="btn" href="/soldes/">Les prix avant les soldes</a> : <a className="btn" href="/baisses/">Les vraies promos du jour</a>}</p>}
    <div className="g-sum"><h2>L’essentiel</h2><ul>{sum.map(([b, t]) => <li key={t}>{b && <><b>{b}</b>{DP}</>}{t}</li>)}</ul>{g.sections.length > 1 && <nav aria-label="Sommaire"><span>Dans ce guide</span>{g.sections.map((s) => <a key={s.h} href={`#${slugify(s.h)}`}>{s.h}</a>)}</nav>}</div>
    {g.sections.map((s, i) => <Fragment key={s.h}><section id={slugify(s.h)}><h2>{s.h}</h2>{s.p.map((t) => <p key={t}>{t}</p>)}</section>
      {/* Articles du silo soldes : leurs chiffres (calculés à chaque publication) après la première partie. */}
      {i === 0 && g.bloc && <BlocSoldes id={g.bloc} />}
      {/* Les gammes dont parle le guide, au prix du jour, dès la première partie (avant : tout en bas, et seulement à partir de deux gammes). */}
      {i === 0 && gammes.length > 0 && <aside className="g-mid" aria-label="Les gammes au prix d’aujourd’hui"><h2>Les gammes au prix d’aujourd’hui</h2><div className="qa-wrap" tabIndex={0} role="group" aria-label="Les gammes au prix d’aujourd’hui"><table className="qa-table"><thead><tr><th scope="col">Gamme</th><th scope="col">Dès aujourd’hui</th><th scope="col">Plus bas relevé</th></tr></thead><tbody>{gammes.map(({ f, m }) => <tr key={f.slug}><th scope="row"><a href={`/quand-acheter/${f.slug}/`}>{f.name}</a></th><td>{prixGamme(f, m.list).des ? <a href={`/produit/${prixGamme(f, m.list).des!.slug}/`}>{eur(prixGamme(f, m.list).des!.prix)}</a> : "Indisponible"}</td><td>{prixGamme(f, m.list).bas ? eur(prixGamme(f, m.list).bas!) : "–"}</td></tr>)}</tbody></table></div></aside>}
      {i === 0 && g.donnees && <BlocGuideSilo id={g.donnees} />}
      {i === 0 && g.slug === GUIDE_ECOUTEURS && <EcouteursGuide />}
      {i === Math.min(1, g.sections.length - 1) && <div className="bas-g"><BonASavoir page="guide" guide={g.slug} rayon={g.cat ?? undefined} /></div>}
      {i === Math.min(2, g.sections.length - 1) && mid.length >= 2 && <aside className="g-mid" aria-label="En baisse en ce moment"><h2>En baisse en ce moment</h2><div className="products">{mid.map((x) => <div key={x.p.id} className="deal"><ProductCard type={!c} p={x.p} /><p><b>−{Math.round(offreBaisse(x).off * 100)} %</b> sous son prix habituel ({eur(x.d.median)})</p><VoirMagasin p={x.p} zone="guide" /></div>)}</div></aside>}
      {i === iPub && pubGuide}</Fragment>)}
    {iPub < 0 && pubGuide}
    {/* Questions telles qu’on les tape dans Google (Search Console, recherches de 4 mots ou plus) : la réponse en première ligne. */}
    {(g.questions?.length ?? 0) > 0 && <section id="questions" className="g-faq"><h2>Questions fréquentes</h2>{g.questions!.map((x) => <Fragment key={x.q}><h3>{x.q}</h3><p>{x.r}</p></Fragment>)}</section>}
    {g.sources.length > 0 && <section className="sources"><h2>Sources</h2><ul role="list">{g.sources.map((s) => <li key={s.url}><a href={s.url} rel="noopener">{s.name}</a></li>)}</ul></section>}
        {c && picks.length > 1 && <div className="g-buy"><h2>{c.name} : les prix du moment</h2><Facts items={[{ l: "En stock", v: here.length }, { l: "Prix", v: <>{rond(prices[0])} à {rond(prices.at(-1)!)}</> }, { l: "La moitié à moins de", v: rond(prices[Math.floor(prices.length / 2)]) }]} /><div className="products">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</div><p className="all"><a className="btn" href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Tous les produits : {c.name.toLowerCase()}</a></p></div>}
    {c && topMois.length > 1 && <section className="g-bas"><h2>Ce que montrent nos relevés</h2><p>Sur les {vieux.length} produits de ce rayon dont le prix est relevé sur dix mois ou plus, voici les mois où ils ont atteint leur prix le plus bas connu :</p><ul>{topMois.map(([m, n]) => <li key={m}><b>{nomMois(m)}</b>{DP}{n > 1 ? `${n} produits` : "1 produit"}</li>)}</ul><p className="muted">Un mois récent peut ressortir simplement parce que les prix y sont mieux suivis. <a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Le calendrier du rayon</a> explique les périodes favorables.</p></section>}
    {c && <><h2>Par budget et par modèle</h2><div className="chips">{kind("budget").filter((x) => x.cat === c.slug).map((x) => <a key={x.slug} href={x.path}>{x.h1}</a>)}{duels().filter((d) => d.a.cat === c.slug).slice(0, 6).map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}{/* Silo consoles : les filles indexées, avec leur requête pour ancre (lib/consoles-silo). */}{families.filter((x) => x.cat === c.slug && SILO.includes(x.slug) && indexee(x)).map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}<a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one}</a></div></>}
    {/* Lien vers la méthode : d’où viennent les prix et le verdict cités dans le guide. */}
    {c && <p className="muted">Comment les prix de ce guide sont relevés et jugés : <a href="/methodologie/">notre méthode</a>.</p>}
    {g.bloc && <SoldesSilo ici={`/guides/${g.slug}/`} rayons={false} />}
    {g.silo && <QuandSilo silo={g.silo} ici={`/guides/${g.slug}/`} />}
    <h2>À lire aussi</h2><div className="gl two">{near.map((x) => <a key={x.slug} href={`/guides/${x.slug}/`}><span><b>{x.title}</b><small>{x.description}</small></span></a>)}</div>
    {!c && <><h2>Par catégorie</h2><div className="chips">{[...rayons, ...navCategories.filter((x) => !rayons.includes(x))].slice(0, 12).map((x) => <a key={x.slug} href={`/meilleur-moment-pour-acheter/${x.slug}/`}>{x.name}</a>)}<a href="/produits/">Tous les rayons</a></div></>}
  </article>);
}
