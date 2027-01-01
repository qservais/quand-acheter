import type { ReactNode } from "react";
import type { Category, Product } from "@/lib/data";
import type { Verdict } from "@/lib/score";
// Un « facing » : la façon propre à une famille de rayons de présenter ses produits (titre, carte, tri, filtres, repère visuel).
// Tout est facultatif : un champ absent garde la présentation par défaut du site.
export type P = Product & { v: Verdict };
export type Opt = { v: string; l: string; t: (name: string, p: Product) => boolean };
// Un filtre du rayon. Chaque carte porte ses valeurs dans data-f, sous la forme « id:v ».
export type Repere = { id: string; nom: string; opts: Opt[] };
// Ce que la carte montre à la place du prix seul : `prix` remplace le <b> de la ligne du nom, `sous` la ligne « chez … »,
// `puce` s'affiche sur la photo (repère visuel : 55″, 9 kg, A+++…), `note` remplace « versions » quand la carte regroupe plusieurs versions.
export type Carte = { prix?: ReactNode; sous?: ReactNode; puce?: ReactNode; note?: string };
export type Facing = {
  id: string;
  cats: string[];
  // Titre h1 et phrase d'accroche du rayon.
  h1?: (c: Category) => string;
  lead?: (c: Category, ps: P[]) => ReactNode;
  // Titre et description pour les moteurs de recherche.
  meta?: (c: Category) => { title: string; description: string } | null;
  // Rang de tri par défaut (le plus petit d'abord) ; sert aussi à choisir la version qui représente un modèle.
  rang?: (p: Product) => number;
  // Nom du tri par défaut dans le menu « Trier » (« Prix au kilo », « Plus grand écran »…), le même pour toute la famille ou propre au rayon.
  tri?: string | ((cat: string) => string);
  reperes?: (cat: string) => Repere[];
  carte?: (p: P, groupe: boolean) => Carte | null;
  // Bloc visuel propre au rayon, entre l'accroche et la liste (composant serveur).
  Haut?: (x: { c: Category; ps: P[]; cartes: P[] }) => ReactNode;
  // Habillage : le titre et l'accroche du rayon passent dans le même bandeau que le bloc Haut (cartes à collectionner).
  habille?: boolean;
  // Ligne sous le titre de la fiche produit.
  fiche?: (p: P) => ReactNode;
};
// Le nom et l'adresse que les règles des rayons savent lire : ceux du magasin en français. Sur le site néerlandais, la fiche porte un nom et une adresse traduits
// (nomFr et urlFr gardent les originaux, nl/patchs.mjs) : lus tels quels, « koelkast » et « inbouw » ne donnaient aucun format.
export const source = <T extends Product>(p: T): T => { const { nomFr, urlFr } = p as T & { nomFr?: string; urlFr?: string }; return nomFr ? { ...p, name: nomFr, url: urlFr ?? p.url } : p; };
// Chaque filtre lit le nom d'origine ; s'il n'en tire rien, le nom affiché.
export const lisible = (r: Repere): Repere => ({ ...r, opts: r.opts.map((o) => ({ ...o, t: (_: string, p: Product) => { const s = source(p); return s === p ? o.t(p.name, p) : o.t(s.name, s) || (o.t(p.name, p) && !r.opts.some((x) => x.t(s.name, s))); } })) });
// Les repères d'un produit, sous la forme « format:grand age:adulte ».
export const etiquettes = (f: Facing, cat: string, p: Product) => (f.reperes?.(cat) ?? []).flatMap((r) => r.opts.filter((o) => o.t(p.name, p)).map((o) => `${r.id}:${o.v}`)).join(" ");
