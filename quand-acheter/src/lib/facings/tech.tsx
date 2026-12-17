import { titreQuand } from "@/lib/titres";
import { byCategory, eur, inStock, MONTHS, type Category, type Product } from "@/lib/data";
import { best } from "@/lib/offers";
import { groupe } from "@/lib/variantes";
import TechTailles from "@/components/facings/tech-tailles";
import TechGenerations from "@/components/facings/tech-generations";
import { metaSmartphones } from "@/components/SmartphonesSilo";
import { annee, capacite, clavier, cm, dalle, fmt, gaming, go, mm, pouces, puce, ram, systeme, tranche, TRANCHES } from "./tech/lire";
import { ancienne, ecart, GEN_CATS, lignees, recente, suivant, variante, nomVariante } from "./tech/gen";
import type { Facing, Opt, Repere } from "./types";
import { mesure } from "@/lib/specs";
import { des } from "@/lib/prix-fiable";
// High-tech à générations : on choisit par la taille d'écran ou la capacité, et par la génération du modèle.
// Rayons à écran : un gabarit des tailles à l'échelle. Téléphones et montres : la frise des générations.
const ECRAN = new Set(["televiseurs", "ecrans", "tablettes", "ordinateurs-portables"]);
// Toutes les versions qu'une carte représente (capacités, tailles, couleurs).
const versions = (p: Product) => groupe(p)?.list.map((x) => x.p) ?? [p];
const une = (f: (p: Product) => boolean) => (_: string, p: Product) => versions(p).some(f);
const o = (v: string, l: string, f: (p: Product) => boolean): Opt => ({ v, l, t: une(f) });
// « 128 Go – 1 To », « 55″ – 83″ » : de la plus petite à la plus grande version.
const plage = (l: (number | null)[], f: (n: number) => string) => { const u = [...new Set(l.filter((x): x is number => x != null))].sort((a, b) => a - b); return u.length ? (u.length > 1 ? `${f(u[0])} – ${f(u.at(-1)!)}` : f(u[0])) : null; };
const diag = (n: number) => `${fmt(n)}″`;
const mois = (l: number[]) => l.map((x) => MONTHS[x - 1]).join(", ").replace(/, ([^,]+)$/, " et $1");
const stock = (c: Category) => byCategory(c.slug).filter(inStock);
// L'année de modèle la plus récente du rayon (téléviseurs : « (2026) » dans le nom).
const derniere = (ps: Product[]) => Math.max(0, ...ps.map((p) => annee(p.name) ?? 0));
// Le plus grand écart de la frise : la génération d’avant face à la plus récente, à variante égale (la plus petite qu’elles partagent).
const gainMax = (cat: string) => Math.max(0, ...lignees(cat, 99).flatMap((l) => l.noeuds.map((x) => x.moins ?? 0)));
const taille = (cat: string, p: Product) => cat === "montres-connectees" ? mm(p.name) : pouces(p.name, cat);
const reperesDe = (cat: string): Repere[] => {
  const ecran = TRANCHES[cat] ? [{ id: "ecran", nom: "Écran", opts: TRANCHES[cat].map((t) => o(t.v, t.l, (p) => tranche(cat, pouces(p.name, cat)) === t)) }] : [];
  // Stockage : lu dans le nom, sinon dans la fiche technique (src/lib/specs.ts).
  const sg = (p: Product) => go(p.name, cat) ?? mesure(p, "Stockage");
  // Mémoire vive : lue dans le nom, sinon dans la fiche technique.
  const rv = (p: Product) => ram(p.name) ?? mesure(p, "Mémoire vive");
  const sto = { id: "go", nom: "Stockage", opts: [o("128", "128 Go et moins", (p) => (sg(p) ?? 1e9) <= 128), o("256", "256 Go", (p) => sg(p) === 256), o("512", "512 Go", (p) => sg(p) === 512), o("1024", "1 To et plus", (p) => (sg(p) ?? 0) >= 1024)] };
  // Fiche technique : mémoire vive et batterie. Un filtre n'apparaît qu'avec au moins trois modèles par choix (page du rayon).
  const ramOpts = (l: [string, string, (n: number) => boolean][]) => ({ id: "ram", nom: "Mémoire vive", opts: l.map(([v, n, t]) => o(v, n, (p) => { const x = rv(p); return x != null && t(x); })) });
  const batt = { id: "batt", nom: "Batterie", opts: [o("4000", "Moins de 4 000 mAh", (p) => (mesure(p, "Batterie") ?? 1e9) < 4000), o("4500", "4 000 à 4 999 mAh", (p) => { const x = mesure(p, "Batterie") ?? 0; return x >= 4000 && x < 5000; }), o("5000", "5 000 mAh et plus", (p) => (mesure(p, "Batterie") ?? 0) >= 5000)] };
  const gen = { id: "gen", nom: "Génération", opts: [o("neuve", "La plus récente", recente), o("avant", "Génération précédente", ancienne)] };
  const os = (l: [string, string][]) => ({ id: "os", nom: "Système", opts: l.map(([v, n]) => o(v, n, (p) => systeme(p.name, p.brand, cat) === v)) });
  switch (cat) {
    case "smartphones": return [sto, ramOpts([["6", "6 Go et moins", (x) => x <= 6], ["8", "8 Go", (x) => x === 8], ["12", "12 Go et plus", (x) => x >= 12]]), batt, gen, os([["ios", "iOS (iPhone)"], ["android", "Android"]])];
    case "tablettes": return [...ecran, sto, os([["ios", "iPadOS (iPad)"], ["android", "Android"]])];
    case "ordinateurs-portables": return [...ecran,
      { id: "ram", nom: "Mémoire vive", opts: [o("8", "8 Go et moins", (p) => (rv(p) ?? 1e9) <= 8), o("16", "16 Go", (p) => rv(p) === 16), o("24", "18 à 24 Go", (p) => { const x = rv(p) ?? 0; return x >= 18 && x <= 24; }), o("32", "32 Go et plus", (p) => (rv(p) ?? 0) >= 32)] },
      { id: "go", nom: "Stockage", opts: [o("256", "256 Go et moins", (p) => (sg(p) ?? 1e9) <= 256), o("512", "512 Go", (p) => sg(p) === 512), o("1024", "1 To et plus", (p) => (sg(p) ?? 0) >= 1024)] },
      { id: "cpu", nom: "Processeur", opts: [o("apple", "Apple (M)", (p) => puce(p.name) === "apple"), o("intel", "Intel", (p) => puce(p.name) === "intel"), o("amd", "AMD Ryzen", (p) => puce(p.name) === "amd"), o("arm", "Snapdragon", (p) => puce(p.name) === "arm")] },
      { id: "usage", nom: "Usage", opts: [o("gaming", "Gaming", (p) => gaming(p.name)), o("2en1", "2-en-1 tactile", (p) => /\b(?:2-en-1|2-in-1|flip|x360|spin|yoga|hybride|surface pro)\b/i.test(p.name)), o("ia", "Copilot+ PC", (p) => /copilot\+/i.test(p.name))] },
      os([["mac", "macOS (MacBook)"], ["win", "Windows et autres"], ["chrome", "ChromeOS (Chromebook)"]]), { id: "clavier", nom: "Clavier", opts: [o("azerty", "AZERTY", (p) => clavier(p.name) === "AZERTY"), o("qwerty", "QWERTY", (p) => clavier(p.name) === "QWERTY")] }];
    case "montres-connectees": return [{ id: "boitier", nom: "Boîtier", opts: [o("41", "41 mm et moins", (p) => (mm(p.name) ?? 99) <= 41), o("44", "42 à 44 mm", (p) => { const x = mm(p.name) ?? 0; return x >= 42 && x <= 44; }), o("47", "45 à 47 mm", (p) => { const x = mm(p.name) ?? 0; return x >= 45 && x <= 47; }), o("49", "49 mm et plus", (p) => (mm(p.name) ?? 0) >= 48)] }, gen];
    case "televiseurs": { const y = derniere(byCategory(cat));
      return [...ecran, { id: "dalle", nom: "Dalle", opts: [o("oled", "OLED", (p) => dalle(p.name, cat) === "oled"), o("mini", "Mini-LED", (p) => dalle(p.name, cat) === "mini"), o("qled", "QLED ou QNED", (p) => dalle(p.name, cat) === "qled"), o("led", "LED", (p) => dalle(p.name, cat) === "led")] },
        { id: "annee", nom: "Année", opts: [o(String(y), `Modèle ${y}`, (p) => annee(p.name) === y), o(String(y - 1), `Modèle ${y - 1}`, (p) => annee(p.name) === y - 1), o("avant", `${y - 2} et avant`, (p) => (annee(p.name) ?? 1e4) <= y - 2)] }]; }
    case "ecrans": return [...ecran, { id: "dalle", nom: "Dalle", opts: [o("oled", "OLED", (p) => dalle(p.name, cat) === "oled"), o("autre", "Sans OLED", (p) => dalle(p.name, cat) !== "oled")] }];
    case "pc-bureau": return [{ id: "format", nom: "Format", opts: [o("aio", "Tout-en-un", (p) => /\b(?:imac|aio|all-in-one|tout-en-un)\b/i.test(p.name)), o("mini", "Mini PC", (p) => /\b(?:mac mini|mini pc|cubi|nuc)\b/i.test(p.name))] },
      { id: "os", nom: "Système", opts: [o("mac", "macOS (Mac)", (p) => /\b(?:imac|mac mini|mac studio|mac pro)\b/i.test(p.name)), o("win", "Windows et autres", (p) => !/\b(?:imac|mac mini|mac studio|mac pro)\b/i.test(p.name))] }];
    default: return [];
  }
};
export const tech: Facing = {
  id: "tech",
  cats: ["smartphones", "tablettes", "ordinateurs-portables", "montres-connectees", "televiseurs", "ecrans", "pc-bureau"],
  // La question « quand acheter » d'abord (celle qu'on tape dans Google), l'angle de la page ensuite.
  h1: (c) => ECRAN.has(c.slug) ? `Quand acheter ${c.one} ? Prix par taille d’écran` : GEN_CATS.has(c.slug) ? `Quand acheter ${c.one} ? Prix par génération` : `Quand acheter ${c.one} ?`,
  lead: (c, ps) => {
    const st = ps.filter(inStock), n = st.length, nom = c.name.replace(/^./, (x) => x.toLowerCase());
    if (GEN_CATS.has(c.slug) && !ECRAN.has(c.slug)) { const old = st.filter(ancienne).length, g = gainMax(c.slug);
      return <>{n} {nom} en stock, relevés chaque jour.{old > 0 && <> {old} versions de la génération précédente restent en vente{g > 0 && <>, jusqu’à <b>{eur(g)} de moins</b> que la plus récente à {c.slug === "montres-connectees" ? "taille" : "capacité"} égale</>}.</>}</>; }
    if (ECRAN.has(c.slug)) { const d = st.map((p) => pouces(p.name, c.slug)).filter((x): x is number => x != null), y = derniere(ps), avant = st.filter((p) => annee(p.name) === y - 1), az = st.filter((p) => clavier(p.name) === "AZERTY").length;
      return <>{n} {nom} en stock{c.slug === "televiseurs" && <> (chaque taille compte)</>}{d.length > 2 && <>, de {diag(Math.min(...d))} à {diag(Math.max(...d))}</>}. Le gabarit montre le premier prix de chaque taille, à l’échelle.
        {c.slug === "televiseurs" && y > 0 && avant.length > 2 && <> Les modèles {y - 1} restent en vente à côté des {y}{" "}: {avant.length} en stock, dès <b>{eur(Math.min(...avant.map((p) => best(p).price)))}</b>.</>}
        {c.slug === "ordinateurs-portables" && az > 2 && <> {az} ont un clavier AZERTY.</>}</>; }
    return null;
  },
  meta: (c) => {
    // Smartphones : titre et description du silo (src/components/SmartphonesSilo.tsx).
    const sp = c.slug === "smartphones" ? metaSmartphones(c) : null; if (sp) return sp;
    if (!ECRAN.has(c.slug) && !GEN_CATS.has(c.slug)) return null;
    const st = stock(c), n = st.length, g = GEN_CATS.has(c.slug) ? gainMax(c.slug) : 0;
    const t = ECRAN.has(c.slug) ? TRANCHES[c.slug].map((x) => ({ x, l: st.filter((p) => tranche(c.slug, pouces(p.name, c.slug)) === x && best(p).stock) })).sort((a, b) => b.l.length - a.l.length)[0] : null;
    // Premier prix : offres fiables seulement (lib/prix-fiable, des), comme le « dès … » des pages famille.
    const pp = t ? des(t.l) : null, plus = pp != null ? ` Premier prix en ${t!.x.l} : ${eur(pp)}.` : g > 0 ? ` Génération précédente : jusqu’à ${eur(g)} de moins.` : "";
    return { title: ECRAN.has(c.slug) ? titreQuand(c, "Prix par taille d’écran") : titreQuand(c, "Prix par génération"),
      // Téléviseurs : chaque taille est une fiche, donc pas des « modèles » (la page compte les modèles, tailles réunies, à part).
      description: `Mois habituellement favorables pour acheter ${c.one} : ${mois(c.bestMonths)} (repère habituel, pas encore mesuré). ${n} ${c.slug === "televiseurs" ? "téléviseurs en stock (chaque taille compte)" : "modèles en stock"}, prix relevés chaque jour en Belgique.${plus}` };
  },
  reperes: reperesDe,
  carte: (p) => {
    const cat = p.category, l = versions(p), bo = best(p);
    const puce = cat === "smartphones" ? plage(l.map((x) => go(x.name, cat)), capacite)
      : cat === "tablettes" ? [plage(l.map((x) => pouces(x.name, cat)), diag), plage(l.map((x) => go(x.name, cat)), capacite)].filter(Boolean).join(" · ") || null
      : cat === "montres-connectees" ? plage(l.map((x) => mm(x.name)), (n) => `${n} mm`)
      : ECRAN.has(cat) ? plage(l.map((x) => pouces(x.name, cat)), diag) : null;
    const d = GEN_CATS.has(cat) && ancienne(p) ? ecart(p) : undefined, y = cat === "televiseurs" ? annee(p.name) : null, y0 = cat === "televiseurs" ? derniere(byCategory(cat)) : 0;
    const via = !bo.own && bo.stock && <span className="via">chez {bo.name}</span>;
    const sous = d !== undefined ? <><span className="tc-gen">Génération précédente{d != null && d !== 0 && <b className={d > 0 ? "moins" : "plus"}>{d > 0 ? "−" : "+"}{eur(Math.abs(d))}<span className="sr"> par rapport à la génération suivante</span></b>}</span>{via}</>
      : y && y0 && y < y0 ? <><span className="tc-gen">Modèle {y}</span>{via}</> : undefined;
    if (!puce && !sous) return null;
    return { puce: puce && <span className="tc-puce">{puce}</span>, sous };
  },
  Haut: ({ c, ps }) => ECRAN.has(c.slug) ? <TechTailles cat={c.slug} ps={ps} /> : GEN_CATS.has(c.slug) ? <TechGenerations cat={c.slug} /> : null,
  fiche: (p) => {
    const cat = p.category, d = taille(cat, p), bits: string[] = [];
    if (d != null) bits.push(cat === "montres-connectees" ? `Boîtier de ${d} mm` : `Écran de ${diag(d)}, soit ${cm(d)} cm de diagonale`);
    const da = dalle(p.name, cat); if (da) bits.push(`dalle ${({ oled: "OLED", mini: "Mini-LED", qled: "QLED", led: "LED" } as Record<string, string>)[da]}`);
    const k = cat === "ordinateurs-portables" ? clavier(p.name) : null; if (k) bits.push(`clavier ${k}`);
    const y = cat === "televiseurs" ? annee(p.name) : null; if (y) bits.push(`modèle ${y}`);
    const s = GEN_CATS.has(cat) && ancienne(p) ? suivant(p) : null, neuve = GEN_CATS.has(cat) && recente(p);
    if (!bits.length && !s && !neuve && !(GEN_CATS.has(cat) && ancienne(p))) return null;
    return <p className="pp-kg tc-fiche">{bits.join(" · ")}{bits.length > 0 && (s || neuve || ancienne(p)) && <br />}
      {s ? <>Génération précédente{" "}: le <a href={`/produit/${s.p.slug}/`}>{s.nom}</a> est en vente dès <b>{eur(s.prix)}</b>{s.meme && variante(p) != null && <> en {nomVariante(p, variante(p))}</>}.</>
        : GEN_CATS.has(cat) && ancienne(p) ? <>Génération précédente{" "}: un modèle plus récent est suivi sur le site.</>
        : neuve ? <>La plus récente des générations suivies sur le site.</> : null}</p>;
  },
};
