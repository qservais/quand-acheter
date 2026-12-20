import { titreQuand } from "@/lib/titres";
import { byCategory, eur, inStock, MONTHS, type Product } from "@/lib/data";
import type { Facing, Repere } from "./types";
import { caseDe, lu, parCase, parPose, rangDe, RAYONS, stats } from "./electro/rayons";
import { Gabarits, Picto } from "./electro/Gabarit";
// Gros électroménager : on choisit d'abord la taille (la place dans la cuisine ou la buanderie), ensuite le prix.
// Format, pose, largeur, charge ou bouteilles : lus dans le nom et dans le rayon du marchand (electro/lire.ts).
const mois = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
export const electro: Facing = {
  id: "electro",
  cats: ["refrigerateurs", "congelateurs", "lave-vaisselle", "lave-linge", "seche-linge", "lave-linge-sechants", "fours", "taques", "hottes", "micro-ondes", "cuisinieres", "caves-a-vin"],
  h1: (c) => `${c.name} : la bonne taille au bon prix`,
  lead: (c, ps) => {
    // Encastrable ou pose libre : comparés à gabarit égal, dans la case qui a le plus de modèles des deux sortes.
    const n = ps.filter(inStock).length, r = RAYONS[c.slug], egal = (r?.cases ?? []).map((k) => ({ k, po: parPose(ps.filter((p) => k.t(lu(p)))) })).filter((x) => (x.po.libre?.n ?? 0) >= 3 && (x.po.encastrable?.n ?? 0) >= 3).sort((a, b) => Math.min(b.po.libre!.n, b.po.encastrable!.n) - Math.min(a.po.libre!.n, a.po.encastrable!.n))[0];
    return <>{n} modèles en stock. Mesurez d’abord la place libre{r?.autres.some((a) => a.id === "pose") ? <> ou la niche</> : null} : un appareil qui ne rentre pas n’est jamais une bonne affaire. Comparez ensuite les prix d’un même gabarit.
      {egal && <> À gabarit égal ({egal.k.l.toLowerCase()}), la moitié des modèles en pose libre coûte moins de <b>{eur(egal.po.libre!.med)}</b>, la moitié des encastrables moins de <b>{eur(egal.po.encastrable!.med)}</b>.</>}</>;
  },
  meta: (c) => {
    const ps = byCategory(c.slug), n = ps.filter(inStock).length, l = parCase(c.slug, ps).map((x) => x.c.l.toLowerCase()).join(", ");
    return { title: titreQuand(c, "Prix du jour par taille"), description: `Mois habituellement favorables pour acheter ${c.one} : ${mois(c.bestMonths)} (repère habituel, pas encore mesuré). ${n} modèles en stock en Belgique, rangés par gabarit${l ? ` (${l})` : ""}, prix relevés chaque jour.` };
  },
  rang: rangDe,
  tri: "Moins chers par gabarit",
  reperes: (cat) => {
    const r = RAYONS[cat]; if (!r) return [];
    const principal: Repere = { id: "gabarit", nom: r.nom, opts: r.cases.map((c) => ({ v: c.v, l: c.l, t: (_: string, p: Product) => c.t(lu(p)) })) };
    return [principal, ...r.autres.map((a) => ({ id: a.id, nom: a.nom, opts: a.opts.map((o) => ({ v: o.v, l: o.l, t: (_: string, p: Product) => o.t(lu(p)) })) }))];
  },
  carte: (p) => {
    const r = RAYONS[p.category], x = lu(p), t = r?.puce(x); if (!r || !t) return null;
    const c = r.cases[caseDe(p)];
    return { puce: <span className="elg-pu">{c && <Picto c={c} />}<b>{t[0]}</b>{t[1] && <span>{t[1]}</span>}</span> };
  },
  Haut: ({ c, ps }) => { const r = RAYONS[c.slug], l = r ? parCase(c.slug, ps) : []; return l.length > 1 ? <Gabarits nom={r.nom} cote={r.cote} l={l.map((x) => ({ c: x.c, s: x.s! }))} /> : null; },
  fiche: (p) => {
    const r = RAYONS[p.category], i = caseDe(p); if (!r || i < 0) return null;
    const c = r.cases[i], s = stats(byCategory(p.category).filter((q) => c.t(lu(q)))); if (!s || s.n < 3) return null;
    return <p className="elg-fi"><span className="elg-fc"><Picto c={c} /><span>{`${r.nom}\u00a0: `}<b>{c.l}</b></span></span>Dans ce gabarit, {s.n} modèles en stock : la moitié coûte moins de <b>{eur(s.med)}</b>, le moins cher <b>{eur(s.min)}</b>.</p>;
  },
};
