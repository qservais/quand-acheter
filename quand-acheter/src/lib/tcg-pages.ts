// Cartes à collectionner : une page par jeu et par format de produit scellé (/meilleur/display-pokemon/, /meilleur/coffret-dresseur-elite-pokemon/…)
// et par extension quand assez de produits portent son nom (/meilleur/pokemon-regne-delta/). Format, extension et édition viennent du nom de la fiche ; prix, magasin et verdict, de la fiche.
import { category, live, withVerdict, type Category } from "./data";
import { buyable, order, price, solo, type Item } from "./collections";
import { format } from "./facings/tcg";
import { LANGUE } from "./langue";
import { tcgVers } from "../../config/langues.mjs";
// Une page n'existe qu'à partir de 4 produits en stock ; elle n'est proposée à Google qu'à partir de 8 (format) ou 6 (extension).
export const PAGE = 4;
const MIN = 8, MIN_EXT = 6;
export type Jeu = { cat: string; slug: string; nom: string };
export const JEUX_PAGES: Jeu[] = [
  { cat: "cartes-pokemon", slug: "pokemon", nom: "Pokémon" }, { cat: "cartes-magic", slug: "magic", nom: "Magic" }, { cat: "cartes-lorcana", slug: "lorcana", nom: "Lorcana" },
  { cat: "cartes-yu-gi-oh", slug: "yu-gi-oh", nom: "Yu-Gi-Oh!" }, { cat: "cartes-dragon-ball", slug: "dragon-ball", nom: "Dragon Ball" },
  { cat: "cartes-one-piece", slug: "one-piece", nom: "One Piece" }, { cat: "cartes-star-wars", slug: "star-wars-unlimited", nom: "Star Wars: Unlimited" },
];
export type Fmt = "display" | "etb" | "coffret" | "deck" | "booster";
// Le titre reprend le mot que l'on tape : « display pokémon », « coffret dresseur d'élite », « bundle magic ». mot : le pluriel dans les phrases.
export const FORMATS: { id: Fmt; slug: string; h1: (j: string, cat: string) => string; court: string; mot: string }[] = [
  { id: "display", slug: "display", h1: (j, cat) => cat === "cartes-yu-gi-oh" ? `Display de boosters ${j}` : `Display ${j}`, court: "Displays", mot: "displays" },
  { id: "etb", slug: "coffret-dresseur-elite", h1: (j) => `Coffret Dresseur d’Élite ${j} (ETB)`, court: "Coffrets dresseur d’élite (ETB)", mot: "coffrets dresseur d’élite" },
  { id: "coffret", slug: "coffret", h1: (j, cat) => cat === "cartes-magic" ? `Bundles et coffrets ${j}` : `Coffrets ${j}`, court: "Coffrets", mot: "coffrets" },
  { id: "deck", slug: "deck", h1: (j) => `Decks ${j}`, court: "Decks", mot: "decks" },
  { id: "booster", slug: "booster", h1: (j) => `Boosters ${j}`, court: "Boosters", mot: "boosters" },
];
const ETB = /elite trainer|\betb\b|dresseur d.?[ée]lite/i;
// Le format de facings/tcg, affiné : un « display » de decks ou de mini tins n'est pas une boîte de boosters, et un « display » sous 30 € (édition japonaise ou chinoise)
// ou sous 80 € (française ou anglaise, 18 à 36 boosters) est un booster vendu sous ce nom, ou une annonce douteuse : pas classé parmi les displays.
export function formatTcg(p: Item): Fmt | null {
  const f = format(p.name)?.[0]; if (!f) return null;
  if (f === "display") return /\bdecks?\b/i.test(p.name) ? "deck" : /\btins?\b/i.test(p.name) ? "coffret" : price(p) < (asiatique(p) ? 30 : 80) ? "booster" : "display";
  return f === "coffret" && p.category === "cartes-pokemon" && ETB.test(p.name) ? "etb" : f;
}
// Édition : seulement quand le nom la donne (ou le marchand : DreamLand ne vend que des éditions françaises). Les noms d'extensions propres au Japon ou à la Chine comptent.
export type Edition = "fr" | "en" | "jp" | "cn";
export const EDITIONS: { id: Edition; nom: string; t: (n: string) => boolean }[] = [
  { id: "cn", nom: "Chinoise", t: (n) => /\bchin|\bcn\b|\bcbb\d|\bcsv\d|gem pack/i.test(n) },
  { id: "jp", nom: "Japonaise", t: (n) => /japan|japon|japans|\bjp\b|terastal festival|mega dream|mega symphonia|abyss eye|storm emeralda|clay burst|inferno x|high class/i.test(n) },
  { id: "fr", nom: "Française", t: (n) => /fran[çc]aise?\b|\bfranse?\b|\bvf\b|\(fr\)/i.test(n) },
  // « EN » seul, en capitales : en minuscules, c'est un mot français ou néerlandais.
  { id: "en", nom: "Anglaise", t: (n) => /english|anglais|engels|\(en\)/i.test(n) || /\bEN\b|_EN_/.test(n) },
];
export const edition = (p: Item): Edition | null => p.merchant === "dreamland" ? "fr" : EDITIONS.find((e) => e.t(p.name))?.id ?? null;
export const asiatique = (p: Item) => { const e = edition(p); return e === "jp" || e === "cn"; };
// Extensions : noms français, anglais et codes, d'après les noms des fiches suivies. Le nom affiché est le nom français (l'anglais sur le site néerlandais).
export type Ext = { cat: string; slug: string; nom: string; code?: string; r: RegExp };
const EXTENSIONS: Ext[] = [
  { cat: "cartes-pokemon", slug: "regne-delta", nom: "Règne Delta", code: "ME06", r: /r[èe]gne delta|delta reign|\bme ?0?6\b/i },
  { cat: "cartes-pokemon", slug: "30e-anniversaire", nom: "30e anniversaire", r: /\b30(?:e|ème|th)? ?(?:anniversaire|anniversary|celebration)|\bm6a\b/i },
  { cat: "cartes-pokemon", slug: "evolutions-prismatiques", nom: "Évolutions Prismatiques", code: "SV8.5", r: /[ée]volutions? prismatiques?|prismatic evolutions?|\bsv ?8\.5\b|terastal festival/i },
  { cat: "cartes-pokemon", slug: "chaos-ascendant", nom: "Chaos Ascendant", code: "ME04", r: /chaos ascendant|chaos rising|\bme ?0?4\b/i },
  { cat: "cartes-pokemon", slug: "nuit-noire", nom: "Nuit Noire", code: "ME05", r: /nuit noire|pitch black|\bme ?0?5\b|mega-evolution 05/i },
  { cat: "cartes-pokemon", slug: "equilibre-parfait", nom: "Équilibre Parfait", code: "ME03", r: /[ée]quilibre parfait|perfect order|\bme ?0?3\b/i },
  { cat: "cartes-pokemon", slug: "heros-transcendants", nom: "Héros Transcendants", code: "ME2.5", r: /h[ée]ros transcendants|ascended heroes|\bme ?0?2\.5\b/i },
  { cat: "cartes-pokemon", slug: "flammes-fantasmagoriques", nom: "Flammes Fantasmagoriques", code: "ME02", r: /flammes fantasmagoriques|phantasmal flames|\bme ?0?2\b(?!\.)/i },
  { cat: "cartes-magic", slug: "star-trek", nom: "Star Trek", r: /star trek/i },
  { cat: "cartes-magic", slug: "nauctis", nom: "Nauctis", r: /nauctis/i },
  { cat: "cartes-magic", slug: "marvel-darkhold-destiny", nom: "Marvel: Darkhold Destiny", r: /darkhold/i },
  { cat: "cartes-magic", slug: "marvel-super-heroes", nom: "Marvel Super Heroes", r: /marvel super heroes/i },
  { cat: "cartes-magic", slug: "realite-fracturee", nom: "Réalité fracturée", r: /r[ée]alit[ée] fractur[ée]e|reality fracture/i },
  { cat: "cartes-lorcana", slug: "premier-chapitre", nom: "Premier chapitre", r: /premier chapitre|the first chapter/i },
  { cat: "cartes-lorcana", slug: "terres-d-encres", nom: "Les Terres d’Encres", code: "chapitre 3", r: /terres d.encres|into the inklands/i },
  { cat: "cartes-lorcana", slug: "retour-d-ursula", nom: "Le Retour d’Ursula", code: "chapitre 4", r: /retour d.ursula|ursula.s return/i },
  { cat: "cartes-lorcana", slug: "ciel-scintillant", nom: "Ciel Scintillant", code: "chapitre 5", r: /ciel scintillant|shimmering skies/i },
];
// One Piece (OP-13, EB-02) et Dragon Ball Fusion World (FB09) : le code de l'extension, le même dans les deux langues.
const CODES: { cat: string; r: RegExp }[] = [{ cat: "cartes-one-piece", r: /\b(OP|EB)-?(\d{2})\b/i }, { cat: "cartes-dragon-ball", r: /\b(FB)-?(\d{2})\b/i }];
export function extension(p: Item): Ext | null {
  const e = EXTENSIONS.find((x) => x.cat === p.category && x.r.test(p.name)); if (e) return e;
  const k = CODES.find((x) => x.cat === p.category)?.r.exec(p.name); if (!k) return null;
  const code = `${k[1].toUpperCase()}-${k[2]}`;
  return { cat: p.category, slug: code.toLowerCase(), nom: code, r: /$^/ };
}
// Rangés dans un rayon de cartes sans en être : un autre jeu (Naruto, Topps) n'a pas sa place sur la page d'un format.
const AUTRES = /naruto|topps|turbo attax/i;
export type PageTcg = { slug: string; path: string; cat: string; c: Category; jeu: Jeu; fmt?: Fmt; ext?: Ext; h1: string; title: string; short: string; items: Item[]; ok: boolean };
let cache: PageTcg[] | null = null;
export const pagesTcg = (): PageTcg[] => cache ??= (() => {
  const nl = (LANGUE as string) === "nl", ps = live().map(withVerdict), out: PageTcg[] = [];
  for (const j of JEUX_PAGES) {
    const c = category(j.cat); if (!c) continue;
    const mine = solo(ps.filter((p) => p.category === j.cat && buyable(p) && !AUTRES.test(p.name)).sort(order));
    // Adresse française, puis néerlandaise (config/adresses-nl.mjs) : sans adresse néerlandaise, pas de page sur wanneerkopen.com.
    const add = (fr: string, items: Item[], min: number, x: Pick<PageTcg, "fmt" | "ext" | "h1" | "title" | "short">) => {
      const slug = nl ? tcgVers(fr, true) : fr; if (items.length < PAGE || !slug) return;
      out.push({ ...x, slug, path: `/meilleur/${slug}/`, cat: j.cat, c, jeu: j, items, ok: items.length >= min });
    };
    for (const f of FORMATS) { const h1 = f.h1(j.nom, j.cat); add(`${f.slug}-${j.slug}`, mine.filter((p) => formatTcg(p) === f.id), MIN, { fmt: f.id, h1, title: `${h1} : prix du jour et plus bas relevé en Belgique`, short: f.court }); }
    const exts = new Map(mine.map((p) => extension(p)).filter((e): e is Ext => !!e).map((e) => [e.slug, e]));
    for (const e of exts.values()) { const h1 = `${j.nom} ${e.nom}${e.code ? ` (${e.code})` : ""}`; add(`${j.slug}-${e.slug}`, mine.filter((p) => extension(p)?.slug === e.slug), MIN_EXT, { ext: e, h1, title: `${h1} : produits scellés au prix d’aujourd’hui en Belgique`, short: e.nom }); }
  }
  return out;
})();
export const pageTcg = (slug: string) => pagesTcg().find((x) => x.slug === slug);
export const pagesDuJeu = (cat: string) => pagesTcg().filter((x) => x.cat === cat);
