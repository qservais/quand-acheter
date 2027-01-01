import Facts from "@/components/Facts";
import { duels } from "@/lib/versus";
import { coherent, page as share } from "@/lib/share";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Name from "@/components/Name";
import Plus from "@/components/Plus";
import TriModeles from "@/components/TriModeles";
import { finition, split } from "@/lib/title";
import { best, offers, others, plusBas } from "@/lib/offers";
import Remind from "@/components/Remind";
import ProductCard from "@/components/ProductCard";
import { families, members, rows, type Family, type Row } from "@/lib/families";
import { indexee } from "@/lib/indexee";
import Ariane from "@/components/Ariane";
import BlocSilos, { faqSilo, repereCourt, sansRepere } from "@/components/BlocSilos";
import Legende from "@/components/Legende";
import { ANORMAL, reponse, tenir } from "@/lib/reponse-prix";
import { sansMarque } from "@/lib/titres";
import QuandSilo from "@/components/QuandSilo";
import { estApple, HUB, PARENT, suivies } from "@/lib/apple";
import { estTv } from "@/lib/tv-silo";
// offreFiable reçoit toujours l’offre affichée par la page (variante France : offres livrables en France, france/patchs.mjs).
import { auPlusBas, offreFiable, statutDe } from "@/lib/prix-fiable";
import { pouces } from "@/lib/facings/tech/lire";
import { LANGUE } from "@/lib/langue";
import { PAYS } from "@/lib/pays-site";
import { crumbs } from "@/lib/market";
import { promos, rayonsSoldes } from "@/lib/soldes";
import { guideOk } from "@/lib/guides-silos";
import { GUIDES } from "@/lib/guides";
import { category, eur, merchant, MONTHS, rond } from "@/lib/data";
import { brief, modeleCourt } from "@/lib/title";
const court = (d?: string) => d ? new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "short", ...(new Date(d).getUTCFullYear() === new Date().getUTCFullYear() ? {} : { year: "numeric" as const }), timeZone: "UTC" }) : "";
import { ldJson, set } from "@/lib/market";
import { verdictMois } from "@/lib/verdict-mois";
import { FillePc } from "@/components/SiloPcPortables";
import SiloElectro from "@/components/SiloElectro";
import { EcouteursFille } from "@/components/EcouteursSilo";
import { SITE_NAME, SITE_URL } from "../../../../config/site.mjs";
import { ConsolesFille } from "@/components/ConsolesSilo";
import GalaxySilo from "@/components/GalaxySilo";
import { mereGs, sansMois } from "@/lib/galaxy-s";
import { SmartphonesFille } from "@/components/SmartphonesSilo";
import { estFille, ligneFiable, prix as prixFiable } from "@/lib/smartphones-silo";
// Filles du silo smartphones : seulement les fiches à prix fiable (lib/smartphones-silo, ligneFiable) ; les autres familles, inchangées.
const membres = (f: Family) => estFille(f.slug) ? members(f).filter((p) => prixFiable(p) != null) : members(f);
const lignes = (f: Family) => estFille(f.slug) ? rows(f).filter((x) => ligneFiable(x.p)) : rows(f);
export const dynamicParams = false;
export const generateStaticParams = () => families.map((f) => ({ slug: f.slug }));
const get = (s: string) => families.find((f) => f.slug === s);
// Prix d'accroche : en stock, en neuf, et pas plus de 1,5 fois le plus bas connu de la famille.
// Une offre de marketplace ou un pack hors de prix ne doit pas servir de « dès … » dans le titre.
const USAGE = /traces d.utilisation|refurb|reconditionn|occasion|seconde? ?(main|chance)/i;
// Le plancher ne compte que les offres neuves : un reconditionné moins cher ne doit pas écarter tous les prix neufs.
// Toutes les familles (lib/prix-fiable, offreFiable) : l'offre affichée doit avoir été vue dans les deux jours du dernier relevé et relevée au moins trois fois ;
// une offre isolée (deux relevés chez un vendeur tiers, plus revue depuis) ne fait jamais le « dès … ».
// Silo Galaxy S et sa sœur Z Fold/Flip (lib/galaxy-s) : en plus, seulement des fiches relevées depuis au moins 14 jours (known).
// L'offre affichée en stock suffit (offreFiable), même si le magasin de la fiche est épuisé : sinon le « dès … » du titre pouvait dépasser le prix de la phrase-réponse.
const accroche = (all: ReturnType<typeof rows>, connues = false) => { const neuf = all.filter((x) => offreFiable(x.p, best(x.p)) && !USAGE.test(x.p.name) && (!connues || x.known)), lo = Math.min(...all.filter((x) => x.known && !USAGE.test(x.p.name)).map((x) => x.lo));
  return neuf.filter((x) => !Number.isFinite(lo) || best(x.p).price <= lo * ANORMAL); };
