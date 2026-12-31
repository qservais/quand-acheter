import { marqueDe } from "@/lib/marque";
import { Fragment } from "react";
import Legende from "@/components/Legende";
import RECETTES from "../../../../data/recettes-liees.json";
import BonASavoir from "@/components/BonASavoir";
import Banniere, { pourGrille } from "@/components/Banniere";
import EspacePub from "@/components/EspacePub";
import CaseGrille from "@/components/CaseGrille";
import Facts from "@/components/Facts";
import { page as share } from "@/lib/share";
import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "../../../../config/site.mjs";
import { kind } from "@/lib/collections";
import { duRayon } from "@/lib/tranches";
import { duels } from "@/lib/versus";
import Icon from "@/components/Icon";
import Sort from "@/components/Sort";
import { notFound } from "next/navigation";
import Remind from "@/components/Remind";
import ProductCard from "@/components/ProductCard";
import { chefs, groupe } from "@/lib/variantes";
import { facing } from "@/lib/facings";
import { univers, UniversHaut } from "@/lib/facings/univers";
import { families } from "@/lib/families";
import { indexee } from "@/lib/indexee";
import { TvCycle, TvVerdict } from "@/components/BlocSilos";
import QuandSilo from "@/components/QuandSilo";
import { guideOk } from "@/lib/guides-silos";
import { GUIDES } from "@/lib/guides";
import { periods, questions, seen } from "@/lib/when";
import { crumbs, date, ldJson, set } from "@/lib/market";
import Name from "@/components/Name";
import { phrase } from "@/lib/score";
import { eur as eurTop } from "@/lib/data";
import { RACINE, RAYONS_CUISINE } from "@/lib/cuisine";
import { inStock, categories, navCategories, category, byCategory, withVerdict, MONTHS, pluriel, rond, groups, meta } from "@/lib/data";
import { auPlusBas, des, offreFiable, suivi } from "@/lib/prix-fiable";
import { enPhrases, reponseRayon, tenir } from "@/lib/reponse-prix";
import { PAYS } from "@/lib/pays-site";
import Ariane from "@/components/Ariane";
import Besoin from "@/components/Besoin";
import { BESOINS, lireBatterie, type Item } from "@/lib/besoin";
import { best, offers } from "@/lib/offers";
import BesoinTout from "@/components/BesoinTout";
import type { ItemT } from "@/lib/besoin-tout";
import { etiquettes } from "@/lib/facings/types";
import { sansMarque, titreQuand } from "@/lib/titres";
import { fine } from "@/lib/typo";
import { joursJusqua, soldesProches } from "@/lib/events";
import { rayonsSoldes } from "@/lib/soldes";
import { jeu, quand } from "@/lib/tcg-sorties";
import { verdictMois } from "@/lib/verdict-mois";
import { MerePc } from "@/components/SiloPcPortables";
import { SmartphonesMere, SmartphonesTete } from "@/components/SmartphonesSilo";
import SiloElectro from "@/components/SiloElectro";
import { EcouteursMere } from "@/components/EcouteursSilo";

