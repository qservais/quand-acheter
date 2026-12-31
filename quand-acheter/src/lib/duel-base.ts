// Base de comparaison d'un duel, sans import : lue telle quelle par tests/duel-base.test.mjs.
// isolee : la seule offre en stock de cette capacité n'est pas à prix fiable (lib/prix-fiable) ; elle se montre, mais ne fonde ni écart ni conseil.
type C<P> = { name: string; min: number; p: P; isolee: boolean };
type M<P> = { on: boolean; min: number; caps: C<P>[]; list: P[] };
const taille = (n: string) => Number(n.match(/\d+/)?.[0] ?? 0) * (/T[oB]\b/i.test(n) ? 1000 : 1);
// Version commune : la plus petite capacité en stock des deux côtés. sur : les deux offres sont à prix fiable ; une version commune sûre passe
// devant une plus petite où l'un des deux prix est une annonce isolée. Le 31/12/2026, la tête du duel iPhone 17 / iPhone 16 comparait 256 Go à 128 Go.
export type Commun<P> = { n: string; a: C<P>; b: C<P>; sur: boolean };
export function commun<P>(a: M<P>, b: M<P>): Commun<P> | null { if (!a.on || !b.on) return null;
  return a.caps.flatMap((x) => { const y = b.caps.find((z) => z.name === x.name); return y ? [{ n: x.name, a: x, b: y, sur: !x.isolee && !y.isolee }] : []; }).sort((x, y) => Number(y.sur) - Number(x.sur) || taille(x.n) - taille(y.n))[0] ?? null; }
const capDe = <P>(m: M<P>) => m.caps.find((x) => x.p === m.list[0])?.name;
// Une seule base pour le titre, la phrase, le conseil, les cartes et la carte de liste :
// - « egal » : même capacité des deux côtés, à prix fiable ; pa et pb sont les prix de cette version ;
// - « entree » : pas de capacité à comparer (gammes, modèles sans capacité dans le nom, ou même capacité d'entrée) : les prix d'entrée ;
// - « different » : les prix d'entrée portent sur deux capacités différentes et aucune version commune n'est sûre : l'écart se montre, sans conseil ni « économie ».
export type Base = { mode: "egal" | "entree" | "different"; pa: number; pb: number; g: number; n?: string; ca?: string; cb?: string };
export function base<P>(a: M<P>, b: M<P>): Base | null { if (!a.on || !b.on) return null;
  const r = (x: number) => Math.round(x * 100) / 100, c = commun(a, b), ca = capDe(a), cb = capDe(b);
  if (c?.sur) return { mode: "egal", pa: c.a.min, pb: c.b.min, g: r(c.a.min - c.b.min), n: c.n, ca, cb };
  return { mode: ca && cb && ca !== cb ? "different" : "entree", pa: a.min, pb: b.min, g: r(a.min - b.min), ca, cb }; }