// Offres d'entrée d'une page, du moins cher au plus cher : neuves, en stock, à prix fiable (lib/prix-fiable). Une seule liste pour le titre, la description,
// la phrase-réponse, « Les moins chers en stock » et la FAQ : le 22/12/2026, le titre de « TV Samsung » annonçait « dès 189 € », une annonce isolée que la FAQ écartait (219 €).
// D'abord les modèles que deux magasins au moins proposent (c'est là qu'on compare vraiment).
// Une annonce isolée d'un vendeur tiers de bol (un iPad de 2014 « neuf » à 130 €) ne passe plus devant ; elle complète la liste s'il manque des modèles.
// Seul bol a des vendeurs tiers : l'offre unique d'un magasin en direct (DreamLand, Coolblue, LG…) n'est pas « isolée ». Sinon la page PS5 annonçait 1 089 € chez bol au-dessus d'un tableau à 499,99 € chez DreamLand.
const entrees = (tete: Row[]) => tete.map((x) => ({ p: x.p, o: best(x.p) })).filter((y) => y.o.stock && offreFiable(y.p, y.o) && !USAGE.test(y.p.name))
  .map((y) => ({ ...y, n: 0 })).sort((a, b) => a.n - b.n || a.o.price - b.o.price);
// Le « dès … » (titre, description, fourchette « Prix ») : la première offre d'entrée, celle de la phrase-réponse, avec sa date, si elle peut porter une accroche
// (accroche : pas plus de 1,5 fois le plus bas connu ; silo Galaxy S, fiche connue) ; sinon la page ne donne aucun « dès … ».
const entreeDes = (tete: Row[], connues: boolean) => { const e = entrees(tete)[0]; return e && accroche(tete, connues).some((x) => x.p.id === e.p.id) ? e : undefined; };
const nb = (t: string) => t.replace(/ ([?!:;])/g, "\u00a0$1");
// Silos TV et Apple : l'ensemble qui fait les chiffres de tête (titre, description, « En stock », prix, au plus bas), le même que les blocs du silo (BlocSilos) :
// TV, les fiches dont la diagonale se lit (un support mural rangé avec les OLED n'en fait pas le prix d'entrée) ; Apple, les générations suivies (lib/apple, suivies).
const cadre = (f: Family, l: Row[]) => { if (estTv(f)) return l.filter((x) => x.p.category === "televiseurs" && pouces(x.p.name, "televiseurs") != null);
  if (!estApple(f.slug)) return l; const ok = new Set(suivies(f.slug, l.map((x) => x.p)).map((p) => p.id)); return l.filter((x) => ok.has(x.p.id)); };
