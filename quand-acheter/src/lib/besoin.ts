// « Décrivez votre besoin » : on lit le nom des produits et la phrase du visiteur (français ou néerlandais), sans IA, puis on propose trois choix.
// Pour l'instant : batteries externes. Le module ne touche ni au disque ni aux données, il sert aussi côté navigateur.
export type Item = { s: string; n: string; i: string; p: number; m: string; bas: boolean; mah: number; w: number; mag: boolean; mini: boolean };
export type Envie = { eco: boolean; compact: boolean; puissant: boolean; laptop: boolean; autonomie: boolean; mag: boolean; avion: boolean; max: number; minMah: number; minW: number };
export type Choix = { titre: string; it: Item };

const chiffre = (s: string) => Number(s.replace(/[\s.  ]/g, ""));
const sans = (t: string) => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

// « 20 000 mAh », « 20.100mAh », « PowerCore 24K », « 65W », « 3x 100W ».
export function lireBatterie(name: string) {
  const m = name.match(/(\d{1,3}(?:[\s.  ]?\d{3})?)\s?mah/i), k = name.match(/\b(\d{1,2})\s?K\b/);
  let mah = m ? chiffre(m[1]) : k ? Number(k[1]) * 1000 : 0; if (mah < 1000 || mah > 100000) mah = 0;
  const ws = [...name.matchAll(/(\d{1,3})\s?W\b/g)].map((x) => Number(x[1])).filter((x) => x >= 5 && x <= 300);
  return { mah, w: ws.length ? Math.max(...ws) : 0, mag: /magsafe|magn[eé]ti|maggo|qi2/i.test(name), mini: /\b(?:mini|slim|compact|nano|pocket|poche)\b/i.test(name) };
}

