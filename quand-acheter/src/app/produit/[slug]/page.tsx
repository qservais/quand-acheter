import BonASavoir from "@/components/BonASavoir";
import { GUIDES } from "@/lib/guides";
import Banniere from "@/components/Banniere";
import EspacePub from "@/components/EspacePub";
import { coherent, page as share } from "@/lib/share";
import type { Metadata } from "next";
import "../../chart.css";
import { notFound } from "next/navigation";
import { appartient } from "@/lib/families";
import { indexees } from "@/lib/indexee";
import { guideOk } from "@/lib/guides-silos";
import Remind from "@/components/Remind";
import Name from "@/components/Name";
import { ficheOuverte } from "@/lib/fiche-ouverte";
import { ficheNlFermee, LANGUE } from "@/lib/langue";
import { indexableFr as ouverteEnFrance } from "@/lib/fiche-pays";
import { PAYS } from "@/lib/pays-site";
import { best, bolPts, listed, memeCode, offers, prixCache, shops } from "@/lib/offers";
import { vitrine } from "@/lib/vitrine";
import { all as models } from "@/lib/models";
import { choix, groupe, meme, uniques } from "@/lib/variantes";
import { AU_KILO, poids, parKilo, unite } from "@/lib/kilo";
import { facing } from "@/lib/facings";
import { duels } from "@/lib/versus";
import { kind } from "@/lib/collections";
import { brief, split } from "@/lib/title";
import Galerie from "@/components/Galerie";
import NoterVue from "@/components/NoterVue";
import { photos } from "@/lib/photos";
import { cles, couleur, joli, livraison, marqueCode, specs } from "@/lib/specs";
import { previous } from "@/lib/previous";
import Share from "@/components/Share";
import ProductCard from "@/components/ProductCard";
import { SITE_URL } from "../../../../config/site.mjs";
import PriceChart from "@/components/PriceChart";
import Icon, { hasIcon } from "@/components/Icon";
import Follow from "@/components/Follow";
import Offres, { Barre, type Ligne } from "@/components/Offres";
import { Avis, Jauge, LeadVif } from "@/components/Avis";
import { prixActuel } from "@/lib/prix-actuel";
import { phrase, sansSuivi } from "@/lib/score";
import { populaire } from "@/lib/populaires";
import ExtensionEncart from "@/components/ExtensionEncart";
import LogoMarchand from "@/components/LogoMarchand";
import { elsewhere, ldJson, set } from "@/lib/market";
import { promo, rayonsSoldes, remise } from "@/lib/soldes";
import { soldesProches } from "@/lib/events";
import { fine } from "@/lib/typo";
import { decoder, neerlandais, phrases, valeurNl } from "@/lib/texte-flux";
import type { Shop } from "@/components/PriceChart";
import { allProducts, product, category, withVerdict, buyUrl, merchant, eur, rond, byCategory, navCategories, stale, MONTHS } from "@/lib/data";

