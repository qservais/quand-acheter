// Plan du site, régénéré à chaque relevé. « lastmod » est le jour du dernier vrai changement, pas celui du relevé.
import { ficheOuverte } from "@/lib/fiche-ouverte";
export const dynamic = "force-static";
import type { MetadataRoute } from "next";
import { SITE_URL } from "../../config/site.mjs";
import { allProducts, byCategory, categories } from "@/lib/data";
import { families, members } from "@/lib/families";
import { indexee } from "@/lib/indexee";
import { HUB } from "@/lib/apple";
import { guideOk } from "@/lib/guides-silos";
import { PAYS } from "@/lib/pays-site";
import { collections } from "@/lib/collections";
import { tranches } from "@/lib/tranches";
import { pasChers } from "@/lib/pas-cher";
import { duels } from "@/lib/versus";
import { magasins } from "@/lib/magasins";
import { GUIDES } from "@/lib/guides";
import { rayonsSoldes } from "@/lib/soldes";
import { soldesMagasins, vraiesPromos, vraiesPromosOk } from "@/lib/soldes-silo";
import { LANGUE } from "@/lib/langue";
import { HUB as ELECTRO, hubOk } from "@/lib/silo-electro";
import { ADRESSE, mazout } from "@/lib/mazout";
import { changed, latest, latestAll } from "@/lib/changed";
import { magasinsBF } from "@/lib/black-friday";
import { coffrets, pagesCoffrets } from "@/lib/coffrets";
import { pagesTcg } from "@/lib/tcg-pages";
import { ensembleOk, jeux, RACINE as SORTIES } from "@/lib/tcg-sorties";
import { STORE } from "../../config/extension.mjs";
import { LETTRE } from "../../config/lettre.mjs";
export default function sitemap(): MetadataRoute.Sitemap {
  const u = (p: string) => `${SITE_URL}${p}/`, all = latestAll(), guides = GUIDES.map((g) => g.updated).sort().at(-1);
  return [...["", "/produits", "/baisses", "/barometre", "/quand-acheter", "/moins-cher", "/cyber-monday", "/soldes", "/idees-cadeaux", "/cuisine", "/comparer", "/marque", "/magasin", "/meilleur"].map((x) => ({ url: u(x), lastModified: all })),
    ...["/calendrier", "/ajouter", "/contact", "/a-propos", "/methodologie", "/mentions-legales", "/confidentialite", "/robot", "/assistant", ...(LETTRE.fr.liste && LETTRE.fr.modele ? ["/newsletter"] : []), ...(STORE ? ["/extension"] : [])].map((x) => ({ url: u(x) })), { url: u("/guides"), lastModified: guides },
    ...categories.filter((c) => !c.ferme).map((c) => ({ url: u(`/meilleur-moment-pour-acheter/${c.slug}`), lastModified: latest(byCategory(c.slug)) })),
    // wanneerkopen.com, déclassé pendant la mise à jour anti-spam de Google des 8-9 décembre 2026 : les gabarits néerlandais les plus minces (soldes par rayon, sélections) restent en ligne mais fermés aux moteurs.
    ...((LANGUE as string) === "nl" ? [] : rayonsSoldes().filter((c) => !c.ferme).map((c) => ({ url: u(`/soldes/${c.slug}`), lastModified: latest(byCategory(c.slug)) }))),
    // Filles du silo soldes (lib/soldes-silo) : en français seulement (absentes du site néerlandais), indexables seulement.
    ...(LANGUE === "fr" ? [{ url: u("/soldes/dates"), lastModified: all }, { url: u("/soldes/periode-d-attente"), lastModified: all },
      ...(vraiesPromosOk() ? [{ url: u("/soldes/vraies-promos"), lastModified: latest(vraiesPromos().map((x) => x.p)) }] : []),
      ...soldesMagasins().filter((x) => x.ok).map((x) => ({ url: SITE_URL + x.path, lastModified: latest(x.suivis) }))] : []),
    // Familles ouvertes aux moteurs seulement (lib/indexee, seuils de tous les silos) ; hub Apple sur le site belge en français seulement.
    ...families.filter(indexee).map((x) => ({ url: u(`/quand-acheter/${x.slug}`), lastModified: latest(members(x)) })),
    ...(LANGUE === "fr" && PAYS === "BE" ? [{ url: SITE_URL + HUB, lastModified: all }] : []),
    // Page d'entrée du silo électroménager (lib/silo-electro) : site belge en français, indexable seulement.
    ...(LANGUE === "fr" && PAYS === "BE" && hubOk() ? [{ url: SITE_URL + ELECTRO, lastModified: all }] : []),
    ...(mazout() ? [{ url: SITE_URL + ADRESSE, lastModified: mazout()!.jour }] : []),
    ...collections().filter((c) => c.ok && !((LANGUE as string) === "nl" && c.path.startsWith("/selection/"))).map((c) => ({ url: SITE_URL + c.path, lastModified: latest(c.items) })),
    ...magasins().filter((m) => m.ok).map((m) => ({ url: SITE_URL + m.path, lastModified: latest(m.items) })),
    ...[coffrets(), ...pagesCoffrets()].filter((x) => x.ok).map((x) => ({ url: SITE_URL + x.path, lastModified: latest(x.items) })),
    // Prochaines sorties de cartes : seulement les jeux avec au moins 2 dates officielles à venir et un rayon garni.
    ...(ensembleOk() ? [{ url: SITE_URL + SORTIES, lastModified: jeux().map((j) => j.modifie).sort().at(-1) }] : []), ...jeux().filter((j) => j.ok).map((j) => ({ url: SITE_URL + j.path, lastModified: j.modifie })),
    { url: u("/black-friday"), lastModified: all }, ...magasinsBF().filter((x) => x.ok).map((x) => ({ url: SITE_URL + x.path, lastModified: latest(x.m.items) })),
    ...tranches().filter((t) => t.ok).map((t) => ({ url: SITE_URL + t.path, lastModified: latest(t.items) })),
    ...pasChers().filter((x) => x.ok).map((x) => ({ url: SITE_URL + x.path, lastModified: latest(x.items) })),
    ...pagesTcg().filter((x) => x.ok).map((x) => ({ url: SITE_URL + x.path, lastModified: latest(x.items) })),
    ...duels().map((d) => ({ url: u(`/comparer/${d.slug}`), lastModified: latest([...d.a.list, ...d.b.list]) })),
    ...GUIDES.filter(guideOk).map((g) => ({ url: u(`/guides/${g.slug}`), lastModified: g.updated })),
    ...allProducts().filter(ficheOuverte).map((p) => ({ url: u(`/produit/${p.slug}`), lastModified: changed(p) }))];
}