export const dynamicParams = false;
export function generateStaticParams() { return categories.map((c) => ({ cat: c.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ cat: string }> }): Promise<Metadata> {
  const c = category((await params).cat); if (!c) return {};
  // Descriptions : 155 signes au plus, par phrases entières (lib/reponse-prix, tenir) ; celle d'un facing est écrite d'un bloc, ses phrases sont gardées dans l'ordre tant qu'elles tiennent.
  const m = facing(c.slug)?.meta?.(c); if (m) return share({ ...m, description: tenir(enPhrases(m.description)), absolute: sansMarque(m.title, SITE_NAME), path: `/meilleur-moment-pour-acheter/${c.slug}/`, img: `rayon-${c.slug}` });
  return share({ title: titreQuand(c, "Meilleurs mois et prix du jour"), absolute: sansMarque(titreQuand(c), SITE_NAME),
    // « dès … » : offres fiables seulement ; « au plus bas » : après une vraie baisse (lib/prix-fiable). Mois : repère habituel, pas une mesure.
    description: (() => { const st = byCategory(c.slug).filter(inStock), min = des(st) ?? 0, bas = st.filter(auPlusBas).length, d = meta().lastRun;
      // Le prix daté d’abord, comme sur « Quand acheter » : après la phrase des mois, il tombait au-delà de la coupe de Google.
      const mois = c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
      return tenir([min && d ? `Prix du ${new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" })} dès ${rond(min)}${bas ? `, ${bas} modèles au plus bas après une baisse` : ""}.` : "",
        [`Mois habituellement favorables pour acheter ${c.one} : ${mois} (repère habituel).`, `Mois habituellement favorables : ${mois} (repère habituel).`], "Baisses déjà vues et prochaines dates."]); })(),
    path: `/meilleur-moment-pour-acheter/${c.slug}/`, img: `rayon-${c.slug}` });
}
export default async function Page({ params }: { params: Promise<{ cat: string }> }) {
  const c = category((await params).cat); if (!c) notFound();
  const ps = byCategory(c.slug).map(withVerdict);
  const order = { good: 0, ok: 1, wait: 2, none: 3 } as const;
  const f = facing(c.slug), rang = f?.rang;
  // Cartes avec photo d'abord (photos Costway bloquées hors de leur site).
  ps.sort(rang ? (a, b) => Number(!a.image) - Number(!b.image) || rang(a) - rang(b) : (a, b) => Number(!a.image) - Number(!b.image) || Number(inStock(b)) - Number(inStock(a)) || order[a.v.tone] - order[b.v.tone]);
  // « En stock » compte les cartes de la grille (un modèle par carte, versions réunies), comme le compteur du tri et le filtre « En stock ».
  // Sans ordre propre au rayon : photo, stock, puis l'avis de la version montrée (« Bon moment d'abord », comme l'annonce le tri).
  const cartes = rang ? chefs(ps, rang) : chefs(ps).toSorted((a, b) => Number(!a.image) - Number(!b.image) || Number(best(b).stock) - Number(best(a).stock) || order[a.v.tone] - order[b.v.tone]), here = ps.filter(inStock), prices = here.map((p) => p.v.current).sort((a, b) => a - b), day = ps.map((p) => p.lastSeen).sort().at(-1)!;
  // Filtres du rayon : seulement ceux qui trient vraiment (au moins trois modèles).
  const faces = (f?.reperes?.(c.slug) ?? []).map((r) => ({ id: r.id, nom: r.nom, opts: r.opts.filter((o) => cartes.filter((p) => o.t(p.name, p)).length >= 3).map(({ v, l }) => ({ v, l })) })).filter((r) => r.opts.length > 1);
  // Habillage : celui du rayon s'il en a un (TCG, LEGO, jouets), sinon celui de son univers.
  // Les rayons de cuisine remontent vers leur univers.
  const fil: [string, string][] = [["Produits", "/produits/"], ...(RAYONS_CUISINE.has(c.slug) ? [["Cuisine", RACINE]] as [string, string][] : [])];
  const hab = f?.habille && f.Haut ? null : univers(c.slug);
  const when = periods(c), drops = seen(ps), faq = day ? questions(c, ps, day) : [];
  // Phrase-réponse sous le titre (lib/reponse-prix, reponseRayon) : d'abord « quand » (les périodes du calendrier du rayon, plus bas dans la page, comme repère habituel),
  // puis la mesure datée de nos relevés : les nombres du bandeau (fiches en stock, au plus bas après une baisse).
  const rep = here.length > 2 && <p className="lead">{reponseRayon({ un: c.one, periodes: when.map((w) => ({ mois: w.month[0].toLowerCase() + w.month.slice(1), nom: w.title })), jour: date(day), enStock: here.length, bas: here.filter(auPlusBas).length, belgique: PAYS === "BE" })} Source : relevés quotidiens de QuandAcheter (<a href="/methodologie/">notre méthode</a>).</p>;
  // Un mois avant les soldes et pendant : lien vers les soldes du rayon (ou la page soldes), recalculé à chaque publication.
  const sp = (() => { const x = soldesProches(); if (!x) return null; const href = rayonsSoldes().some((r) => r.slug === c.slug) ? `/soldes/${c.slug}/` : "/soldes/";
    return { href, texte: joursJusqua(x.from) <= 0 ? `${x.name} en cours` : `${x.name} dès le ${new Date(x.from).toLocaleDateString("fr-BE", { day: "numeric", month: "long", timeZone: "UTC" })}` }; })();
  // « Décrivez votre besoin » : un modèle par carte, en stock seulement.
  const besoin: Item[] = BESOINS[c.slug] ? cartes.filter(inStock).map((p) => { const o = best(p); return { s: p.slug, n: p.name, i: (p.image ?? "").replace("/500x500/", "/300x300/"), p: o.stock ? o.price : p.v.current, m: o.stock ? o.name : "", bas: p.v.tone === "good", ...lireBatterie(p.name) }; }) : [];
  // Exemple de saisie (ph) : un seul critère court (un usage, sinon la marque la plus présente) et un budget, pour tenir dans le champ sur téléphone.
  // Les autres rayons : moteur commun (filtres du rayon, marques, budget, tailles, mots), sur les 200 premières versions en stock.
  // Chaque version compte seule (le 65″ et le 55″ d'une même télé ont chacun leur prix) ; g relie les versions d'un même modèle.
  const tout = BESOINS[c.slug] ? null : (() => {
    const st = here.slice(0, 200), gs = new Map<unknown, number>();
    if (st.length < 3) return null;
    const ok = new Set(faces.flatMap((r) => r.opts.map((o) => `${r.id}:${o.v}`)));
    const items: ItemT[] = st.map((p, r) => { const o = best(p), hi = Math.max(0, ...p.history.map((h) => h.p));
      return { s: p.slug, n: p.name, i: (p.image ?? "").replace("/500x500/", "/300x300/"), p: o.stock ? o.price : p.v.current, m: o.stock ? o.name : "", bas: p.v.tone === "good", b: p.brand ?? "",
        f: f ? etiquettes(f, c.slug, { ...p, id: `${p.id}~seul` }).split(" ").filter((k) => ok.has(k)) : [], d: hi ? Math.round((p.v.current / hi - 1) * 1000) : 0, r,
        g: (() => { const k = groupe(p) ?? p.id; if (!gs.has(k)) gs.set(k, gs.size); return gs.get(k)!; })() }; });
    const n = new Map<string, number>(); for (const i of items) if (i.b) n.set(i.b, (n.get(i.b) ?? 0) + 1);
    const top = [...n].sort((a, b) => b[1] - a[1])[0]?.[0], prix = items.map((i) => i.p).sort((a, b) => a - b), med = prix[Math.floor(prix.length / 2)];
    const budget = med < 20 ? Math.ceil(med / 5) * 5 : med < 200 ? Math.ceil(med / 10) * 10 : Math.ceil(med / 50) * 50;
    const opt = faces.flatMap((r) => r.opts.map((o) => o.l)).find((l) => !/\d/.test(l))?.replace(/^\p{Lu}(?=[^\p{Lu}]*$)/u, (x) => x.toLowerCase());
    const exemples = [faces[0]?.opts[0]?.l, top, `Moins de ${budget} €`, faces[1]?.opts[0]?.l ?? faces[0]?.opts[1]?.l, "Le moins cher possible", "La meilleure affaire du moment"].filter((x): x is string => !!x);
    return { items, faces, marques: [...n.keys()], exemples, ph: `Ex. : ${(opt && opt.length <= 12 && !(top && opt.toLowerCase().includes(top.toLowerCase())) ? opt : top) ?? opt ?? "le moins cher possible"}, moins de ${budget} €` };
  })();
  // Verdict du mois (meilleurs mois du rayon). Les autres mois et la mention « repère habituel » sont déjà dans la phrase-réponse (rep) : ici seulement si elle manque.
  const v = verdictMois(c.bestMonths);
  const ligne = <p className="cat-s rz-v">{v && <em className={v.bon ? undefined : "rz-att"}>{v.texte}</em>}{!rep && (!v || c.bestMonths.length > 1) && <span><small>{v ? "Sur l’année" : "Mois habituellement favorables"}</small> {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1")}</span>}{!rep && v && <small>repère habituel</small>}<a href="#quand">Pourquoi{"\u00a0"}?</a>{sp && <a href={sp.href}>{sp.texte}</a>}</p>;
  // Sous la première rangée de produits : l'accroche du rayon, ses repères visuels (tailles, gabarits) et « Décrivez votre besoin ».
  const suite = <>{f?.lead && <p className={`lead kg-lead fc-lead fc-${f.id}`}>{f.lead(c, ps)}</p>}{f?.Haut && !f.habille && <f.Haut c={c} ps={ps} cartes={cartes} />}{besoin.length > 2 && <Besoin cat={c.slug} items={besoin} />}{tout && <BesoinTout {...tout} />}</>;
  // « Bon moment aujourd'hui » (accord de Quentin, 31/12) : seulement des fiches à prix fiable (offre fraîche, relevée au moins 3 fois) suivies depuis 14 jours au moins
  // (lib/prix-fiable) au plus bas après une vraie baisse (auPlusBas) et en stock dans deux magasins au moins (un vendeur isolé ne suffit pas), bloc absent sous deux fiches. Elles ne reviennent pas juste dessous : dans la grille, elles passent après les huit premières cartes.
  const plancher = (prices[Math.floor(prices.length / 2)] ?? 0) * 0.4; // sous 40 % du prix médian du rayon : le plus souvent un accessoire rangé là (perche à selfie parmi les téléphones)
  const candidats = cartes.filter((p) => p.v.tone === "good" && p.image && offreFiable(p) && suivi(p) && auPlusBas(p) && offers(p).filter((o) => o.stock).length >= 2 && best(p).price >= plancher).map((p) => ({ p, b: 1 - best(p).price / Math.max(...p.history.filter((h) => !h.a).map((h) => h.p)) })).sort((x, y) => y.b - x.b).map((x) => x.p); // la plus forte baisse relevée d'abord
  // Une fiche par marque d'abord, pour ne pas montrer trois versions du même téléphone.
  const parMarque = candidats.filter((p, i) => candidats.findIndex((q) => (marqueDe(q) || q.id) === (marqueDe(p) || p.id)) === i), bons0 = parMarque.slice(0, 3), bons = bons0.length >= 2 ? bons0 : [];
  const grille = bons.length ? (() => { const l = cartes.filter((p) => !bons.includes(p)); return [...l.slice(0, 8), ...bons, ...l.slice(8)]; })() : cartes;
  const premiers = grille.slice(0, 4), reste = grille.slice(4, 240);
  // Premier écran : trois produits complets (prix, magasin, preuve) à côté de la réponse, avant la grille de grandes photos
  // (contre-audit du 31/12/2026 : au pli, des photos sans prix). Ceux que le tri par défaut place en tête et que l'avis juge « bon » ; sinon rien.

  const top3 = bons.length >= 2 ? <aside className="rz-top" aria-labelledby="rz-top-t"><h2 id="rz-top-t">Bon moment aujourd’hui</h2><ul role="list">{bons.map((p) => { const o = best(p); return <li key={p.id}><a href={`/produit/${p.slug}/`}>
    <span className="rz-top-i"><img src={p.image!} srcSet={set(p.image!)} sizes="56px" alt="" width={56} height={56} /></span>
    <span className="rz-top-n"><Name name={p.name} /></span><strong>{eurTop(o.price)}</strong><small>{o.name}{"\u00a0"}· {phrase(p.v, "").replace(/^Prix actuel a/, "a").replace(/\.$/, "")}</small></a></li>; })}</ul></aside> : null;
  // Cases grand format après la 12e et la 36e carte, seulement celles que la grille montre (leurs annonceurs ne reviennent pas ailleurs sur la page).
  const tuiles = pourGrille(c.slug, reste.length >= 32 ? 2 : reste.length >= 8 ? 1 : 0);
  // Espace publicitaire dans la grille, toute la largeur d'une rangée : après 4 cartes sur téléphone, 6 en 3 colonnes, 8 en 4 colonnes (2e rangée).
  // Jamais entre l'en-tête et les produits. Pas d'espace sans au moins une rangée après lui là où le défilement (.bn) suit la grille
  // (deux publicités à la suite) ; rayon de moins de 4 modèles : pas d'espace.
  const pub = (n: number, ecrans: ("o" | "t" | "m")[]) => <EspacePub page="rayon" cat={c.slug} grille={tuiles} n={n} ecrans={ecrans} />;
  return (<>
    {(f?.habille && f.Haut || hab) && ps.length ? <div className={hab ? `fc-tete u-tete u-${hab}-tete rz full` : `fc-tete fc-${f!.id}-tete rz full`}>
      <Ariane l={fil} /><h1 className="h-ic"><Icon id={c.slug} className="ic-xl" /><span>{f?.h1 ? fine(f.h1(c)) : <>Quand acheter {c.one} ?</>}</span></h1>
      <div className={top3 ? "rz-2" : undefined}><div>{ligne}{rep}<SmartphonesTete c={c} />
      {hab ? <UniversHaut ps={ps} /> : f?.Haut && <f.Haut c={c} ps={ps} cartes={cartes} />}</div>{top3}</div>
    </div> : <>
    <Ariane l={fil} /><h1 className="h-ic"><Icon id={c.slug} className="ic-xl" /><span>{f?.h1 ? fine(f.h1(c)) : <>Quand acheter {c.one} ?</>}</span></h1>
    <div className={top3 ? "rz-2" : undefined}><div>{ligne}{rep}<SmartphonesTete c={c} /></div>{top3}</div>
    </>}
    {!ps.length && suite}
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson([crumbs(...fil, [c.name]), { "@context": "https://schema.org", "@type": "FAQPage", dateModified: day, mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) }, { "@context": "https://schema.org", "@type": "ItemList", name: c.name, numberOfItems: Math.min(240, cartes.length), itemListElement: cartes.slice(0, 240).map((p, i) => ({ "@type": "ListItem", position: i + 1, name: p.name, url: `${SITE_URL}/produit/${p.slug}/` })) }]) }} />
    {ps.length ? <div className={`rayon-w${f ? ` fc-${f.id}` : ""}${hab ? ` u-${hab}` : ""}`}><Sort id="rayon" total={cartes.length} tri={typeof f?.tri === "function" ? f.tri(c.slug) : f?.tri ?? (rang ? undefined : "Bon moment d’abord")} reperes={faces} brands={[...new Set(ps.map(marqueDe).filter(Boolean))].sort((a, b) => a.localeCompare(b, "fr"))} /><div id="rayon" className="products edge full">{premiers.map((p, i) => <ProductCard key={p.id} p={p} lead={i < 2} data modele facing={f?.id} />)}<div className="rz-b">{suite}</div>{cartes.length >= 4 && pub(4, ["m"])}{reste.map((p, k) => <Fragment key={p.id}><ProductCard p={p} data modele facing={f?.id} />{k === 1 && cartes.length >= 9 && pub(6, ["t"])}{k === 3 && cartes.length >= 12 && pub(8, ["o", "t"])}{k === 7 && tuiles[0] && <CaseGrille x={tuiles[0]} n={1} />}{k === 31 && tuiles[1] && <CaseGrille x={tuiles[1]} n={2} />}</Fragment>)}</div><div id="rayon-plus" />{cartes.length > 240 && <p className="all"><a className="btn" href={`/produits/?q=${encodeURIComponent(c.one.replace(/^une? /, ""))}`}>Chercher parmi les {ps.length.toLocaleString("fr-BE")} produits</a></p>}</div> : <p className="muted">Les premiers produits arrivent avec le prochain relevé.</p>}
    <Banniere emplacement="rayon" cat={c.slug} grille={tuiles} />
    {cartes.length > 240 && <details className="az"><summary>Tous les modèles suivis ({cartes.length})</summary>
      {Object.entries(grille.slice(240).reduce<Record<string, typeof cartes>>((g, p) => { (g[p.brand || "Autres"] ??= []).push(p); return g; }, {})).sort(([a], [b]) => a.localeCompare(b, "fr")).map(([m, xs]) => <div key={m}><h3>{m}</h3><ul>{xs.map((p) => <li key={p.id}><a href={`/produit/${p.slug}/`}>{p.name}</a></li>)}</ul></div>)}</details>}
    <section id="quand" className="cat-q"><h2>Quel est le meilleur moment pour acheter {c.one}{"\u00a0"}?</h2>
      <p className="lead">Mois habituellement favorables pour acheter des {pluriel(c)} : {c.bestMonths.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1")} (repère habituel). {fine(c.why)}</p>
      <ol className="when" aria-label="Les bons moments">{when.map((w) => <li key={w.month} className={w.on ? "now" : undefined}><Icon id={w.icon} /><small>{w.month}{w.on && ", ce mois-ci"}</small><b>{w.title}</b><span>{fine(w.text)}</span></li>)}</ol>
      {/* Les mesures du rayon TV suivent les mois : en tête, elles repoussaient les produits hors du premier écran du téléphone. */}
      {c.slug === "televiseurs" && <><TvVerdict /><TvCycle /></>}
      {here.length > 2 && <Facts items={[{ l: c.slug === "televiseurs" ? "Modèles en stock, tailles réunies" : "En stock", v: cartes.filter((p) => best(p).stock).length }, { l: "Prix", v: <>{rond(prices[0])} à {rond(prices.at(-1)!)}</> }, { l: "La moitié à moins de", v: rond(prices[Math.floor(prices.length / 2)]) }, { l: "Prix du", v: <time dateTime={day}>{date(day)}</time> }]} />}
      {navCategories.some((x) => x.slug === c.slug) && <Remind id={`rayon-${c.slug}`} months={c.bestMonths} />}
    </section>
    <BonASavoir page="rayon" rayon={c.slug} />
    {c.slug === "ordinateurs-portables" && <MerePc mois={c.bestMonths} />}
    <SmartphonesMere c={c} />
    <SiloElectro cat={c.slug} />
    <EcouteursMere cat={c.slug} />
    {families.some((x) => x.cat === c.slug && indexee(x)) && <><h2>Par modèle</h2><div className="chips">{families.filter((x) => x.cat === c.slug && indexee(x)).map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}</div></>}
    {(kind("budget").some((x) => x.cat === c.slug) || duRayon(c.slug).length > 0) && <><h2>Par budget</h2><div className="chips">{duRayon(c.slug).map((x) => <a key={x.slug} href={x.path}>{fine(x.short)}</a>)}{kind("budget").filter((x) => x.cat === c.slug).map((x) => <a key={x.slug} href={x.path}>{fine(x.short)}</a>)}</div></>}
    {duels().some((d) => d.a.cat === c.slug) && <><h2>Comparer</h2><div className="chips">{duels().filter((d) => d.a.cat === c.slug).slice(0, 14).map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}{/* Au-delà de 14 duels, renvoi vers la liste complète. */}{duels().filter((d) => d.a.cat === c.slug).length > 14 && <a className="plus" href="/comparer/">Toutes les comparaisons</a>}</div></>}
    {jeu(c.slug) && (() => { const j = jeu(c.slug)!, n = j.officiels[0]; return <><h2>Prochaines sorties</h2><div className="chips"><a href={j.path}>{n ? <>Nouvelle extension {j.nom} : {quand(n)}</> : <>Prochaines sorties {j.nom}</>}</a></div></>; })()}
    {GUIDES.some((g) => g.cat === c.slug && guideOk(g)) && <><h2>Bien choisir</h2><div className="gl">{GUIDES.filter((g) => g.cat === c.slug && guideOk(g)).map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><span><b>{fine(g.title)}</b><small>{fine(g.description)}</small></span></a>)}</div></>}
    {drops.length >= 3 && <section><h2>Les baisses déjà vues</h2><div className="dv-wrap" tabIndex={0} role="group" aria-label="Baisses déjà vues"><table className="dv"><Legende t="Baisses déjà vues" /><thead><tr><th scope="col">Modèle</th><th scope="col">Plus haut connu</th><th scope="col">Aujourd’hui</th><th scope="col">Écart</th></tr></thead><tbody>{drops.map((x) => <tr key={x.p.id}><th scope="row"><a href={`/produit/${x.p.slug}/`}>{x.p.name}</a></th><td>{rond(x.hi)} <small>{x.hd}</small></td><td>{rond(x.now)}</td><td><b>−{Math.round(x.off * 100)} %</b></td></tr>)}</tbody></table></div></section>}
    {c.slug in RECETTES && <section className="cat-recettes"><h2>À cuisiner avec</h2><p>Trois idées rapides de notre site ami <a href="https://jecuisinequoi.com/">Je cuisine quoi</a>{"\u00a0"}:</p><ul>{RECETTES[c.slug as keyof typeof RECETTES].map((r) => <li key={r.url}><a href={r.url}>{r.titre}</a> <small>({r.temps}{"\u00a0"}min)</small></li>)}</ul></section>}
    {faq.length > 0 && <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{fine(x.q)}</summary><p>{fine(x.a)}</p></details>)}</section>}
    <h2>Les mois les plus favorables</h2>
    <p className="muted">Repère habituel, pas encore mesuré par nos relevés.</p>
    <ol className="year">{MONTHS.map((m, i) => { const on = c.bestMonths.includes(i + 1), now = new Date().getMonth() === i; return <li key={m} className={`${on ? "best" : ""}${now ? " now" : ""}`}><span>{m[0].toUpperCase() + m.slice(1)}</span>{on && <small>favorable</small>}{now && !on && <small>ce mois-ci</small>}</li>; })}</ol>
    {c.slug === "televiseurs" && <QuandSilo silo="tv" ici={`/meilleur-moment-pour-acheter/${c.slug}/`} />}
    <h2>Autres rayons</h2>
    <nav className="rail" aria-label="Autres catégories">{(groups.find((g) => g.list.some((y) => y.slug === c.slug))?.list ?? navCategories).map((x) => { const f = byCategory(x.slug).find((p) => p.image && !/apple tv|shield/i.test(p.name)); return <a key={x.slug} href={`/meilleur-moment-pour-acheter/${x.slug}/`} aria-current={x.slug === c.slug ? "page" : undefined}>{f?.image && <i><img src={f.image} srcSet={set(f.image)} sizes="132px" alt="" width={132} height={132} loading="lazy" /></i>}<span>{x.name}</span></a>; })}</nav>
  </>);
}