// Formateurs de dates créés une seule fois pour toutes les fiches (une date invalide donne « Invalid Date », comme toLocaleDateString).
const DATE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }), DM = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "short", timeZone: "UTC" });
const HEURE = new Intl.DateTimeFormat("fr-BE", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Brussels" });
// Jour d'un relevé dont l'heure est connue : en heure belge comme elle (un relevé de 22 h 05 UTC en été est du lendemain 0 h 05 en Belgique, pas de la veille).
const DATE_BE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/Brussels" }), DM_BE = new Intl.DateTimeFormat("fr-BE", { day: "numeric", month: "short", timeZone: "Europe/Brussels" });
const dt = (f: Intl.DateTimeFormat, d: Date) => (isNaN(+d) ? "Invalid Date" : f.format(d));
export const dynamicParams = false;
export function generateStaticParams() { return allProducts().map((p) => ({ slug: p.slug })); }

// Variantes qui auraient le même titre une fois raccourcies.
let tw: Map<string, number> | null = null;
// Prix médian des produits en stock d'un rayon, calculé une fois par rayon.
const med0 = new Map<string, number>();
// Médiane calculée sur les prix belges : masquée sur /fr/ (france/patchs.mjs) pour ne pas comparer deux marchés.
const AUTRE_PAYS = false;
const medianeRayon = (cat: string) => { if (!med0.has(cat)) { const l = byCategory(cat).map((x) => offers(x).find((o) => o.stock)).filter((o) => o !== undefined).map((o) => o.price).sort((x, y) => x - y); med0.set(cat, l.length >= 5 ? l[Math.floor(l.length / 2)] : 0); } return med0.get(cat)!; };
// Plus bas et plus haut de toutes les courbes que le graphique montre, avec le même calcul que son « Le moins cher » (components/PriceChart, pool) :
// l'historique du magasin de la fiche, plus les courbes des autres magasins qui l'ont en stock ; à égalité, le plus récent.
// La jauge, l'avis, les questions et la description s'y tiennent : la fiche ne dit jamais « au plus bas » sous une courbe qui montre moins.
type Borne = { p: number; d: string; name: string };
const bornes = (p: Parameters<typeof shops>[0], nom: string): { bas: Borne; haut: Borne; multi: boolean } => {
  const s = shops(p) as Shop[], l: Borne[] = [...p.history.map((h) => ({ p: h.p, d: h.d, name: nom })), ...s.filter((x) => x.stock || x.store).flatMap((x) => [...x.pts.map(([d, q]) => ({ p: q, d, name: x.name })), { p: x.pts.at(-1)![1], d: x.d.slice(0, 10), name: x.name }])];
  return { bas: l.reduce((a, b) => (b.p < a.p || (b.p === a.p && b.d >= a.d) ? b : a)), haut: l.reduce((a, b) => (b.p > a.p || (b.p === a.p && b.d >= a.d) ? b : a)), multi: s.length > 0 };
};
const twins = () => tw ??= allProducts().reduce((m, p) => m.set(brief(p.name, 44), (m.get(brief(p.name, 44)) ?? 0) + 1), new Map<string, number>());
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const p = product((await params).slug); if (!p) return {};
  const v = withVerdict(p).v, b = best(p), n = offers(p).filter((o) => o.stock).length;
  // « [produit] moins cher » : la recherche la plus fréquente sur un modèle précis. Le magasin s'il tient dans le titre.
  const nom = twins().get(brief(p.name, 44))! > 1 ? brief(p.name, 64) : brief(p.name, 44), chez = `${nom} moins cher : ${rond(b.price)} chez ${b.name}`;
  // Vraie promo (plus bas des 30 jours précédents battu d'au moins 5 %) : « en promo », ou « en soldes » pendant les soldes légales.
  const pr = promo(p), x = pr ? Math.round(pr.off * 100) : 0, mag = merchant(p.merchant).name;
  const enPromo = !pr ? null : pr.mot === "soldes" ? [`${nom} en soldes : −${x} %, ${rond(pr.prix)} chez ${mag}`, `${nom} en soldes : −${x} %, ${rond(pr.prix)}`] : [`${nom} en promo : −${x} %, ${rond(pr.prix)} chez ${mag}`, `${nom} en promo : −${x} %, ${rond(pr.prix)}`];
  // « soldes » comme sujet (recherches « soldes + produit », surtout en France), jamais comme promesse : « en soldes » reste réservé aux vraies baisses pendant les soldes légales.
  const sujet = `${nom} : ${rond(b.price)} chez ${b.name}, soldes et historique`;
  const title = enPromo ? (enPromo[0].length <= 70 ? enPromo[0] : enPromo[1]) : b.stock ? [sujet, chez, `${nom} moins cher : ${rond(b.price)}`].find((t) => t.length <= 70) ?? `${nom} moins cher : ${rond(b.price)}` : `${nom} : prix, soldes et historique`;
  // Description courte (155 caractères au plus) : les éléments par ordre d'importance, ajoutés tant qu'ils tiennent.
  const bas = Math.min(v.minAll, b.price, bornes(p, mag).bas.p), depuis = new Date(p.history[0]?.d ?? p.firstSeen).toLocaleDateString("fr-BE", { month: "long", year: "numeric", timeZone: "UTC" });
  const morceaux = [
    pr ? `${brief(p.name, 44)} ${pr.mot === "soldes" ? "en soldes" : "en promo"} : −${x} % chez ${mag} (${rond(pr.prix)}).` : `${brief(p.name, 44)} le moins cher : ${rond(b.price)} chez ${b.name}.`,
    v.tone === "good" ? "Bon moment pour acheter." : v.tone === "wait" ? "Mieux vaut attendre." : v.label === "Prix normal" ? "Prix normal." : "", // même libellé que l’avis de la fiche
    n > 1 ? `${n} magasins comparés.` : "",
    // Jamais « plus bas : X » quand X est le prix du jour : on le dit autrement.
    bas < b.price ? `Plus bas relevé : ${rond(bas)}.` : `Au plus bas depuis le début du suivi (${depuis}).`,
    "Historique des prix.",
  ].filter(Boolean);
  const court = morceaux.slice(1).reduce((s, q) => (s.length + 1 + q.length <= 155 ? `${s} ${q}` : s), morceaux[0]);
  const nlFermee = ficheNlFermee(p.slug);
  return coherent({ ...share({
    title,
    description: b.stock ? court
      : `${brief(p.name, 44)} : indisponible. Prix le plus bas : ${rond(v.minAll)}. Historique des prix et bons mois pour acheter.`,
    path: `/produit/${p.slug}/`, img: listed(p) ? `produit-${p.slug}` : `rayon-${p.category}` }),
    title: { absolute: title },
    // Visiteur en France (public/france.js) : la page /fr/ de cette fiche existe même fermée aux moteurs.
    // Changement de langue : la fiche néerlandaise fermée aux moteurs n'a pas de hreflang (lib/langue, ficheNlFermee).
    ...((LANGUE as string) === "fr" && PAYS === "BE" ? { other: { ...(ouverteEnFrance(p) ? { "page-fr-FR": `${SITE_URL}/fr/produit/${p.slug}/` } : {}), ...(nlFermee ? { "page-nl": nlFermee } : {}) } } : {}),
    robots: { index: ficheOuverte(p), follow: true }, // quandacheter.com : prix qui a bougé et 2 magasins en stock (lib/fiche-ouverte) ; wanneerkopen.com : en plus, 14 jours et un nom néerlandais (lib/fiche-nl)
  });
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const p0 = product((await params).slug); if (!p0) notFound();
  const p = withVerdict(p0), v = p.v, c = category(p.category)!, m = merchant(p.merchant), pr = promo(p0);
  const own = p.history.filter((h) => !h.a), month = new Date().getMonth() + 1, latest = own.at(-1) ?? p.history.at(-1)!;
  const all = p.history.map((h) => h.p), lo = Math.min(...all), hi = Math.max(...all), first = p.history[0];
  const date = (d: string) => dt(DATE, new Date(d)).replace(/^1 /, "1er ");
  // Bornes de toutes les courbes affichées ; avec plusieurs magasins, chaque borne nomme le sien (« 9 décembre 2026, chez Bol »).
  const G = bornes(p, m.name), ou = (x: Borne) => G.multi ? `${date(x.d)}, chez ${x.name}` : date(x.d), chezLui = G.multi ? ` chez ${m.name}` : "";
  // Heure belge du relevé : les prix changent dans la journée.
  const heure = (at?: string) => at ? ` à ${dt(HEURE, new Date(at)).replace(/^0/, "").replace(":", "\u00a0h\u00a0")}` : "";
  const dm = (d: string) => dt(DM, new Date(d));
  const at = (x: number) => p.history.findLast((h) => h.p === x && h.s) ?? p.history.findLast((h) => h.p === x)!, low = at(lo), high = at(hi);
  const list = offers(p), autres = elsewhere(p.name, p.gtin, p.category).filter((o) => !list.some((x) => x.name === o.name)), top = vitrine(list)[0], cheap = best(p), inS = list.filter((o) => o.stock).sort((a, b) => a.price - b.price), gapTo = inS.length > 1 ? Math.round((inS.at(-1)!.price - inS[0].price) * 100) / 100 : 0, old = previous(p);
  // Lignes « Où l’acheter » ; la barre d’achat montre la première (vitrine) et suit, comme la liste, le prix bol en direct.
  const sous = prixCache(p);
  // Lien payé de secours de la barre d'achat (components/Offres, Barre) : le premier lien de recherche de la page (bol, puis Amazon.fr), sans prix connu.
  const sec = autres.find((o) => o.aff), secours = sec ? { name: sec.name, url: sec.url } : null;
  const lignes: Ligne[] = list.map((o) => ({ id: o.id, name: o.name, url: o.url, rel: `${o.aff ? "sponsored " : ""}nofollow noopener`, info: `${o.stock ? "En stock" : o.store ? "Stock selon le magasin" : stale(p) && o.own ? "Dernier relevé" : "Indisponible"}, ${o.at ? dt(DM_BE, new Date(o.at)) : dm(o.date)}${heure(o.at)}`, price: o.price, label: stale(p) && o.own ? "Indisponible" : eur(o.price), stock: o.stock, store: o.store, aff: o.aff }));
  // Prix actuel (lib/prix-actuel) : le prix affiché en premier sur la fiche (le moins cher en stock, tous magasins ; sans stock, le dernier prix du magasin de la fiche).
  // La jauge le place dans l'historique du magasin de la fiche (components/Avis : s'il passe sous le plus bas ou au-dessus du plus haut, il devient la borne, avec son magasin) ;
  // la phrase d'introduction et l'en-tête du graphique citent le même. Avis et jauge le suivent quand le prix bol arrive en direct.
  const act = prixActuel(list, { p: v.current, name: m.name, date: p.lastSeen });
  // Avis de la fiche : le score (lib/score) juge le prix sur l'historique du seul magasin de la fiche. Quand la courbe d'un autre magasin, montrée plus bas,
  // est déjà passée sous le prix actuel et sous cet historique, « Bon moment » ne peut plus dire « au plus bas » : la phrase cite ce prix, son magasin et sa date.
  // Le libellé et le score ne changent pas (les cartes et les listes gardent le même avis).
  const vi = v; // « Prix à confirmer » vient de l'avis lui-même (lib/data, confirmer)
  const vf = vi.label === "Bon moment" && act.stock && G.bas.name !== m.name && G.bas.p < Math.min(lo, act.p) ? { ...vi, reason: `Bon prix chez ${act.name}, mais pas le plus bas relevé : ${G.bas.name} l’affichait à ${eur(G.bas.p)} le ${date(G.bas.d)}.` } : vi;
  const vq = sansSuivi(vf, m.name, act, date(act.date)); // le même, en mots utiles quand le magasin de la fiche ne donne plus de prix
  const vues = photos(p);
  // Fiche technique (catalogue bol, même code-barres) : l'essentiel en haut de la fiche, le détail plus bas.
  // wanneerkopen.com : description et tableau des caractéristiques (data/specs) sont relevés en français seulement (catalogue bol lu en français,
  // flux français : scripts/specs.mjs, scripts/awin-flux.mjs) et aucun champ ne dit leur langue : ils n'y sont ni affichés ni mis dans le JSON-LD.
  // L'essentiel (nos libellés, valeurs chiffrées) reste.
  // Pastilles du site néerlandais : seulement les valeurs lisibles dans les deux langues (lib/specs, cles : chiffres et unités, oui / non, couleur simple).
  // Site français : entités HTML des flux décodées (« al&eacute;atoire ») ; une description ou une valeur restée en néerlandais n'est pas montrée (lib/texte-flux).
  const nlSite = (LANGUE as string) === "nl", brut = specs(p), essentiel = cles(p.category, brut, 8, nlSite);
  const desc = brut?.d ? phrases(decoder(brut.d)) : "", groupes = brut?.g?.map(([t, l]) => [decoder(t), l.map(([k, x]) => [decoder(k), decoder(String(x))] as [string, string]).filter(([, x]) => !valeurNl(x))] as [string, [string, string][]]).filter(([, l]) => l.length);
  const tech = nlSite || !brut ? null : ((d, g) => (d || g?.length ? { d, g, src: brut.src } : null))(neerlandais(desc) ? "" : desc, groupes);
  const kilo = AU_KILO.has(p.category), fc = facing(p.category);
  const parKg = (v: string, prix: number) => { const w = poids(v); return w ? `${eur(parKilo(prix, w))}/${unite(w)}` : ""; };
  const model = models().find((m) => m.list.some((x) => x.id === p.id)), gr = groupe(p), opts = choix(p), vers = gr ? meme(p).slice(0, 24) /* même version sous un autre code-barres : le même iPhone coûtait 140 € de moins chez Joybuy sans que la fiche Coolblue le montre */ : (model?.list ?? []).filter((x) => x.id !== p.id).slice(0, 24);
  const vs = model ? duels().filter((d) => d.a === model || d.b === model).slice(0, 6) : [], brand = kind("marque").find((x) => x.items.some((y) => y.id === p.id) || x.h1.toLowerCase() === (p.brand ?? marqueCode(p.gtin) ?? "").toLowerCase()), bud = kind("budget").find((x) => x.cat === p.category && cheap.stock && cheap.price <= x.max!);
  // Famille du modèle (lien « Quand acheter », FAQ, rappel) : la plus précise dans l'ordre de config/families.mjs, hors familles de taille d'écran
  // (la TV LG reste sous « TV LG », pas « TV 55 pouces ») et hors pages pas encore ouvertes aux moteurs.
  const fam = indexees().filter((x) => !x.pouces && x.cat === p.category && appartient(x, p)).at(-1);
  // Jours restants avant l'avis : le même nombre sert au texte et à l'accord du pluriel.
  const reste = Math.max(1, 14 - v.days);
  // Un mois avant les soldes et pendant : le prix à battre, c'est-à-dire le plus bas prix des 30 derniers jours chez ce magasin, recalculé à chaque publication.
  // Réponse chiffrée aux recherches « soldes + produit » (Search Console, décembre 2026) ; jamais une promesse de remise. Pas sur la variante France (autres dates).
  const sp = AUTRE_PAYS || stale(p) || !latest.s ? null : soldesProches(), r30 = sp ? remise(p0) : null, cible = r30 ? Math.min(r30.bas, r30.prix) : null;
  const rayonSoldes = sp && rayonsSoldes().some((r) => r.slug === c.slug) ? (/^.[a-zà-ÿ]/.test(c.name) ? c.name[0].toLowerCase() + c.name.slice(1) : c.name) : "";
  const faq = [
    // Suivi trop court pour un avis : on répond avec le prix du jour et les bons mois du rayon, pas avec « Avis dans N jours ».
    { q: `Faut-il acheter ${p.name} maintenant ou attendre ?`, a: v.label === "Suivi récent" ? `${inS[0] ? `Aujourd’hui, ${inS[0].name} le vend ${eur(inS[0].price)}. ` : ""}Nous suivons son prix depuis le ${date(first.d)} : notre avis arrive dans ${reste} jour${reste > 1 ? "s" : ""}.${c.bestMonths.length ? ` En général, les bons mois pour acheter sont : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}.` : ""}` : `${vq.label}. ${vq.reason}` },
    // « Où acheter X le moins cher ? » : réponse datée et citable, magasin par magasin.
    // Bol absent des relevés de la fiche : son prix n'arrive qu'en direct (Offres), la réponse écrite à la publication ne peut pas l'exclure.
    ...(inS.length ? [{ q: `Où acheter ${p.name} le moins cher ?`, a: `${inS.length > 1 ? `Au ${date(inS[0].date)}, le moins cher en stock est ${inS[0].name}, à ${eur(inS[0].price)}${gapTo > 0 ? `, soit ${eur(gapTo)} de moins que ${inS.at(-1)!.name} (${eur(inS.at(-1)!.price)})` : ""}.` : `Au ${date(inS[0].date)}, ${inS[0].name} le vend ${eur(inS[0].price)}, en stock.`} ${lo < inS[0].price ? `Le plus bas relevé chez ${m.name} est ${eur(lo)}, le ${date(low.d)}.` : G.bas.p < inS[0].price ? `${G.bas.name} l’affichait à ${eur(G.bas.p)} le ${date(G.bas.d)}.` : autres.some((o) => o.name === "Bol") ? "C’est le plus bas de nos relevés quotidiens ; le prix en direct de bol, vendeurs tiers compris, peut être plus bas." : "C’est le prix le plus bas que nous ayons relevé."}` }] : []),
    { q: `Quel est le prix le plus bas de ${p.name} ?`, a: `Le plus bas prix connu chez ${m.name} est ${eur(lo)}, le ${date(low.d)}${low.a ? " (ancien prix)" : ""}.` },
    { q: `Quand acheter ${fam?.one ?? c.one} ?`, a: `En général : ${c.bestMonths.map((x) => MONTHS[x - 1]).join(", ")}. ${fam?.answer ?? c.why}` },
    ...(sp && cible ? [{ q: `Quel prix viser pour ${p.name} pendant les ${sp.name.toLowerCase()} ${sp.from.slice(0, 4)} ?`, a: `Les ${sp.name.toLowerCase()} ${sp.from.slice(0, 4)} ont lieu du ${date(sp.from)} au ${date(sp.to)} en Belgique. Aujourd’hui, le prix à battre est ${eur(cible)} : c’est le plus bas prix de ${p.name} chez ${m.name} sur les 30 derniers jours. En Belgique, une remise annoncée se calcule sur le plus bas prix des 30 jours précédents, pas sur un prix conseillé.` }] : []),
  ];
  // Même budget : en stock, à 25 % au plus du prix actuel. Moins de deux produits dans cet intervalle : les plus proches, sous le titre « Alternatives ».
  const prixDe = (x: typeof p0) => { const o = best(x); return o.stock ? o.price : withVerdict(x).v.current; }, dispo = (x: typeof p0) => best(x).stock;
  const proches = uniques(byCategory(p.category).filter((x) => x.id !== p.id && (!gr || groupe(x) !== gr)).map((x) => ({ x, id: x.id, e: Math.abs(prixDe(x) - act.p) })).sort((a, b) => a.e - b.e).map((q) => q.x));
  const budget = proches.filter((x) => dispo(x) && Math.abs(prixDe(x) - act.p) <= act.p * 0.25).slice(0, 4), memeBudget = budget.length > 1, near = (memeBudget ? budget : [...proches.filter(dispo), ...proches.filter((x) => !dispo(x))].slice(0, 4)).map(withVerdict);
  // « Autres versions » : ce qui distingue la version, tiré de son nom. Rien ne la distingue (doublon de flux, autre lot) : « Autre référence », avec son code et son magasin, jamais une différence inventée.
  const detail = (x: typeof p0) => split(x.name, x.brand).specs.join(", "), version = (x: typeof p0) => { const d = detail(x); return d && d !== detail(p) && vers.filter((y) => detail(y) === d).length === 1 ? <span>{d}</span> : <span>{d && d !== detail(p) ? d : "Autre référence"}<small>{[x.gtin, merchant(x.merchant).name].filter(Boolean).join(", ")}</small></span>; };
  const ranked = byCategory(p.category), pos = ranked.findIndex((x) => x.id === p.id), before = ranked[pos - 1], after = ranked[pos + 1];
  const href = buyUrl(p), months = c.bestMonths.map((x) => MONTHS[x - 1]).join(", ");
  const suite = c.bestMonths.includes(month) ? `${MONTHS[month - 1][0].toUpperCase() + MONTHS[month - 1].slice(1)} est souvent un bon mois.` : `Bons mois : ${months}.`, sentence = phrase(vf, suite);
  // Phrase d'introduction de l'évolution du prix : le prix actuel et son magasin ; sans stock nulle part, le dernier prix du magasin de la fiche.
  // Un prix qui n'a pas bougé : « n'a pas changé », pas « vont de 29,99 € à 29,99 € ». Avec les courbes d'autres magasins, la fourchette nomme toujours le sien.
  const relevesChez = p.history.length < 2 ? "" : lo === hi ? `Depuis le ${date(first.d)}, le prix relevé chez ${m.name} n’a pas changé.` : `Depuis le ${date(first.d)}, les prix relevés chez ${m.name} vont de ${eur(lo)} à ${eur(hi)}.`;
  const releves = p.history.length < 2 ? "" : G.multi ? relevesChez : lo === hi ? `Depuis le ${date(first.d)}, le prix n’a pas changé.` : `Depuis le ${date(first.d)}, les prix vont de ${eur(lo)} à ${eur(hi)}.`;
  const enStock = act.stock, lead = enStock ? { verbe: "coûte", prix: act.p, nom: act.name, jour: date(act.date) } : { verbe: stale(p) ? "coûtait" : "était à", prix: latest.p, nom: m.name, jour: date(p.lastSeen) };
  const mpn = (p as { mpn?: string | null }).mpn, ref = mpn ?? p.gtin ?? `${m.name} ${p.id.replace(`${p.merchant}-`, "")}`;
  // Résumé propre à ce produit, tiré de ses relevés : fourchette sur 30 et 90 jours, dernière baisse, magasins, place dans le rayon.
  const fin = +new Date(p.lastSeen), plage = (j: number) => { const l = own.filter((h) => fin - +new Date(h.d) <= j * 864e5).map((h) => h.p); return l.length < 2 ? "" : Math.min(...l) === Math.max(...l) ? `${eur(l[0])}, sans changement` : `de ${eur(Math.min(...l))} à ${eur(Math.max(...l))}`; };
  const baisse = own.findLast((h, i) => i > 0 && h.p < own[i - 1].p), med = medianeRayon(p.category), cur = inS[0]?.price;
  // Marque : celle de la fiche, sinon celle connue pour ce code-barres (bol ou flux d'un magasin, src/lib/specs.ts) ; livraison : flux du magasin de la fiche.
  // Variante France : les magasins des flux livrent la Belgique, leur délai n'y vaut pas.
  const marque = p.brand ?? marqueCode(p.gtin), liv = AUTRE_PAYS ? null : livraison(p);
  // Livraison : le délai du flux sans son doublon (« 23 h 59 heures ») ; frais en euros (« 4.99 EUR » compris), et pas « frais : gratuits » après « livré gratuitement ».
  // Format Google (« NL:::0.00 EUR:1:2:1:2 », Joybuy) : frais d'un autre pays, pas montrés.
  // Site néerlandais : le délai n'est montré que s'il est rédigé en néerlandais (les flux sont lus en français), les frais que s'ils sont chiffrés.
  const delai0 = (liv?.l ?? "").replace(/(\d+ h \d+) heures\b/, "$1").replace(/\.$/, ""), delai = nlSite && !/\b(uur|besteld|bezorgd|werkdagen|morgen|gratis)\b/i.test(delai0) ? "" : delai0;
  const fraisN = ((x) => (x ? Number(x[1].replace(",", ".")) : null))(liv?.f?.trim().match(/^(\d+(?:[.,]\d+)?)\s*(?:EUR|€)?$/i) ?? null);
  const frais = !liv?.f ? "" : fraisN === null ? (nlSite || /^[A-Z]{2}:/.test(liv.f) ? "" : liv.f) : fraisN ? eur(fraisN) : /gratuit|gratis/i.test(delai) ? "" : nlSite ? "gratis" : "gratuits";
  // Fourchettes, dernière baisse et prix à battre : ceux du magasin de la fiche, nommé dès que le graphique montre d'autres magasins.
  const facts = [["Marque", marque], ["Référence", ref], ["Catégorie", c.name], ["Disponibilité", inS.some((o) => o.own) ? "En stock" : inS.length ? `En stock chez ${inS[0].name}` : "Indisponible"], ["Prix vérifié le", `${p.seenAt ? dt(DATE_BE, new Date(p.seenAt)).replace(/^1 /, "1er ") : date(p.lastSeen)}${heure(p.seenAt)}`], [`Livraison chez ${m.name}`, [delai, frais && `frais : ${frais}`].filter(Boolean).join(", ")],
    [`Prix sur 30 jours${chezLui}`, plage(30)], [`Prix sur 90 jours${chezLui}`, plage(90) !== plage(30) ? plage(90) : ""], [`Dernière baisse${chezLui}`, baisse ? `le ${date(baisse.d)}, à ${eur(baisse.p)}` : ""],
    ["Magasins comparés", inS.length > 1 ? `${inS.length} en stock` : ""], ["Prix à battre aux soldes", cible ? `${eur(cible)}, son plus bas des 30 derniers jours${chezLui}` : ""],
    ["Dans le rayon", cur && med && !AUTRE_PAYS ? cur < med * 0.95 ? `sous le prix médian du rayon (${eur(med)})` : cur > med * 1.05 ? `au-dessus du prix médian du rayon (${eur(med)})` : `proche du prix médian du rayon (${eur(med)})` : ""]].filter((f) => f[1]);
  const ld = [
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Accueil", item: `${SITE_URL}/` }, { "@type": "ListItem", position: 2, name: c.name, item: `${SITE_URL}/meilleur-moment-pour-acheter/${c.slug}/` }, { "@type": "ListItem", position: 3, name: p.name }] },
    ...(stale(p) ? [] : [{ "@context": "https://schema.org", "@type": "Product", name: p.name, image: vues.length ? vues : undefined, gtin13: p.gtin || undefined, mpn: mpn || undefined, category: c.name, url: `${SITE_URL}/produit/${p.slug}/`, description: `${p.name} : ${inS.length ? `${eur(inS[0].price)} chez ${inS[0].name}.` : "indisponible."}${inS[0]?.own ? ` ${sentence}` : ""} Plus bas prix connu : ${eur(Math.min(lo, G.bas.p))}.`,
      brand: marque ? { "@type": "Brand", name: marque } : undefined,
      additionalProperty: tech?.g?.length ? tech.g.flatMap(([, l]) => l).slice(0, 40).map(([name, value]) => ({ "@type": "PropertyValue", name, value })) : undefined,
      // Les magasins qui l'ont en stock ; à défaut, le nôtre, indisponible. Toujours un AggregateOffer, même pour un seul magasin :
      // un comparateur ne vend rien, et une Offer seule fait réclamer à Google les champs d'un marchand (retours, livraison).
      offers: ((l) => ({ "@type": "AggregateOffer", lowPrice: Math.min(...l.map((o) => o.price)), highPrice: Math.max(...l.map((o) => o.price)), offerCount: l.length, priceCurrency: "EUR", offers: l }))((inS.length ? inS : [top]).map((o) => ({ "@type": "Offer", price: o.price, priceCurrency: "EUR", itemCondition: "https://schema.org/NewCondition", url: o.url || `${SITE_URL}/produit/${p.slug}/`, seller: { "@type": "Organization", name: o.name }, availability: `https://schema.org/${o.stock ? "InStock" : "OutOfStock"}` }))) }]),
    { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })) },
  ];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <nav className="pp-crumb" aria-label="Fil d’Ariane"><a href="/">Accueil</a><span aria-hidden="true">/</span><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{c.name}</a></nav>
    <div className="pp">
      {/* Sans photo (Costway bloque ses images hors de son site) : bandeau compact avec l’icône du rayon, pour garder le prix au-dessus du pli. */}
      {p.image ? <div className="pp-shot"><Galerie list={vues} alt={p.name} /></div> : <div className="pp-shot pp-sans" aria-hidden="true">{hasIcon(p.category) ? <Icon id={p.category} className="pp-ic" /> : <b className="noimg">{p.brand ?? m.name}</b>}</div>}
      <div className="pp-info">
        <h1 className="pp-name"><Name name={p.name} brand={p.brand} marque /></h1>
        {fc?.fiche?.(p)}
        {opts.length > 0 && <nav className="pp-opt" aria-label="Versions">{opts.map((o) => <div key={o.axe}><p id={`axe-${o.axe.replace(/ /g, "-")}`}>{o.axe}</p><ul aria-labelledby={`axe-${o.axe.replace(/ /g, "-")}`}>{o.list.map((x) => <li key={x.v}><a href={x.href} aria-current={x.on ? "true" : undefined} className={x.stock ? undefined : "nul"}><span>{x.v}</span>{kilo && o.axe === "Conditionnement" && x.stock ? <small>{!x.on && <>{rond(x.prix)} · </>}{parKg(x.v, x.prix)}</small> : !x.on && <small>{x.stock ? rond(x.prix) : "Indisponible"}</small>}</a></li>)}</ul></div>)}</nav>}
        {/* Bloc de décision : l’avis, le prix du jour (magasin, stock, date), le bouton et la place du prix dans l’historique, dans une seule unité.
            Téléphone : même bloc sans le bouton, qui est dans la barre fixe du bas. */}
        <div className="pp-dec">
        <Avis juge={{ v: vf, h: p.history, cat: { bestMonths: c.bestMonths, name: c.name }, mag: m.name, actuel: act }} suite={suite} titre={<span>Notre avis</span>} icones={{ good: <Icon id="acheter" />, wait: <Icon id="attendre" /> }}
          fausse={<p><b>Fausse promo ?</b> le prix a d’abord été remonté ce mois-ci. Plus bas sur 3 mois : {eur(v.min90)}.</p>} />
        <Barre list={lignes} sous={sous} secours={secours} haut />
        <div className="pp-act" id="suivre"><Follow slug={p.slug} price={cheap.stock ? cheap.price : v.current} />{v.tone !== "good" && (fam || navCategories.some((x) => x.slug === c.slug)) && <Remind id={fam ? fam.slug : `rayon-${c.slug}`} months={fam ? fam.months : c.bestMonths} />}</div>
        {/* La jauge est très cliquée (carte de chaleur, décembre 2026) : elle mène à l’évolution du prix. */}
        <Jauge actuel={act} ici={`${date(act.date)}, chez ${act.name}`} bas={{ p: G.bas.p, l: ou(G.bas) }} haut={{ p: G.haut.p, l: ou(G.haut) }} />
        {/* Preuve juste sous l’avis (audit CRO, déc. 2026) : ce qui le rend crédible, sans aller chercher la courbe plus bas. */}
        {p.history.length >= 2 && <p className="pp-preuve">Avis calculé sur {p.history.length} prix relevés depuis le {date(first.d)}. <a href="/methodologie/">Notre méthode</a></p>}
        </div>
        {populaire(p) && <p className="pp-pop" title="D’après les visites des 7 derniers jours sur le site">Parmi les plus regardés du rayon cette semaine</p>}
        <section aria-labelledby="ou"><h2 id="ou">Où l’acheter moins cher</h2>
          <p className="po-aff">{fine("Liens rémunérés : certains magasins nous versent une commission, sans changer votre prix.")}</p>
          {pr && (pr.mot === "soldes" ? <p className="po-best">Soldes vérifiés chez <b>{m.name}</b> : −{Math.round(pr.off * 100)} % par rapport au plus bas des 30 jours avant les soldes ({eur(pr.bas)}).</p> : <p className="po-best">Promo vérifiée chez <b>{m.name}</b> : −{Math.round(pr.off * 100)} % par rapport au plus bas des 30 jours précédents ({eur(pr.bas)}).</p>)}
          <Offres slug={p.slug} bol={autres.find((o) => o.name === "Bol")?.url} list={lignes} sous={sous}>
            {autres.some((o) => o.name !== "Bol") && <p className="po-t">Prix à vérifier chez le marchand</p>}
            {(() => { const a = autres.find((o) => /amazon/i.test(o.name)); return a ? <ul className="po pp-amz" aria-label="Amazon"><li><a href={a.url} rel={`${a.aff ? "sponsored " : ""}nofollow noopener`} target="_blank" data-m={a.name} data-z="amazon"><LogoMarchand nom={a.name} /><span className="po-n"><b>{a.name}</b><small>Prix affiché chez Amazon</small></span><span className="po-v">Voir le prix <span aria-hidden="true">↗</span></span></a></li></ul> : null; })()}
          </Offres>
          <ul className="pp-else" aria-label="Comparer aussi">{autres.filter((o) => o.name !== "Bol" && !/amazon/i.test(o.name)).sort((x, y) => Number(!!y.aff) - Number(!!x.aff)).map((o) => <li key={o.name}><a href={o.url} rel={`${o.aff ? "sponsored " : ""}nofollow noopener`} target="_blank" data-m={o.name} data-z="autres" aria-label={`Chercher chez ${o.name}`}><LogoMarchand nom={o.name} /><span><span className="ce">Chercher chez </span><b>{o.name}</b></span><span className="go" aria-hidden="true">↗</span></a></li>)}</ul>
        </section>
      </div>
    </div>
    <section className="pp-sec" aria-labelledby="prix"><h2 id="prix">Évolution du prix</h2>
      <p className="pp-lead"><LeadVif actuel={act} nom={p.name} suite={relevesChez}>{p.name} {lead.verbe} {eur(lead.prix)} chez {lead.nom} au {lead.jour}. {lead.nom === m.name ? releves : relevesChez}</LeadVif></p>
      <PriceChart key={p.slug} fini={!act.stock} history={p.history} merchant={m.name} id={p.merchant} shops={shops(p)} bol={bolPts(p)} actuel={enStock && !act.own ? { p: act.p, name: act.name, d: act.date } : undefined} />{(() => { const e = memeCode(p, new Set([p.merchant, ...offers(p).map((o) => o.id)])); return e.length > 0 && <p className="pp-note"><small>Prix du marché, même code-barres : {e.map((x) => x.name).join(", ")}. Ces courbes sont les prix des autres magasins, pas ceux de {m.name}.</small></p>; })()}</section>
    {vers.length > 0 && <section className="pp-sec" aria-labelledby="versions"><h2 id="versions">Autres versions</h2><div className="vers">{vers.map((x) => { const o = best(x); return <a key={x.id} href={`/produit/${x.slug}/`}>{version(x)}<b>{o.stock ? eur(o.price) : "Indisponible"}</b></a>; })}</div></section>}
    {/* Après la preuve : l’essentiel du produit, ce qu’il faut savoir avant d’acheter, puis l’espace publicitaire (lib/regie ; jamais avant les boutons d’achat ni entre l’avis et la courbe).
        Fiche sans caractéristiques ni génération précédente : l’espace serait trop près du défilement (.bn, dès 901 px), il reste alors au téléphone. */}
    <div className="pp-plus">
      <div>
        {essentiel.length > 0 && <dl className="pp-key" aria-label="L’essentiel">{essentiel.map(([k, x]) => <div key={k}><dt>{k}</dt><dd>{x}</dd></div>)}</dl>}
        <BonASavoir page="fiche" rayon={p.category} />
        {GUIDES.some((g) => g.cat === p.category && guideOk(g)) && <nav className="pp-gd" aria-label="Guides du rayon"><p>Avant d’acheter</p><ul>{GUIDES.filter((g) => g.cat === p.category && guideOk(g)).slice(0, 3).map((g) => <li key={g.slug}><a href={`/guides/${g.slug}/`}>{g.title}</a></li>)}</ul></nav>}
        <ExtensionEncart />
      </div>
      <EspacePub page="fiche" cat={p.category} produit={p0} ecrans={tech || old ? undefined : ["m"]} />
    </div>
    {old && <section className="pp-sec old" aria-labelledby="ancien"><h2 id="ancien">Et la génération précédente ?</h2>
      <div className="old-g">{[{ x: p, l: "Ce modèle" }, { x: old.p, l: "Modèle précédent" }].map(({ x, l }, i) => { const s0 = split(x.name, x.brand), bo = best(x); return <a key={x.id} href={i ? `/produit/${x.slug}/` : undefined} className={i ? "" : "me"}><small>{l}</small>{x.image && <img src={x.image} srcSet={set(x.image)} sizes="160px" alt="" width={160} height={160} loading="lazy" />}<b>{s0.base}</b><span>{s0.specs.join(", ")}</span><strong>{bo.stock ? eur(bo.price) : "Indisponible"}</strong><dl><div><dt>Plus bas connu</dt><dd>{eur(Math.min(bornes(x, "").bas.p, bo?.stock ? bo.price : Infinity))}</dd></div><div><dt>Suivi depuis</dt><dd>{date(x.history[0].d)}</dd></div></dl></a>; })}</div>
      {(() => { const a = best(p), z = best(old.p); if (!a.stock || !z.stock || !old.same) return null; const g = Math.round((a.price - z.price) * 100) / 100; return <p className="old-say">{g > 0 ? <>Le modèle précédent coûte <b>{eur(g)} de moins</b> ({Math.round((g / a.price) * 100)} %).</> : g < 0 ? <>Le modèle précédent coûte aujourd’hui <b>{eur(-g)} de plus</b> : le plus récent est le meilleur choix.</> : <>Les deux modèles sont au même prix : prenez le plus récent.</>}</p>; })()}</section>}
    {tech && <section className="pp-sec pp-spec" aria-labelledby="carac"><h2 id="carac">Caractéristiques</h2>
      {tech.d && <div className="pp-desc">{tech.d.split("\n").filter(Boolean).map((l, i) => <p key={i}>{l}</p>)}</div>}
      {tech.g && <div className="pp-groups">{tech.g.map(([t, l], i) => <details key={t + i} className="acc" open={i < 3}><summary>{t}</summary><table className="pp-facts"><tbody>{l.map(([k, x], j) => <tr key={j}><th scope="row">{k}</th><td>{/^(couleur|kleur)$/i.test(k.trim()) ? couleur(joli(x), !nlSite) : joli(x)}</td></tr>)}</tbody></table></details>)}</div>}
      <p className="pp-note"><small>{tech.g?.length && tech.src === "bol" ? <>Fiche technique publiée par bol pour ce code-barres ({p.gtin}).</> : tech.g?.length ? <>Caractéristiques publiées par le magasin pour ce code-barres ({p.gtin}).</> : <>Description publiée par le magasin.</>} Vérifiez chez le magasin avant d’acheter.</small></p></section>}
    <Banniere emplacement="fiche" cat={p.category} produit={p.slug} />
    <NoterVue s={p.slug} c={p.category} p={(() => { const o = best(p); return o.stock ? o.price : 0; })()} />
    <div className="pp-two">
      <section aria-labelledby="fiche"><h2 id="fiche">Fiche produit</h2><table className="pp-facts"><tbody>{facts.map(([k, x]) => <tr key={k}><th scope="row">{k}</th><td>{k === "Catégorie" ? <a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>{x}</a> : fine(x ?? "")}</td></tr>)}</tbody></table></section>
      <section className="pp-faq" aria-labelledby="faq"><h2 id="faq">Questions fréquentes</h2>{faq.map((f, i) => <details key={f.q} className="acc" open={i === 0}><summary>{fine(f.q)}</summary><p>{fine(f.a)}</p></details>)}</section>
    </div>
    <Barre list={lignes} sous={sous} secours={secours}><Share title={p.name} /></Barre>
    {(vs.length > 0 || brand || bud || rayonSoldes) && <section className="pp-sec" aria-labelledby="aller"><h2 id="aller">Pour comparer</h2><div className="chips">{vs.map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}{bud && <a href={bud.path}>{bud.h1}</a>}{brand && <a href={brand.path}>Tous les prix {brand.h1}</a>}{rayonSoldes && <a href={`/soldes/${c.slug}/`}>{`Soldes ${rayonSoldes}`}</a>}</div></section>}
    {fam && <p className="pp-fam"><a href={`/quand-acheter/${fam.slug}/`}>Quand acheter {fam.one} ?</a></p>}
    {near.length > 0 && <section className="pp-sec" aria-labelledby="proches"><h2 id="proches">{memeBudget ? "Dans le même budget" : "Alternatives"}</h2><div className="products">{near.map((x) => <ProductCard key={x.id} p={x} />)}</div></section>}
    {(before || after) && <nav className="pp-next" aria-label={`Autres produits : ${c.name}`}>{[[before, "Produit précédent", "prev"], [after, "Produit suivant", "next"]].map((x) => { const [q, l, r] = x as [typeof before, string, string]; return q && <a key={r} href={`/produit/${q.slug}/`} rel={r}>{q.image && <img src={q.image} srcSet={set(q.image)} sizes="84px" alt="" width={84} height={84} loading="lazy" />}<span><small>{l}</small>{q.name}</span></a>; })}</nav>}
  </>);
}