// « Au plus bas » : après une vraie baisse (lib/prix-fiable, auPlusBas), pas un prix qui n'a jamais bougé ; même définition pour toutes les familles.
const auPlusBasDe = (_f: Family, l: Row[]) => l.filter((x) => auPlusBas(x.p));
// Fil d'Ariane : la mère du silo (lib/apple, PARENT ; hub Apple sur le site belge), sinon le rayon (et la mère Galaxy S pour ses filles) (silo TV : la mère /meilleur-moment-pour-acheter/televiseurs/).
const fil = (f: Family): [string, string][] => { const c = category(f.cat)!, m = PARENT[f.slug] ? families.find((x) => x.slug === PARENT[f.slug]) : undefined;
  if (LANGUE === "fr" && estApple(f.slug)) return [["Quand acheter", "/quand-acheter/"], ...(PAYS === "BE" ? [["Apple", HUB]] as [string, string][] : []), ...(m ? [[m.name, `/quand-acheter/${m.slug}/`]] as [string, string][] : [])];
  // Silo Galaxy S : les filles passent par leur mère (lib/galaxy-s, mereGs).
  const g = mereGs(f.slug);
  return [["Quand acheter", "/quand-acheter/"], [c.name, `/meilleur-moment-pour-acheter/${c.slug}/`], ...(g ? [[g.name, `/quand-acheter/${g.slug}/`]] as [string, string][] : [])]; };
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const f = get((await params).slug); if (!f) return {};
  // Titre : l'année et le prix du jour ; description : le prix daté, les mois et ce que la page montre en plus.
  // Une seule règle de prix par page (entreeDes) : le « dès … » est le prix de la phrase-réponse et de la FAQ, à la date de cette offre ; sinon ni le title ni la description n'en donnent.
  const rs = cadre(f, lignes(f)), e = entreeDes(rs, sansMois(f.slug)), min = e ? e.o.price : 0, bas = auPlusBasDe(f, rs).length;
  const an = new Date().getMonth() === 11 ? new Date().getFullYear() + 1 : new Date().getFullYear(), jour = court(e?.o.date);
  const mois = f.months.toSorted((a, b) => a - b).map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
  // Un modèle en vraie promo (au moins 5 % sous son plus bas des 30 jours précédents) : le titre le dit, la description donne la référence.
  // Titre : 60 signes au plus, la première écriture qui tient ; le nom du site n'est ajouté que s'il tient aussi (lib/titres, sansMarque).
  const pr = promos(estTv(f) || estApple(f.slug) ? rs.map((y) => y.p) : membres(f))[0], x = pr ? Math.round(pr.off * 100) : 0;
  const t0 = min ? [`Quand acheter ${f.one} en ${an} ? Meilleur moment, dès ${rond(min)}`, `Quand acheter ${f.one} en ${an} ? Dès ${rond(min)}`, `Quand acheter ${f.one} ? Dès ${rond(min)}`] : [`Quand acheter ${f.one} en ${an} ? Meilleur moment pour acheter`, `Quand acheter ${f.one} en ${an} ? Meilleur moment`];
  const enPromo = !pr ? [] : pr.mot === "soldes" ? [`Quand acheter ${f.one} en ${an} ? En soldes : −${x} % aujourd’hui`, `Quand acheter ${f.one} en ${an} ? En soldes : −${x} %`] : [`Quand acheter ${f.one} en ${an} ? En promo : −${x} % aujourd’hui`, `Quand acheter ${f.one} en ${an} ? En promo : −${x} %`];
  const ref = !pr ? "" : pr.mot === "soldes" ? `En soldes : ${brief(pr.p.name, 44)} à ${rond(pr.prix)} chez ${merchant(pr.p.merchant).name}, −${x} % par rapport au plus bas des 30 jours précédents (${rond(pr.bas)}).` : `En promo : ${brief(pr.p.name, 44)} à ${rond(pr.prix)} chez ${merchant(pr.p.merchant).name}, −${x} % par rapport au plus bas des 30 jours précédents (${rond(pr.bas)}).`;
  const title = [...enPromo, ...t0].find((t) => t.length <= 60) ?? `Quand acheter ${f.one} en ${an} ?`;
  const m = share({ title, absolute: sansMarque(title, SITE_NAME),
    // 155 signes au plus, par phrases entières (lib/reponse-prix, tenir) : la promo, le prix daté, les mois, puis la courbe si elle tient encore.
    description: tenir([ref, min ? [`Prix du ${jour} dès ${rond(min)}${bas ? `, ${bas} au plus bas après une baisse` : ""}.`, `Prix du ${jour} dès ${rond(min)}.`] : "",
      sansMois(f.slug) ? `Prix des ${f.name} relevés chaque jour.` : [`Mois habituellement favorables pour acheter ${f.one} : ${mois} (repère habituel).`, `Mois habituellement favorables : ${mois} (repère habituel).`], "Courbe de prix de chaque modèle."]), path: `/quand-acheter/${f.slug}/`, img: `quand-${f.slug}` });
  // Famille sous le seuil d’un silo (lib/indexee) : en ligne, hors index et hors plan du site.
  return indexee(f) ? m : coherent({ ...m, robots: { index: false, follow: true } });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const f = get((await params).slug); if (!f) notFound();
  // TV : la page entière sur les téléviseurs (cadre) ; Apple : toutes les fiches de la famille restent listées, les chiffres de tête suivent le cadre.
  const c = category(f.cat)!, all = estTv(f) ? cadre(f, lignes(f)) : lignes(f), tete = cadre(f, all), pr = promos(estTv(f) || estApple(f.slug) ? tete.map((x) => x.p) : membres(f))[0], m = new Date().getMonth() + 1;
  // En stock chez au moins un magasin, à son meilleur prix : un modèle épuisé chez le magasin de sa fiche mais vendu ailleurs (DreamLand, Bol…) compte aussi.
  // « En stock » : les fiches du cadre en stock ; « Prix » (fourchette) : à partir du « dès … » du titre (entreeDes), le prix de la phrase-réponse ;
  // moins chers et FAQ : la même liste d'offres d'entrée (entrees).
  const dispo = all.map((x) => ({ x, o: best(x.p) })).filter((y) => y.o.stock), here = dispo.map((y) => y.x), enStock = tete.filter((x) => best(x.p).stock).length, des = entreeDes(tete, sansMois(f.slug))?.o.price ?? 0;
  const day = all.map((x) => x.p.lastSeen).sort().at(-1)!, date = (d: string) => new Date(d).toLocaleDateString("fr-BE", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  // Moins cher du jour et plus bas connu : sur le cadre (silos TV et Apple) ; ailleurs le cadre est la famille entière. Un « plus bas connu » au-dessus du prix du jour ne se dit pas.
  const dispoT = tete.map((x) => ({ x, o: best(x.p) })).filter((y) => y.o.stock && offreFiable(y.x.p, y.o)), silo = estTv(f) || estApple(f.slug);
  // Fourchette « Prix » : du prix d'accroche (des, le « dès … » du titre) au plus cher des modèles neufs en stock à prix fiable de toute la page (tableau « Prix par modèle »),
  // et non de la seule sélection d'accroche (pas plus de 1,5 fois le plus bas connu), qui annonçait « 809 € à 1 109 € » au-dessus d'un tableau allant bien plus haut.
  const prixMax = Math.max(des, ...dispo.filter((y) => offreFiable(y.x.p, y.o) && !USAGE.test(y.x.p.name)).map((y) => y.o.price));
  const cheap = [...dispoT].sort((a, b) => a.o.price - b.o.price)[0], f0 = tete.filter((x) => x.known && !USAGE.test(x.p.name)).sort((a, b) => a.lo - b.lo)[0], floor = f0 && ((silo && des && f0.lo > des) || (cheap && f0.lo > cheap.o.price)) ? undefined : f0; /* jamais un « plus bas connu » au-dessus du moins cher du jour (casque Sony : 38,29 € annoncé, 32,99 € en rayon) */
  // Le moins cher en neuf (entrees) : un article d'occasion ou de seconde chance ne répond pas à la question ; les modèles vendus par plusieurs magasins d'abord.
  const suivisDabord = entrees(tete);
  const moins = suivisDabord[0];
  // Une annonce isolée moins chère existe : on le dit (FAQ et sous le bloc), sans la mettre en avant.
  const isolee = moins ? tete.map((x) => ({ p: x.p, o: best(x.p), n: 1 })).filter((y) => y.o.stock && !USAGE.test(y.p.name) && y.o.price < moins.o.price && statutDe(y.p, y.o).statut === "a-confirmer" && statutDe(y.p, y.o).raison !== "ancien").sort((a, b) => a.o.price - b.o.price)[0] : undefined; // prix à confirmer (lib/statut-prix) : montré à part, jamais caché, quel que soit le magasin
  const noteIsolee = isolee ? ` Un prix moins cher, relevé depuis trop peu de jours pour être confirmé, démarre à ${eur(isolee.o.price)} chez ${isolee.o.name} : vérifiez le modèle avant d’acheter.` : "";
  // Phrase-réponse (lib/reponse-prix) : l'offre de « Les moins chers en stock » et de la FAQ, le plus bas de la famille ; sans offre fiable, le dernier prix relevé.
  const der = moins ? undefined : tete.filter((x) => !USAGE.test(x.p.name)).map((x) => ({ x, h: x.p.history.at(-1)! })).sort((a, b) => b.h.d.localeCompare(a.h.d) || a.h.p - b.h.p)[0];
  const rep = reponse({ un: f.one, jour: date(moins ? moins.o.date : day), offre: moins && { prix: eur(moins.o.price), magasin: moins.o.name, modele: modeleCourt(moins.p.name) }, isolee: isolee && { prix: eur(isolee.o.price), magasin: isolee.o.name },
    plancher: floor && { prix: eur(floor.lo), jour: date(floor.low.d), archive: !!floor.low.a, ratio: moins && moins.o.price / floor.lo, autre: moins && floor.p.id !== moins.p.id ? modeleCourt(floor.p.name) : undefined }, dernier: der && { prix: eur(der.h.p), magasin: merchant(der.x.p.merchant).name, modele: modeleCourt(der.x.p.name), jour: date(der.h.d) }, enStock });
  const atLow = auPlusBasDe(f, tete), next = f.months.toSorted((a, b) => a - b).find((x) => x >= m) ?? Math.min(...f.months);
  const faq = [
    // Première question : la phrase-réponse du haut de page, mot pour mot.
    ...(rep ? [{ q: `Combien coûte ${f.one} aujourd’hui ?`, a: `${rep} Source : relevés quotidiens de QuandAcheter (notre méthode).` }] : []),
    { q: `Quel est le meilleur moment pour acheter ${f.one} ?`, a: repereCourt(f.answer) },
    ...faqSilo(f),
    ...(sansMois(f.slug) ? [] : [{ q: `Faut-il acheter ${f.one} en ${MONTHS[m - 1]} ?`, a: f.months.includes(m) ? `${MONTHS[m - 1][0].toUpperCase() + MONTHS[m - 1].slice(1)} est un mois habituellement favorable (repère habituel). Le prix du jour et la courbe de chaque modèle comptent davantage.` : `${MONTHS[m - 1][0].toUpperCase() + MONTHS[m - 1].slice(1)} n’est pas un mois habituellement favorable ; le prochain est ${MONTHS[next - 1]} (repère habituel). Le prix du jour et la courbe de chaque modèle comptent davantage.` }]),
    // « Où acheter X le moins cher ? » : le modèle et le magasin les moins chers du jour, tous marchands confondus.
    ...(moins ? [{ q: `Où acheter ${f.one} le moins cher ?`, a: `Au ${date(moins.o.date)}, le moins cher en stock est ${moins.p.name}, à ${eur(moins.o.price)} chez ${moins.o.name}.${noteIsolee + (floor ? ` Le plus bas prix connu de la famille est ${eur(floor.lo)} (${floor.p.name}, le ${date(floor.low.d)}).` : "")}` }]
      : cheap ? [{ q: `Quel est le prix le plus bas aujourd’hui ?`, a: `${cheap.x.p.name} à ${eur(cheap.o.price)}, au ${date(cheap.o.date)}.${floor ? ` Le plus bas prix connu de la famille est ${eur(floor.lo)} (${floor.p.name}, le ${date(floor.low.d)}).` : ""}` }] : []),
    ...f.points.map(([q, a]) => ({ q, a })),
  ];
  // « CPU 18 Cœurs / GPU 40 Cœurs » et « 18 CPU / 40 GPU » : une seule écriture, et « 48 Go » ne se coupe pas.
  const cfg = (s: string) => s.replace(/(\d)mm\b/g, "$1 mm").replace(/CPU (\d+) C(?:œ|oe)urs\s*\/\s*GPU (\d+) C(?:œ|oe)urs/i, "CPU $1 / GPU $2").replace(/^(\d+) CPU\s*\/\s*(\d+) GPU$/i, "CPU $1 / GPU $2").replace(/(\d) (Go|To)\b/g, "$1\u00a0$2");
  // Versions d'un même modèle regroupées : le nom une fois, puis une ligne par configuration (puce, mémoire, stockage).
  // Couleurs et claviers d'une même configuration tiennent sur une ligne : son prix est celui de la moins chère, de préférence en AZERTY.
  const groups = (() => { const m = new Map<string, typeof all>(); for (const x of all.slice(0, 80)) { const b = split(x.p.name, x.p.brand).base.toLowerCase(); (m.get(b) ?? m.set(b, []).get(b)!).push(x); }
    return [...m].map(([, l]) => { const base = split(l[0].p.name, l[0].p.brand).base; const sp = new Map(l.map((x) => [x, split(x.p.name, x.p.brand).specs.map(cfg)])), common = l.length > 1 ? sp.get(l[0])!.filter((s) => l.every((x) => sp.get(x)!.includes(s))) : [];
      const lines = new Map<string, typeof all>(); for (const x of l) { const k = sp.get(x)!.filter((s) => !common.includes(s) && !finition(s)).join(" · "); (lines.get(k) ?? lines.set(k, []).get(k)!).push(x); }
      const ord = (x: (typeof all)[number]) => [Number(!x.stock), best(x.p).price, Number(!/AZERTY/i.test(x.p.name))];
      return { base, l, common: common.filter((s) => !finition(s)), lines: [...lines].map(([label, r]) => { const fin = [...new Set(r.flatMap((x) => sp.get(x)!.filter((s) => finition(s) && !common.includes(s))))];
        const x = r.toSorted((a, b) => { const p = ord(a), q = ord(b); return p[0] - q[0] || p[1] - q[1] || p[2] - q[2]; })[0];
        const coul = fin.filter((s) => !/^(AZERTY|QWERTY)$/i.test(s)), clav = fin.filter((s) => /^(AZERTY|QWERTY)$/i.test(s)).sort();
        return { label, x, fin: [coul.length > 1 ? `${coul.length} ${coul.every((c) => !/\b(bracelet|boucle|band|loop)\b/i.test(c)) ? "couleurs" : "finitions"}` : coul[0], clav.join(" ou ")].filter(Boolean).join(" · ") }; })
        // En stock d’abord, la moins chère en tête : les lignes repliées sont les moins utiles.
        .sort((a, b) => Number(!a.x.stock) - Number(!b.x.stock) || best(a.x.p).price - best(b.x.p).price) }; }); })();
  // Haut de page : le verdict du mois (mois favorables du modèle) et les trois modèles en stock les moins chers aujourd'hui, un par modèle, en neuf.
  const v = sansMois(f.slug) ? null : verdictMois(f.months);
  const trois = (() => { const vus = new Set<string>(); return suivisDabord.filter((y) => y.p.image)
    .filter((y) => { const k = split(y.p.name, y.p.brand).base.toLowerCase(); return !vus.has(k) && !!vus.add(k); }).slice(0, 12); })();
  // Bloc de décision : le moins cher en neuf (moins), comparé à son propre plus bas ; le plus bas d'un autre modèle de la famille reste un repère, jamais un écart.
  const cle = (p: Row["p"]) => split(p.name, p.brand).base.toLowerCase(), autres = moins ? trois.filter((y) => cle(y.p) !== cle(moins.p) ).slice(0, 3) : [];
  const suivi = (p: Row["p"], o: ReturnType<typeof best>) => { const x = all.find((y) => y.p.id === p.id), b = plusBas(p, o); return x?.known && !b.jour ? { ...b, k: o.price / b.p - 1 } : undefined; };
  const sm = moins && suivi(moins.p, moins.o);
  const sib = families.filter((x) => x.cat === f.cat && x.slug !== f.slug && indexee(x)), guides = GUIDES.filter((g) => g.cat === f.cat && guideOk(g)).slice(0, 4);
  const ld = [crumbs(...fil(f), [f.name]),
    { "@context": "https://schema.org", "@type": "FAQPage", dateModified: day, mainEntity: faq.map((x) => ({ "@type": "Question", name: x.q, acceptedAnswer: { "@type": "Answer", text: x.a } })) },
    { "@context": "https://schema.org", "@type": "ItemList", name: f.name, itemListElement: all.slice(0, 30).map((x, i) => ({ "@type": "ListItem", position: i + 1, name: x.p.name, url: `${SITE_URL}/produit/${x.p.slug}/` })) }];
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(ld) }} />
    <Ariane l={fil(f)} />
    <div className="qa-top"><div className="qa-l">
    <h1 className="qa-h1">Quand acheter {f.one}{"\u00a0"}?</h1>
    {moins ? <section id="qa-prix" className="qa-dec" aria-label="Prix du jour">
      <p className="qa-px"><small>{isolee ? "Meilleur prix neuf confirmé, relevé le" : "Meilleur prix neuf, relevé le"} <time dateTime={moins.o.date}>{date(moins.o.date)}</time></small><strong>{eur(moins.o.price)}</strong></p>
      <a className="qa-mod" href={`/produit/${moins.p.slug}/`}>{moins.p.image && <img src={moins.p.image} srcSet={set(moins.p.image)} sizes="72px" alt="" width={72} height={72} />}<span><b>{brief(moins.p.name, 64)}</b><small>chez {moins.o.name}</small></span></a>
      {moins.o.url && <a className="qa-go" href={moins.o.url} rel={`${moins.o.aff ? "sponsored " : ""}nofollow noopener`} target="_blank" data-m={moins.o.name} data-z="quand">Voir chez {moins.o.name} ↗</a>}
      <dl><div><dt>Plus bas de ce modèle</dt><dd>{sm ? <><b>{eur(sm.p)}</b> <small>le {date(sm.d)}, chez {merchant(moins.p.merchant).name}</small> <em>{sm.k < 0.005 ? "prix du jour au même niveau" : `+${Math.round(sm.k * 100)} % aujourd’hui`}</em></> : <small>Historique trop court pour comparer, suivi depuis le {date(moins.p.history[0].d)}</small>}</dd></div>
        {floor && floor.p.id !== moins.p.id && <div><dt>Plus bas de la famille</dt><dd><b>{eur(floor.lo)}</b> <small>le {date(floor.low.d)}, pour un autre modèle : {brief(floor.p.name, 48)}{all.some((x) => x.lo < floor.lo) && ", parmi les modèles suivis depuis deux semaines"}</small></dd></div>}
        {isolee && <div><dt>Prix à confirmer</dt><dd><b>{eur(isolee.o.price)}</b> <small>chez {isolee.o.name}, relevé depuis peu : {brief(isolee.p.name, 48)}</small></dd></div>}</dl>
      {[moins, ...autres].some((x) => x.o.aff) && <p className="muted">Liens rémunérés : certains magasins nous versent une commission, sans changer votre prix.</p>}
    </section> : null}
    {v && <p className="qa-vd"><em className={v.bon ? undefined : "rz-att"}>{v.texte}</em> <small>(repère habituel)</small></p>}
    {rep && <p className="qa-rep">{rep} Source : relevés quotidiens de QuandAcheter (<a href="/methodologie/">notre méthode</a>).</p>}
    {!v && <p className="lead">{repereCourt(f.answer)}</p>}
    {pr && (pr.mot === "soldes" ? <p className="stat">Soldes vérifiés : <a href={`/produit/${pr.p.slug}/`}>{pr.p.name}</a> à {eur(pr.prix)} chez {merchant(pr.p.merchant).name}, −{Math.round(pr.off * 100)} % par rapport au plus bas des 30 jours précédents ({eur(pr.bas)}).</p>
      : <p className="stat">Promo vérifiée : <a href={`/produit/${pr.p.slug}/`}>{pr.p.name}</a> à {eur(pr.prix)} chez {merchant(pr.p.merchant).name}, −{Math.round(pr.off * 100)} % par rapport au plus bas des 30 jours précédents ({eur(pr.bas)}).</p>)}
    {here.length > 0 && enStock > 0 && <Facts items={[{ l: "En stock", v: enStock }, ...(des ? [{ l: "Prix", v: des >= prixMax ? rond(des) : <>{rond(des)} à {rond(prixMax)}</> }] : []), ...(atLow.length ? [{ l: "Au plus bas après une baisse", v: atLow.length }] : []), ...(moins ? [] : [{ l: "Prix du", v: <time dateTime={day}>{date(day)}</time> }])]} />}
    </div>
    {autres.length > 0 && <aside className="qa-3" aria-labelledby="qa-3-t"><h2 id="qa-3-t">Les autres modèles, au moins cher</h2>
      {/* Accès direct au magasin (data-z="quand" : clics comptés dans le pilote) ; la carte mène toujours à la fiche et à son historique. */}
      <ol role="list">{autres.map(({ p, o }) => { const h = suivi(p, o); return <li key={p.id}><a href={`/produit/${p.slug}/`}><img src={p.image!} srcSet={set(p.image!)} sizes="80px" alt="" width={80} height={80} /><span><b>{brief(p.name, 64)}</b><small><strong>{eur(o.price)}</strong> chez {o.name}</small><small>{h ? `Son plus bas : ${eur(h.p)}, le ${court(h.d)}` : `Suivi depuis le ${court(p.history[0].d)}`}</small></span></a>{o.url && <a className="qa-go" href={o.url} rel={`${o.aff ? "sponsored " : ""}nofollow noopener`} target="_blank" data-m={o.name} data-z="quand" aria-label={`Voir chez ${o.name}`}>Voir ↗</a>}</li>; })}</ol>
      <p className="muted">Prix du <time dateTime={day}>{date(day)}</time>, en neuf.</p>
      {isolee && <p className="muted">D’abord les prix confirmés par plusieurs relevés.</p>}</aside>}
    </div>
    <BlocSilos f={f} />
    <SmartphonesFille f={f} />
    {!sansMois(f.slug) && <><h2>Les mois favorables</h2>
    {/* Mois saisis à la main (config/families.mjs), pas tirés des relevés : la page le dit. */}
    <p className="lead">{repereCourt(v ? sansRepere(f.answer) : f.answer)}</p>
    {/* Un mois favorable mène aux prix du jour de la page : les moins chers en stock, sinon le tableau par modèle. */}
    <ol className="year qa-ru">{MONTHS.map((n, i) => { const on = f.months.includes(i + 1), nom = n[0].toUpperCase() + n.slice(1); return <li key={n} className={`${on ? "best" : ""}${m === i + 1 ? " now" : ""}`}>{on ? <a href={moins ? "#qa-prix" : "#qa-modeles"} aria-label={`${nom}, mois favorable : voir les prix du moment`}><span>{nom}</span></a> : <span>{nom}</span>}{m === i + 1 && <small>ce mois-ci</small>}</li>; })}</ol>
    <p className="muted">Encadrés, les mois favorables : repère habituel, pas encore mesuré par nos relevés.</p>
    <Remind id={f.slug} months={f.months} /></>}
    <EcouteursFille f={f} />
    <div className="qa-tt"><h2 id="qa-modeles">Prix par modèle</h2>{groups.filter((g) => g.l.some((x) => best(x.p).stock)).length > 2 && <TriModeles />}</div>
    <div className="qa-wrap" tabIndex={0} role="group" aria-label={`Prix : ${f.name}`}><table id="qa-table" className="qa-table qa-pm"><Legende t={`${f.name} : prix par modèle`} d={day} /><thead><tr><th scope="col">Modèle</th><th scope="col">Aujourd’hui</th><th scope="col">Plus bas connu</th><th scope="col">Écart</th></tr></thead>
      {groups.map((g) => { const one = g.l.length === 1, br = g.l[0].p.brand, nom = br && !g.base.toLowerCase().startsWith(br.toLowerCase()) ? `${br} ${g.base}` : g.base, cache = g.lines.length > 5 ? g.lines.length - 4 : 0, img = g.l.find((x) => x.p.image)?.p.image, on = g.l.filter((x) => x.stock), sur = on.filter((x) => offreFiable(x.p, best(x.p))), px = (sur.length ? sur : on).map((x) => best(x.p).price); // « dès » : prix fiables d’abord (lib/prix-fiable)
        // Clés de tri (TriModeles) : prix en stock le plus bas ; plus petit écart avec le plus bas, là où il se compare.
        const ec = g.l.flatMap((x) => { const o = best(x.p); if (!o.stock) return []; const h = suivi(x.p, o); return h ? [h.k] : []; });
        return <tbody key={g.base} className={one ? undefined : "qa-g"} data-p={px.length ? Math.min(...px) : undefined} data-g={ec.length ? Math.max(0, Math.min(...ec)).toFixed(4) : undefined}>
          {!one && <tr className="qa-gh"><th colSpan={4} scope="rowgroup"><span className="qa-gt">{img ? <img className="qa-img" src={img} alt="" width={56} height={56} loading="lazy" decoding="async" /> : <span className="qa-img" aria-hidden="true" />}<span><b>{nom}</b><small>{[...g.common, `${g.l.length} versions`, px.length ? `dès ${eur(Math.min(...px))}` : "indisponibles"].join(" · ")}</small></span></span></th></tr>}
          {(one ? [{ label: "", x: g.l[0], fin: "" }] : g.lines).map(({ label, x, fin }, i) => { /* Plus bas jamais au-dessus du prix du jour (lib/offers, plusBas) ; pb.jour : l'offre d'un autre magasin est passée sous l'historique de la fiche, ni écart ni « Au plus bas » (lib/prix-fiable, règle 2). */ const pb = plusBas(x.p), o = best(x.p), gap = o.stock && pb.p ? o.price / pb.p - 1 : x.gap; return <tr key={x.p.id} className={one ? undefined : `qa-v${cache && i >= 4 ? " qa-x" : ""}`}><th scope="row"><a href={`/produit/${x.p.slug}/`}>{one ? <>{x.p.image ? <img className="qa-img" src={x.p.image} alt="" width={56} height={56} loading="lazy" decoding="async" /> : <span className="qa-img" aria-hidden="true" />}<Name name={x.p.name} /></> : <span className="nm"><span className="sr">{nom}, </span><span className="nm-b">{label || fin || (g.lines.length > 1 ? "Version non précisée" : `La moins chère des ${g.l.length}`)}</span>{label && fin && <small>{fin}</small>}</span>}</a></th><td>{(() => { const o = best(x.p); return o.stock ? <><b>{eur(o.price)}</b>{others(x.p) > 0 && <small>{o.name}</small>}{!offreFiable(x.p, o) && <small>Annonce isolée</small>}</> : <small>Indisponible</small>; })()}</td><td className="qa-low">{x.known ? <><small className="qa-lb">{one ? "Plus bas connu" : "Plus\u00a0bas"}</small>{" "}{eur(pb.p)}{" "}<small>{one ? date(pb.d) : `le\u00a0${court(pb.d).replaceAll(" ", "\u00a0")}`}</small></> : <small>Suivi depuis le {one ? date(x.p.history[0].d) : court(x.p.history[0].d)}</small>}</td><td className={!x.known || !x.stock || pb.jour ? "qa-nil" : undefined}>{!x.known || !x.stock || pb.jour ? <small>{!x.known ? "Historique court" : pb.jour ? "Pas comparable" : "Pas de prix du jour"}</small> : gap < 0.005 ? (auPlusBas(x.p) ? <span className="lowtag">Au plus bas</span> : <small>Prix stable</small>) : `+${Math.round(gap * 100)} %`}</td></tr>; })}
          {cache > 0 && <tr className="qa-mr"><td colSpan={4}><Plus n={cache} /></td></tr>}
        </tbody>; })}</table></div>
    <ConsolesFille f={f} />
    <FillePc f={f} />
    <GalaxySilo slug={f.slug} />
    <SiloElectro cat={f.cat} famille={f} />
    <section className="pp-faq qa-faq"><h2>Questions fréquentes</h2>{faq.map((x, i) => <details key={x.q} className="acc" open={i === 0}><summary>{nb(x.q)}</summary><p>{x.a}</p></details>)}</section>
    {here.length > 1 && <><h2>Modèles en stock</h2><div className="products">{here.filter((x) => x.p.image).slice(0, 8).map((x) => <ProductCard key={x.p.id} p={x.p} />)}</div></>}
    {guides.length > 0 && <><h2>Bien choisir</h2><div className="gl">{guides.map((g) => <a key={g.slug} href={`/guides/${g.slug}/`}><span><b>{g.title}</b><small>{g.description}</small></span></a>)}</div></>}
    {(() => { const l = duels().filter((d) => [d.a, d.b].some((m) => m.list.some((x) => all.some((y) => y.p.id === x.id)))).slice(0, 10); return l.length > 0 && <><h2>Comparer</h2><div className="chips">{l.map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}</div></>; })()}
    <h2>Voir aussi</h2><div className="chips"><a href={`/meilleur-moment-pour-acheter/${c.slug}/`}>Quand acheter {c.one}</a>{rayonsSoldes().some((x) => x.slug === c.slug) && <a href={`/soldes/${c.slug}/`}>Soldes {(/^.[a-zà-ÿ]/.test(c.name) ? c.name[0].toLowerCase() + c.name.slice(1) : c.name)}</a>}{sib.map((x) => <a key={x.slug} href={`/quand-acheter/${x.slug}/`}>Quand acheter {x.one}</a>)}</div>
    {estTv(f) ? <QuandSilo silo="tv" ici={`/quand-acheter/${f.slug}/`} /> : estApple(f.slug) && <QuandSilo silo="apple" ici={`/quand-acheter/${f.slug}/`} />}
  </>);
}
