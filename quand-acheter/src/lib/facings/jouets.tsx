import { inStock, type Category } from "@/lib/data";
import { jour } from "@/lib/when";
import type { Facing, Opt, P } from "./types";
// Jouets : un habillage par rayon (facing-jouets.css). Jeux de société en plateau de jeu, puzzles en pièces, coffrets de jeu en salle de jeux.
// Le décor reste sur les bords du bandeau : le texte est toujours posé sur un fond uni.
type Groupe = readonly [string, string, RegExp];
const premier = (l: readonly Groupe[], name: string) => l.find(([, , r]) => r.test(name)) ?? null;
const options = (l: readonly Groupe[]): Opt[] => l.map(([v, lab]) => ({ v, l: lab, t: (name: string) => premier(l, name)?.[0] === v }));
// Repères du bandeau, communs aux trois rayons : suivis, en stock, et la date de début tant qu'il y a moins de deux semaines de relevés.
function Reperes({ ps, nom, extra }: { ps: P[]; nom: string; extra?: [string, string | number] }) {
  const st = ps.filter(inStock), debut = ps.map((p) => p.history[0].d).sort()[0], neuf = Date.now() - Date.parse(debut) < 14 * 864e5;
  const bas = st.filter((p) => p.v.current <= p.v.minAll * 1.005).length;
  return (<dl className="jt-k">
    <div><dt>{nom}</dt><dd>{ps.length}</dd></div>
    <div><dt>En stock</dt><dd>{st.length}</dd></div>
    {extra && <div><dt>{extra[0]}</dt><dd>{extra[1]}</dd></div>}
    {neuf ? <div className="jt-l"><dt>Prix relevés depuis le</dt><dd>{jour(debut)}</dd></div> : bas > 0 && <div><dt>Au plus bas relevé</dt><dd>{bas}</dd></div>}
  </dl>);
}
// Jeux de société : le genre du jeu, d'après son nom.
const GENRES = [
  ["ambiance", "Ambiance", /hitster|party|fête|feest|30 seconds|exploding|wavelength|qu'est-ce que|ambiance|musical|quiz/i],
  ["enfants", "Enfants", /junior|kids|enfant|bluey|peppa|\b[3-6] ?ans\b|educati/i],
  ["strategie", "Stratégie", /strat|catan|risk|wingspan|splendor|ticket to ride|aventuriers du rail|azul|carcassonne|7 wonders|pandemic/i],
  ["cartes", "Cartes", /jeu de cartes|kaartspel|card game|uno|phase 10|skip-?bo|jungle speed|dobble/i],
  ["famille", "Famille", /famil|rummikub|monopoly|scrabble|cluedo|trivial|pictionary|qwirkle|triominos/i],
] as const;
export const societe: Facing = {
  id: "societe",
  cats: ["jeux-de-societe"],
  lead: () => <>Le prix des grands jeux relevé chaque jour, comparé à son plus bas. Hors promotions, il bouge peu : les vraies remises arrivent au Black Friday et aux soldes.</>,
  reperes: () => [{ id: "genre", nom: "Genre", opts: options(GENRES) }],
  carte: (p) => { const g = premier(GENRES, p.name); return g ? { puce: <span className={`jt-p jt-${g[0]}`}>{g[1]}</span> } : null; },
  Haut: ({ ps }: { c: Category; ps: P[] }) => <section className="jt-haut" aria-label="Jeux suivis"><Reperes ps={ps} nom="Jeux suivis" /></section>,
  habille: true,
};
// Puzzles : le nombre de pièces, lu dans le nom (« 1000 pièces », « 500 PC », « 1000 Teile », « 1000 JVH », « 100 P »).
export const pieces = (name: string) => { const m = name.match(/(?<![\d.,])(\d{2,5})\s*(?:pi[eè]ces?|pcs?\b|p\b|stukjes|st\b|teile\b|jvh\b)/i) ?? name.match(/\b(?:pzl|puzzle)\s+(\d{3,5})\b/i); return m ? Number(m[1]) : null; };
const TAILLES = [["moins-500", "Moins de 500", (n: number) => n < 500], ["500", "500 à 999", (n: number) => n >= 500 && n < 1000], ["1000", "1000", (n: number) => n >= 1000 && n < 1500], ["1500", "1500 et plus", (n: number) => n >= 1500]] as const;
export const puzzles: Facing = {
  id: "puzzles",
  cats: ["puzzles"],
  lead: () => <>Le prix de chaque puzzle relevé chaque jour, comparé à son plus bas. Après les fêtes, les puzzles de Noël et les éditions de l’année baissent.</>,
  reperes: () => [{ id: "pieces", nom: "Pièces", opts: TAILLES.map(([v, l, t]) => ({ v, l, t: (name: string) => { const n = pieces(name); return n !== null && t(n); } })) }],
  carte: (p) => { const n = pieces(p.name); return n ? { puce: <span className="jt-p jt-pz">{n.toLocaleString("fr-BE")}{" "}pièces</span> } : null; },
  Haut: ({ ps }: { c: Category; ps: P[] }) => { const l = ps.map((p) => pieces(p.name)).filter((n): n is number => n !== null);
    return <section className="jt-haut" aria-label="Puzzles suivis"><Reperes ps={ps} nom="Puzzles suivis" extra={l.length ? ["Le plus grand", `${Math.max(...l).toLocaleString("fr-BE")} pièces`] : undefined} /></section>; },
  habille: true,
};
// Coffrets de jeu : l'univers (Playmobil, Schleich, PAW Patrol…), lu dans le nom.
const UNIVERS = [
  ["playmobil", "Playmobil", /playmobil/i], ["schleich", "Schleich", /schleich/i], ["paw-patrol", "PAW Patrol", /paw patrol|pat'? ?patrouille/i],
  ["bluey", "Bluey", /bluey/i], ["gabby", "Gabby", /gabby/i], ["unicorn", "Unicorn Academy", /unicorn academy/i], ["pokemon", "Pokémon", /pok[eé]mon/i],
  ["vtech", "VTech", /vtech/i], ["little-live-pets", "Little Live Pets", /little live pets/i], ["fisher-price", "Fisher-Price", /fisher-price|little people/i],
] as const;
export const coffrets: Facing = {
  id: "coffrets",
  cats: ["coffrets-de-jeu"],
  lead: () => <>Playmobil, Schleich, PAW Patrol et les autres : le prix relevé chaque jour, comparé à son plus bas. Avant Noël, les remises se concentrent en novembre.</>,
  reperes: () => [{ id: "univers", nom: "Univers", opts: options(UNIVERS) }],
  carte: (p) => { const u = premier(UNIVERS, p.name); return u ? { puce: <span className="jt-p jt-u">{u[1]}</span> } : null; },
  Haut: ({ ps }: { c: Category; ps: P[] }) => { const n = new Set(ps.map((p) => premier(UNIVERS, p.name)?.[0]).filter(Boolean)).size;
    return <section className="jt-haut" aria-label="Coffrets suivis"><Reperes ps={ps} nom="Coffrets suivis" extra={n ? ["Univers", n] : undefined} /></section>; },
  habille: true,
};