export function lireEnvie(t: string): Envie {
  const x = sans(t), a = (r: RegExp) => r.test(x);
  const e: Envie = { compact: a(/compact|petit|leger|legere|poche|mini|slim|discret|sac a main|fine\b|klein|licht|broekzak|dun\b/), puissant: a(/puissan|rapide|ultra|\bfort|vite|turbo|costaud|watt|tablet|ipad|switch|console|steam deck|krachtig|snel|sterk/),
    laptop: a(/\bordi|laptop|macbook|pc portable|notebook|chromebook|computer/), autonomie: a(/autonomie|capacite|plusieurs (?:charges|jours)|voyage|camping|festival|randonn|trek|week-?end|longtemps|semaine|panne|capaciteit|kampe|reis|wandel|lang\b|meerdere dagen|week\b/),
    mag: a(/magsafe|magnet|aimant|sans fil|induction|\bqi\b|magneet|draadloos/), eco: a(/pas chere?|bon marche|petit prix|economique|moins chere?|pas trop chere?|goedkop|niet (?:te )?duur/), avion: a(/avion|\bvol\b|cabine|vliegtuig|vlucht|handbagage/), max: 0, minMah: 0, minW: 0 };
  const b = x.match(/(?:moins de|max(?:imum)?|budget(?: de| van)?|pas plus de|jusqu'?a|sous|minder dan|niet meer dan|onder|tot|<)\s*(\d{2,4})|(\d{2,4})\s*(?:€|eur\b|euros?\b)/); if (b) e.max = Number(b[1] ?? b[2]);
  const m = x.match(/(\d{1,3}(?:[ .]?\d{3})?)\s*mah|\b(\d{1,2})\s*k\b/); if (m) e.minMah = m[1] ? chiffre(m[1]) : Number(m[2]) * 1000;
  const w = x.match(/(\d{2,3})\s*w\b/); if (w) e.minW = Number(w[1]);
  if (!e.minW) e.minW = e.laptop ? 60 : e.puissant ? 30 : 0;
  return e;
}

// Ce qu'on a compris, à montrer au visiteur.
export function compris(e: Envie): string[] {
  return [e.eco && "petit prix", e.compact && "compacte", (e.puissant || e.laptop) && "puissante", e.laptop && "pour ordinateur", e.autonomie && "grande autonomie", e.mag && "magnétique", e.avion && "acceptée en avion",
    e.minMah && `${e.minMah.toLocaleString("fr-BE")} mAh ou plus`, e.minW && `${e.minW} W ou plus`, e.max && `${e.max} € maximum`].filter((x): x is string => !!x);
}

// Note de 0 à 1 : à quel point la batterie colle aux envies douces (compacte, puissante, autonomie).
function note(i: Item, e: Envie) {
  let s = 0, k = 0;
  if (e.compact) { k++; s += Math.min(1, (i.mah ? (i.mah <= 10000 ? 1 : i.mah <= 12000 ? 0.85 : i.mah <= 15000 ? 0.6 : i.mah <= 20100 ? 0.35 : i.mah <= 27000 ? 0.1 : 0) : 0.3) + (i.mini ? 0.25 : 0)); }
  if (e.puissant || e.laptop) { k++; s += i.w ? Math.min(1, i.w / (e.laptop ? 100 : 45)) : 0.1; }
  if (e.autonomie) { k++; s += i.mah ? Math.min(1, i.mah / 25000) : 0.1; }
  if (e.mag) { k++; s += i.mag ? 1 : 0; }
  if (!k) { k = 1; s = (i.mah ? Math.min(1, i.mah / 20000) : 0.3) / 2 + (i.w ? Math.min(1, i.w / 45) : 0.1) / 2; }
  // À égalité : un peu plus de capacité et de puissance (sauf si on la veut petite), un léger mieux si son prix est au plus bas.
  const fond = (e.compact ? 0 : 0.1 * Math.min(1, i.mah / 20000)) + 0.05 * Math.min(1, i.w / 45);
  return s / k + fond + (i.bas ? 0.02 : 0);
}

// Les exigences fermes, de la moins à la plus importante : on assouplit dans cet ordre si rien ne passe.
const FERMES: [string, (e: Envie) => unknown, (i: Item, e: Envie) => boolean][] = [
  ["l’aimant", (e) => e.mag, (i) => i.mag],
  ["la puissance", (e) => e.minW, (i, e) => i.w >= e.minW],
  ["la capacité", (e) => e.minMah, (i, e) => i.mah >= e.minMah],
  ["l’avion", (e) => e.avion, (i) => i.mah > 0 && i.mah <= 27000],
  ["le budget", (e) => e.max, (i, e) => i.p <= e.max],
];

export function choisir(items: Item[], e: Envie): { choix: Choix[]; assoupli: string[] } {
  let regles = FERMES.filter(([, on]) => on(e)), l: Item[] = []; const assoupli: string[] = [];
  for (;;) { l = items.filter((i) => regles.every(([, , t]) => t(i, e))); if (l.length || !regles.length) break; assoupli.push(regles[0][0]); regles = regles.slice(1); }
  if (!l.length) return { choix: [], assoupli };
  // Un peu moins cher passe devant à note égale ; deux couleurs d'un même modèle ne prennent qu'une place.
  const cher = Math.max(...l.map((i) => i.p)), n = new Map(l.map((i) => [i, note(i, e) - (e.eco ? 0.5 : 0.15) * (i.p / cher)])), N = (i: Item) => n.get(i)!;
  const modele = (i: Item) => `${i.n.split(/\s/)[0].toLowerCase()}|${i.mah}|${i.w}|${i.mag}`;
  const top = l.toSorted((a, b) => N(b) - N(a) || a.p - b.p), pris = new Set<Item>(), choix: Choix[] = [];
  const prend = (titre: string, it?: Item) => { if (it && !pris.has(it)) { for (const j of l) if (modele(j) === modele(it)) pris.add(j); choix.push({ titre, it }); } };
  prend("Le meilleur choix", top[0]);
  // Moins chère que le premier choix, sinon rien : l'étiquette doit rester vraie.
  prend("Moins chère, presque aussi bien", l.filter((i) => N(i) >= N(top[0]) * 0.8 && i.p < top[0].p * 0.9 && !pris.has(i)).toSorted((a, b) => a.p - b.p)[0]);
  // « La plus… » se juge sur toute la liste : si elle est déjà prise, on n'en montre pas d'autre sous ce titre.
  const plus = e.autonomie && !e.puissant && !e.laptop ? ["La plus grande capacité", l.toSorted((a, b) => b.mah - a.mah || N(b) - N(a))[0]] as const
    : e.compact && !e.puissant && !e.laptop ? ["La plus compacte", l.filter((i) => i.mah).toSorted((a, b) => a.mah - b.mah || N(b) - N(a))[0]] as const
    : ["La plus puissante", l.toSorted((a, b) => b.w - a.w || N(b) - N(a))[0]] as const;
  prend(plus[0], plus[1]);
  for (const i of top) if (choix.length < 3) prend("Autre bon choix", i);
  return { choix, assoupli };
}

export const BESOINS: Record<string, { titre: string; ph: string; exemples: string[] }> = {
  powerbanks: { titre: "Décrivez votre besoin", ph: "Ex. : compacte mais très puissante, moins de 60 €",
    exemples: ["Compacte et très puissante", "Pour recharger mon ordinateur", "Un week-end de camping", "Magnétique pour iPhone, moins de 50 €", "Acceptée en avion"] },
};
