import fs from "node:fs";
// Retouches de code propres à la variante France (scripts/france.mjs) : [fichier du dépôt, texte exact, remplacement].
// Appliquées avant le préfixe /fr des adresses. Un texte introuvable (ou un correctif qui ne sert plus) bloque la construction.
// Pour écrire un lien vers le site belge dans un fichier transformé : href={"/"} (une expression, pas un attribut texte, n'est pas préfixée).
const FICHE = "src/app/produit/[slug]/page.tsx";
const RAYON = "src/app/meilleur-moment-pour-acheter/[cat]/page.tsx";
const QUAND = "src/app/quand-acheter/[slug]/page.tsx";
const REPONSE = "src/lib/reponse-prix.ts";
export const PATCHS = [
  // Sélections à petit prix : pas de « en Belgique » dans le titre français.
  ["src/lib/collections.ts", "`${c.name} à moins de ${mx} € : prix du jour en Belgique`", "`${c.name} à moins de ${mx} € : prix du jour`"],
  // Pages de marque et « meilleur pas cher » : pas de « Belgique » dans le titre ni le H1 français (40 pages /fr/marque/ sur 40 le portaient).
  ["src/lib/collections.ts", "title: `${b} Belgique : prix, promos et soldes`", "title: `${b} : prix, promos et soldes`"],
  ["src/app/marque/[slug]/page.tsx", "h1={`${c.h1} : prix et baisses en Belgique`}", "h1={`${c.h1} : prix et baisses`}"],
  ["src/lib/pas-cher.ts", "top ${n} au prix d’aujourd’hui en Belgique`", "top ${n} au prix d’aujourd’hui`"],
  // Assistant d'achat en France : données construites ici sous /fr/api/ (scripts/france.mjs, ASSISTANT), offres livrables en France, pays envoyé au serveur.
  ["src/components/Assistant.tsx", "fetch(`/api/assistant-rayon/${s}.json`)", "fetch(`/fr/api/assistant-rayon/${s}.json`)"],
  ["src/components/Assistant.tsx", 'fetch("/api/assistant.json")', 'fetch("/fr/api/assistant.json")'],
  ["src/components/Assistant.tsx", 'fetch("/api/assistant-guides.json")', 'fetch("/fr/api/assistant-guides.json")'],
  ["src/components/Assistant.tsx", "body: JSON.stringify(corps)", 'body: JSON.stringify({ ...corps, pays: "FR" })'],
  ["src/lib/assistant.ts", "offers(p).find((o) => o.stock && o.aff && !/amazon/i.test(o.id + o.url))", "offresPays(p).find((o) => o.stock && o.aff && !/amazon/i.test(o.id + o.url))"],
  ["src/lib/assistant.ts", 'import { offers } from "./offers";', 'import { offers } from "./offers";\nimport { offresPays } from "./fiche-pays";'],
  // Pays des pages : offres des magasins qui livrent la France, boutiques françaises, fiches France seulement (src/lib/pays-site.ts, src/lib/data.ts, src/lib/fiche-pays.ts).
  ["src/lib/pays-site.ts", 'export const PAYS: Pays = "BE";', 'export const PAYS: Pays = "FR";'],
  // France en ligne par définition dans la variante : toutes les jumelles sous /fr/ (src/lib/france.ts, EN_LIGNE).
  ["src/lib/france.ts", 'const EN_LIGNE = process.env.FRANCE_EN_LIGNE === "1";', "const EN_LIGNE = true;"],
  // Construction sous /fr : fichiers de Next dans /fr/_next (rangés là par « france.mjs apres »).
  ["next.config.ts", 'output: "export",', 'output: "export",\n  assetPrefix: "/fr",'],
  // Soldes françaises (arrêté du 27 mai 2019) au lieu des soldes belges, pour les mots « soldes » et « promo » et le conseil « quand acheter ».
  ["src/lib/events.ts", "export const sales = (y: number) =>", 'import { soldesFr } from "./soldes-fr";\nexport const sales = (y: number) => soldesFr(y).map((s, i) => ({ name: i ? "Soldes d’été" : "Soldes d’hiver", from: s.from, to: s.to }));\nexport const salesBe = (y: number) =>'],
  // Pas de période d'attente avant les soldes en France (règle belge, art. VI.29 CDE).
  ["src/lib/soldes.ts", "export const enAttente = (now = new Date()) =>", "export const enAttente = (_now = new Date()) => false;\nconst enAttenteBe = (now = new Date()) =>"],
  ["src/lib/when.ts", "Quand ont lieu les prochains soldes en Belgique ?", "Quand ont lieu les prochains soldes en France ?"],
  ["src/lib/when.ts", "Le deuxième dimanche de juin en Belgique.", "Le troisième dimanche de juin en France."],
  ["src/lib/when.ts", "Le deuxième dimanche de mai en Belgique.", "Le dernier dimanche de mai en France (ou le premier de juin, si c’est la Pentecôte)."],
  // Page entière : français de France, sans redirection de langue ni script « Vous êtes en France ? ».
  // Fiche : pas de comparaison à la médiane belge du rayon.
  ["src/app/produit/[slug]/page.tsx", "const AUTRE_PAYS = false;", "const AUTRE_PAYS = true;"],
  ["src/app/layout.tsx", '<html lang="fr-BE"', '<html lang="fr-FR"'],
  // Données structurées du site : langue fr-FR et zone Belgique + France (même #org et #site que le site belge).
  ["src/app/layout.tsx", 'description: "Prix high-tech relevés chaque jour en Belgique et historique des prix.", areaServed: "BE"', 'description: "Prix high-tech relevés chaque jour en Belgique, historique des prix et boutiques qui livrent en France.", areaServed: ["BE", "FR"]'],
  ["src/app/layout.tsx", 'inLanguage: "fr-BE", potentialAction', 'inLanguage: "fr-FR", potentialAction'],
  ["src/app/guides/[slug]/page.tsx", 'inLanguage: "fr-BE", mainEntityOfPage', 'inLanguage: "fr-FR", mainEntityOfPage'],
  ["src/app/layout.tsx", "title: { default: `J’achète ou j’attends ? Prix high-tech en Belgique | ${SITE_NAME}`", "title: { default: `J’achète ou j’attends ? Historique des prix et boutiques en France | ${SITE_NAME}`"],
  ["src/app/layout.tsx", 'openGraph: { type: "website", locale: "fr_BE"', 'openGraph: { type: "website", locale: "fr_FR"'],
  ["src/app/layout.tsx", 'description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique.",', 'description: "Historique des prix (relevés en Belgique), verdict « acheter maintenant ou attendre » et boutiques qui livrent en France.",'],
  ["src/app/layout.tsx", '{OUVERT && <script dangerouslySetInnerHTML={{ __html: SUIVRE }} />}', ""],
  ["src/app/layout.tsx", '{LANGUE === "fr" && <script src="/france.js" defer />}', ""],
  ["src/app/layout.tsx", '{LANGUE === "fr" && <a href="/fr/" hrefLang="fr-FR">Acheter en France</a>}', '<a href="/fr/">Acheter en France</a><a href={"/"} hrefLang="fr-BE">Prix en Belgique</a>'],
  // Aperçus et métadonnées : locale française ; les jumelles de pages belges sur les magasins belges restent hors index (lib/france, BELGES).
  ["src/lib/share.ts", 'import { langues } from "./langue";', 'import { langues } from "./langue";\nimport { ouverteFr } from "./france";'],
  ["src/lib/share.ts", 'openGraph: { type: "website" as const, locale: "fr_BE"', 'openGraph: { type: "website" as const, locale: "fr_FR"'],
  ["src/lib/share.ts", "alternates: { canonical: x.path,", "...(ouverteFr(x.path) ? {} : { robots: { index: false, follow: true } }),\n    alternates: { canonical: x.path,"],
  ["src/app/magasin/[slug]/page.tsx", "robots: { index: m.ok, follow: true }", "robots: { index: false, follow: true }"],
  ["src/app/black-friday/[slug]/page.tsx", "robots: { index: x.ok, follow: true }", "robots: { index: false, follow: true }"],
  // Lettre : belge (lib/france, BELGES), absente du plan /fr/ ; sa page restait ouverte.
  ["src/app/newsletter/page.tsx", "robots: { index: ouverte, follow: true }", "robots: { index: ouverte && false, follow: true }"],
  // Krëfel ne livre pas la France.
  ["src/app/magasin/page.tsx", '<p className="mg-pas">Pas encore comparé ici : <a href="https://sovrn.co/lq4d2ml" rel="sponsored nofollow noopener" target="_blank" data-m="Krëfel" data-z="magasins">Krëfel</a> (lien partenaire).</p>', ""],
  // Offres des partenaires belges : pas sur les pages France.
  ["src/components/Banniere.tsx", ".filter((x) => x.emplacements.includes(emplacement) &&", ".filter((x) => (false as boolean) && x.emplacements.includes(emplacement) &&"],
  // Offres des annonceurs Awin : marchands belges, pas sur la variante France.
  ["src/components/Banniere.tsx", 'if (cat && emplacement !== "accueil") offres.unshift', 'if ((false as boolean) && cat && emplacement !== "accueil") offres.unshift'],
  ["src/components/BonASavoir.tsx", "  const apercu = process.env.NODE_ENV", "  if (OFFRES) return null; // Offres de partenaires belges.\n  const apercu = process.env.NODE_ENV"],
  // Recherche : index français (/fr/api/recherche.json, scripts/france.mjs). Celui de la Belgique menait trois fois sur quatre à une fiche absente d'ici, avec des prix belges.
  ["src/components/Search.tsx", 'fetch("/api/recherche.json")', 'fetch("/fr/api/recherche.json")'],
  ["src/components/Search.tsx", 'fetch("/api/codes.json")', 'fetch("/fr/api/codes.json")'],
  ["src/components/Search.tsx", ': "Indisponible"}</b>', ': "Voir les boutiques"}</b>'],
  ["src/components/Filter.tsx", '{!i.stock && <span className="tag none">Indisponible</span>}', ""],
  ["src/components/Filter.tsx", '<b>{i.n > 1 && (!f.tri || f.tri === "prix") && <small className="des">dès </small>}{i.price}</b>', '{i.stock ? <b>{i.n > 1 && (!f.tri || f.tri === "prix") && <small className="des">dès </small>}{i.price}</b> : <b><small className="des">Voir les boutiques</small></b>}'],
  // Prix seulement belge : hors de la liste « en stock », mais le budget le garde, après les offres livrables.
  ["src/lib/resultats.ts", "if (max && (!x.stock || x.p > max)", "if (max && x.p > max"],
  ["src/app/api/recherche.json/route.ts", 'import { best } from "@/lib/offers";', 'import { offresPays } from "@/lib/fiche-pays";'],
  ["src/app/api/recherche.json/route.ts", "const o = best(p), g", 'const o = offresPays(p)[0] ?? { id: "", url: "", date: "", aff: false, stock: false, own: false, price: p.v.current, name: "" }, g'],
  ["src/app/api/recherche.json/route.ts", "o.stock || inStock(p) ? 1 : 0", "o.stock ? 1 : 0"],
  ["src/app/api/recherche.json/route.ts", 'import { inStock, navCategories', "import { navCategories"],
  ["src/components/TabBar.tsx", 'h === "/" ? p === "/"', 'h === "/fr/" ? p === "/fr/"'],
  // Suite des grands rayons : offres qui livrent la France, comme ProductCard ci-dessous.
  ["src/components/Sort.tsx", "fetch(`/api/rayon-suite/${suite}.json`)", "fetch(`/fr/api/rayon-suite/${suite}.json`)"],
  ["src/components/Sort.tsx", "<b>{v > 1 && <small className=\"des\">dès </small>}{EUR.format(p)}</b>", "{mag ? <b>{v > 1 && <small className=\"des\">dès </small>}{EUR.format(p)}</b> : <b><small className=\"des\">Voir les boutiques</small></b>}"],
  ["src/components/Sort.tsx", "{!st && <span", "{!st && mag && <span"],
  ["src/components/Sort.tsx", "{bas > 0 ?", "{!mag ? <><span>Plus bas en Belgique</span> <b>{EUR.format(bas > 0 ? bas : p)}</b></> : bas > 0 ?"],
  ["src/lib/cartes-rayon.ts", 'import { best } from "./offers";', 'import { best } from "./offers";\nimport { offresPays } from "./fiche-pays";'],
  ["src/lib/cartes-rayon.ts", "const o = best(p), g", "const o = offresPays(p)[0] ?? { stock: false, price: p.v.current, name: \"\" }, g"],
  // Noms de rayons à la française partout (pas seulement sur les pages qui chargent fr.css).
  ["src/components/Menu.tsx", "const Nom = ({ t }: { t: string }) => { const f = motFr(t); return f === t ? t : <><span className=\"mot-be\">{t}</span><span className=\"mot-fr\">{f}</span></>; };", "const Nom = ({ t }: { t: string }) => motFr(t);"],
  // Cartes produit : prix de la meilleure offre livrable en France ; sans elle, pas de prix (jamais Bol ni Coolblue).
  ["src/components/ProductCard.tsx", 'import { best } from "@/lib/offers";', 'import { best } from "@/lib/offers";\nimport { offresPays } from "@/lib/fiche-pays";'],
  ["src/components/ProductCard.tsx", "const q = quote(p), bo = best(p),", "const q = quote(p), fr = offresPays(p)[0], bo = fr ?? { ...best(p), stock: false, own: true },"],
  ["src/components/ProductCard.tsx", "const prix = bo.stock ? bo.price : p.v.current,", "const prix = bo.stock ? bo.price : fr ? fr.price : p.v.current,"],
  ["src/components/ProductCard.tsx", '{k?.prix ?? <b>{g && <small className="des">dès </small>}{eur(prix)}</b>}', '{!fr ? <b><small className="des">Voir les boutiques</small></b> : k?.prix ?? <b>{g && <small className="des">dès </small>}{eur(prix)}</b>}'],
  ["src/components/ProductCard.tsx", "{k?.sous ?? (!bo.own", "{(fr ? k?.sous : null) ?? (!bo.own"],
  ["src/components/ProductCard.tsx", "{q.change !== 0 && (bo.own || !bo.stock) && <span", "{fr && q.change !== 0 && (bo.own || !bo.stock) && <span"],
  // Plan du site /fr/sitemap.xml : celui du site belge, sous /fr, réduit aux pages France ouvertes aux moteurs, plus les pages propres à la France.
  ["src/app/sitemap.ts", 'import { ficheOuverte } from "@/lib/fiche-ouverte";', 'import { indexableFr } from "@/lib/fiche-pays";\nimport { ouverteFr } from "@/lib/france";'],
  ["src/app/sitemap.ts", "export default function sitemap(): MetadataRoute.Sitemap {", "export default function sitemap(): MetadataRoute.Sitemap { return tout().filter((x) => ouverteFr(new URL(x.url).pathname)); }\nfunction tout(): MetadataRoute.Sitemap {"],
  ["src/app/sitemap.ts", '...["", "/produits",', '...["/fr", "/fr/french-days", "/produits",'],
  ["src/app/sitemap.ts", "allProducts().filter(ficheOuverte)", "allProducts().filter(indexableFr)"],
  // Fiche produit France : offres des magasins qui livrent la France, puis les boutiques françaises ; historique marqué « relevé en Belgique »,
  // sauf sur les fiches France seulement (Costway : prix relevés en France, releveFr).
  [FICHE, 'import { elsewhere, ldJson, set } from "@/lib/market";', 'import { ldJson, set } from "@/lib/market";\nimport { ailleurs, aucune, indexableFr, offresPays, promoPays, releveFr } from "@/lib/fiche-pays";'],
  [FICHE, "b = best(p), n = offers(p).filter((o) => o.stock).length;", "b = offresPays(p)[0] ?? aucune(p, v.current), n = offresPays(p).filter((o) => o.stock).length;"],
  [FICHE, "const pr = promo(p), x", "const pr = promoPays(p), x"],
  [FICHE, "`${brief(p.name, 44)} : indisponible. Prix le plus bas : ${rond(v.minAll)}. Historique des prix et bons mois pour acheter.`",
    "`${brief(p.name, 44)} : ${ailleurs(p).length ? `où l’acheter en France (${ailleurs(p).slice(0, 3).map((o) => o.name).join(\", \")}), ` : \"\"}historique des prix relevés ${releveFr(p) ? `chez ${mag}` : \"en Belgique\"} (plus bas : ${rond(v.minAll)}) et bons mois pour acheter.`"],
  [FICHE, "robots: { index: ficheOuverte(p), follow: true }", "robots: { index: indexableFr(p), follow: true }"],
  [FICHE, "m = merchant(p.merchant), pr = promo(p0);", "m = merchant(p.merchant), pr = promoPays(p0);"],
  [FICHE, "const list = offers(p), autres = elsewhere(p.name, p.gtin, p.category).filter((o) => !list.some((x) => x.name === o.name)), top = vitrine(list)[0], cheap = best(p),",
    "const list = offresPays(p), autres = ailleurs(p).filter((o) => !list.some((x) => x.name === o.name)), top = vitrine(list)[0] ?? aucune(p, v.current), cheap = list[0] ?? aucune(p, v.current),"],
  // Données structurées Product : seulement avec une offre livrable en France.
  [FICHE, '...(stale(p) ? [] : [{ "@context": "https://schema.org", "@type": "Product",', '...(stale(p) || !list.length ? [] : [{ "@context": "https://schema.org", "@type": "Product",'],
  [FICHE, "{ q: `Quel est le prix le plus bas de ${p.name} ?`, a: `Le plus bas prix connu chez ${m.name} est",
    "...(!inS.length && autres.length && !releveFr(p) ? [{ q: `Où acheter ${p.name} en France ?`, a: `Nous ne relevons pas encore de prix chez une boutique qui livre la France. Comparez chez ${autres.map((o) => o.name).join(\", \")}. Le prix relevé en Belgique (${eur(v.current)}) donne un repère.` }] : []),\n    { q: `Quel est le prix le plus bas de ${p.name} ?`, a: `Le plus bas prix relevé${releveFr(p) ? \"\" : \" en Belgique,\"} chez ${m.name}${releveFr(p) ? \"\" : \",\"} est"],
  [FICHE, "<span>Notre avis</span>", "<span>Notre avis{releveFr(p) ? \"\" : \", d’après les prix relevés en Belgique\"}</span>"],
  [FICHE, "<Offres slug={p.slug}", "{(() => { const a = !list.some((o) => o.aff) && (autres.find((o) => o.aff && !/amazon/i.test(o.name)) ?? (!list.length ? autres.find((o) => !/amazon/i.test(o.name)) : undefined)); return a ? <p><a className=\"pp-buy\" href={a.url} rel={`${a.aff ? \"sponsored \" : \"\"}nofollow noopener`} target=\"_blank\" data-m={a.name} data-z=\"fiche\">Voir chez {a.name} <span aria-hidden=\"true\">↗</span></a></p> : null; })()}<Offres slug={p.slug}"],
  [FICHE, '<ul className="pp-else" aria-label="Comparer aussi">', '<ul className="pp-else" aria-label="Boutiques qui livrent la France">'],
  // Sans prix relevé en France : la phrase vient avant toutes les boutiques à consulter, Amazon compris.
  [FICHE, '<p className="po-t">Prix à vérifier chez le marchand</p>}',
    '<p className="po-t">Prix à vérifier chez le marchand</p>}{!list.length && <p className="po-best">{autres.length ? <>Pas encore de prix relevé chez une boutique qui livre la France. Cherchez ce modèle chez :</> : <>Ce modèle n’est vendu que par un magasin belge qui ne livre pas la France.</>}</p>}'],
  [FICHE, '<h2 id="prix">Évolution du prix</h2>', '<h2 id="prix">Évolution du prix{releveFr(p) ? "" : " en Belgique"}</h2>'],
  [FICHE, '<p className="pp-lead"><LeadVif', '<p className="pp-lead">{!releveFr(p) && "Relevés faits en Belgique : un repère de tendance pour la France. "}<LeadVif'],
  [FICHE, "chez {lead.nom} au {lead.jour}.", "chez {lead.nom}{releveFr(p) ? \"\" : \" (Belgique)\"} au {lead.jour}."],
  // Barre d'achat : sans offre livrable, pas de prix (jamais un prix de magasin belge) et la première boutique française.
  [FICHE, "<Barre list={lignes} sous={sous} secours={secours}><Share title={p.name} /></Barre>",
    '{list.length > 0 ? <Barre list={lignes} sous={sous} secours={secours}><Share title={p.name} /></Barre> : <div className="buybar"><div><b>En France</b><small>Pas encore de prix relevé</small></div>{(() => { const a = autres.find((o) => o.aff) ?? autres[0]; return a ? <a className="pp-buy" style={{ whiteSpace: "nowrap" }} href={a.url} rel={`${a.aff ? "sponsored " : ""}nofollow noopener`} target="_blank" data-m={a.name} data-z="barre">Voir chez {a.name} <span aria-hidden="true">↗</span></a> : null; })()}<Share title={p.name} /></div>}'],
  // Autres versions, modèle précédent, même budget, produit suivi : prix des seules offres livrables en France ; sinon pas de prix.
  [FICHE, "const o = best(x); return o.stock ? o.price : withVerdict(x).v.current; }, dispo = (x: typeof p0) => best(x).stock;", "const o = offresPays(x)[0]; return o?.stock ? o.price : withVerdict(x).v.current; }, dispo = (x: typeof p0) => !!offresPays(x)[0]?.stock;"],
  [FICHE, '{vers.map((x) => { const o = best(x); return', '{vers.map((x) => { const o = offresPays(x)[0]; return'],
  [FICHE, '<b>{o.stock ? eur(o.price) : "Indisponible"}</b>', '<b>{!o ? "Voir les boutiques" : o.stock ? eur(o.price) : "Indisponible"}</b>'],
  [FICHE, "const s0 = split(x.name, x.brand), bo = best(x);", "const s0 = split(x.name, x.brand), bo = offresPays(x)[0];"],
  [FICHE, '<strong>{bo.stock ? eur(bo.price) : "Indisponible"}</strong>', '<strong>{!bo ? "Voir les boutiques" : bo.stock ? eur(bo.price) : "Indisponible"}</strong>'],
  [FICHE, "const a = best(p), z = best(old.p); if (!a.stock || !z.stock || !old.same) return null;", "const a = offresPays(p)[0], z = offresPays(old.p)[0]; if (!a?.stock || !z?.stock || !old.same) return null;"],
  [FICHE, "p={(() => { const o = best(p); return o.stock ? o.price : 0; })()}", "p={(() => { const o = offresPays(p)[0]; return o?.stock ? o.price : 0; })()}"],
  // Pages « Quand acheter <modèle> » : prix et boutons des seules offres livrables en France, boutiques françaises ; plus bas connus marqués « Belgique ».
  [QUAND, 'import { best, offers, others, plusBas } from "@/lib/offers";',
    'import type { Product } from "@/lib/data";\nimport { plusBas } from "@/lib/offers";\nimport { aucune, offresPays } from "@/lib/fiche-pays";\nimport { livre, sansBoutiques, universDe } from "@/lib/pays";\nimport { Marchands, NOTE_LIENS } from "@/app/fr/commun";\nconst offers = (p: Product) => offresPays(p), best = (p: Product) => offers(p)[0] ?? aucune(p, p.history.at(-1)!.p), others = (p: Product) => offers(p).length;'],
  [QUAND, "rs = cadre(f, lignes(f))", "rs = cadre(f, lignes(f).filter((x) => livre(x.p.merchant)))"],
  [QUAND, ": membres(f))[0]", ": membres(f)).find((x) => livre(x.p.merchant))"],
  [QUAND, "const atLow = auPlusBasDe(f, tete)", "const atLow = auPlusBasDe(f, tete).filter((x) => livre(x.p.merchant))"],
  [QUAND, "Le plus bas prix connu de la famille est", "Le plus bas prix relevé en Belgique pour la famille est"],
  [QUAND, "<dt>Plus bas de ce modèle</dt>", "<dt>Plus bas de ce modèle (Belgique)</dt>"],
  [QUAND, "<dt>Plus bas de la famille</dt>", "<dt>Plus bas de la famille (Belgique)</dt>"],
  [QUAND, '<th scope="col">Plus bas connu</th>', '<th scope="col">Plus bas connu (Belgique)</th>'],
  [QUAND, "on = g.l.filter((x) => x.stock)", "on = g.l.filter((x) => best(x.p).stock)"],
  [QUAND, "!x.known || !x.stock || pb.jour ?", "!x.known || !best(x.p).stock || pb.jour ?"],
  // Plus bas jamais au-dessus du prix du jour : comparé à la meilleure offre livrable en France, pas à l'offre belge.
  [QUAND, "const pb = plusBas(x.p), o = best(x.p)", "const o = best(x.p), pb = plusBas(x.p, o)"],
  [QUAND, "<small>Indisponible</small>; })()", "<small>Voir les boutiques</small>; })()"],
  [QUAND, '"indisponibles"', '"voir les boutiques"'],
  // Phrase-réponse (src/lib/reponse-prix.ts) : le prix du jour est celui des offres livrables en France ; plus bas et dernier prix restent des relevés belges, dits comme tels.
  [REPONSE, "le prix neuf le plus bas en stock en Belgique pour", "le prix neuf le plus bas en stock, livré en France, pour"],
  [REPONSE, "aucune offre fiable en stock chez les magasins suivis pour", "aucune offre fiable en stock chez les magasins suivis qui livrent en France pour"],
  [REPONSE, "Dernier prix relevé :", "Dernier prix relevé en Belgique :"],
  [REPONSE, "Le plus bas prix connu pour la famille est", "Le plus bas prix connu en Belgique pour la famille est"],
  [REPONSE, "Le plus bas prix relevé pour la famille est", "Le plus bas prix relevé en Belgique pour la famille est"],
  [QUAND, "    {!sansMois(f.slug) && <><h2>Les mois favorables</h2>", '    {!sansBoutiques(f.cat) && <><h2>Où acheter en France</h2><Marchands requete={f.name} univers={universDe(f.cat)} zone="quand" /><p className="fr-note">{NOTE_LIENS}</p></>}\n    {!sansMois(f.slug) && <><h2>Les mois favorables</h2>'],
  // Accueil France = accueil belge (mêmes sections), titres pour la France.
  ["src/app/page.tsx", 'title: "J’achète ou j’attends ? Prix high-tech en Belgique | QuandAcheter", description: "Historique des prix et verdict « acheter maintenant ou attendre » pour les produits high-tech en Belgique."', 'title: "J’achète ou j’attends ? Historique des prix et boutiques en France | QuandAcheter", description: "Historique des prix, verdict « acheter maintenant ou attendre », soldes, French Days et Black Friday : le bon moment pour acheter en France."'],
  ["src/app/page.tsx", '<span className="sr">{fine("J’achète ou j’attends ? Prix high-tech en Belgique")}</span>', '<span className="sr">{fine("J’achète ou j’attends ? Le bon moment pour acheter en France")}</span>'],
  // Exemple du haut : prix d'un magasin belge, dit comme tel. « Les prix du moment » : d'abord les produits qui ont une offre livrée en France.
  ["src/app/page.tsx", '<small>{o.name}, {date(o.date)}</small>', '<small>{o.name}, {date(o.date)}{!livre(o.id) && <><br />prix belge</>}</small>'],
  ["src/app/page.tsx", 'import { best } from "@/lib/offers";', 'import { best } from "@/lib/offers";\nimport { offresPays } from "@/lib/fiche-pays";\nimport { livre } from "@/lib/pays";'],
  ["src/app/page.tsx", "byCategory(slug).filter((p) => p.image).map(withVerdict).sort((a, b) => ", "byCategory(slug).filter((p) => p.image).map(withVerdict).sort((a, b) => Number(offresPays(b).length > 0) - Number(offresPays(a).length > 0) || "],
  ["src/app/page.tsx", "partenairesDabord(uniques(deals.map((x) => x.p))).slice(0, 12)", "partenairesDabord(uniques(deals.map((x) => x.p)).filter((p) => offresPays(p).length > 0)).slice(0, 12)"],
  ["src/app/page.tsx", "Toutes les baisses</a>", "Baisses relevées en Belgique</a>"],
  ["src/app/page.tsx", '<th scope="col">Baisse du jour</th>', '<th scope="col">Baisse du jour en Belgique</th>'],
  ["src/app/page.tsx", "=== stem(p.name)) === i).slice(0, 10) }))].slice(0, 8)", "=== stem(p.name)) === i).slice(0, 10) }))].toSorted((a, b) => b.items.filter((p) => offresPays(p).length > 0).length - a.items.filter((p) => offresPays(p).length > 0).length).slice(0, 8)"],
  ["src/components/ProductCard.tsx", '{bo.stock && (bo.own || !!k?.sous) && <span className="pc-mag">{bo.name} · </span>}{auPlusBas ?', '{fr && bo.stock && (bo.own || !!k?.sous) && <span className="pc-mag">{bo.name} · </span>}{!fr ? <><span>Plus bas en Belgique</span> <b>{eur(bas)}</b></> : auPlusBas ?'],
  // Sans offre livrée en France, pas de badge d'avis : il jugeait un prix belge que la carte ne montre pas.
  ["src/components/ProductCard.tsx", '{(p.v.tone !== "none" || p.v.label === "Indisponible") && <span', '{fr && (p.v.tone !== "none" || p.v.label === "Indisponible") && <span'],
  // Rayons France : gabarit belge (grille, filtres, habillage), plus les boutiques françaises et des questions françaises.
  // Générations du rayon : ce sont des prix relevés en Belgique, le bloc le dit (les cartes autour écrivent déjà « Plus bas en Belgique »).
  ["src/components/facings/tech-generations.tsx", "<small>prix le plus bas en stock aujourd’hui</small>", "<small>prix le plus bas en stock aujourd’hui en Belgique</small>"],
  // « Bon moment aujourd'hui » : en France, seulement des fiches dont une boutique livre la France. Sinon le bloc donnait des prix belges sans le dire (31/12/2026).
  [RAYON, 'const candidats = cartes.filter((p) => p.v.tone === "good" &&', 'const candidats = cartes.filter((p) => offresPays(p).length > 0 && p.v.tone === "good" &&'],
  [RAYON, 'import { marqueDe } from "@/lib/marque";', 'import { marqueDe } from "@/lib/marque";\nimport { offresPays } from "@/lib/fiche-pays";'],
  [RAYON, 'import { verdictMois } from "@/lib/verdict-mois";', 'import { verdictMois } from "@/lib/verdict-mois";\nimport { Marchands, NOTE_LIENS, universDe } from "@/app/fr/commun";\nimport { nomCourt } from "@/lib/pays";'],
  [RAYON, '{faq.length > 0 && <section className="pp-faq qa-faq">', '<section aria-labelledby="fr-comparer"><h2 id="fr-comparer">Comparer les prix en France</h2><Marchands requete={nomCourt(c.one.replace(/^(un|une|des|le|la|les) /, ""))} univers={universDe(c.slug)} zone="fr-rayon" /><p className="fr-note">{NOTE_LIENS}</p></section>\n    {faq.length > 0 && <section className="pp-faq qa-faq">'],
  ["src/lib/when.ts", "Combien coûte ${c.one} en Belgique ?", "Combien coûte ${c.one} ?"],
];
// Fichiers ajoutés ou remplacés dans .france/ : [chemin, contenu].
export const FICHIERS = [
  // Le Worker France ne sert que /fr/* : des redirections du site belge (public/_redirects), seules celles des guides fusionnés, sous /fr/.
  ["public/_redirects", fs.readFileSync(new URL("../public/_redirects", import.meta.url), "utf8").split("\n").filter((l) => /^\/(guides|comparer)\//.test(l)).map((l) => `${l.replaceAll(/(^| )\//g, "$1/fr/")}\n`).join("")],
];
