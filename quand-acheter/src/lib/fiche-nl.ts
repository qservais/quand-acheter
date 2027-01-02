// Fiche néerlandaise ouverte aux moteurs (index, plan du site, hreflang) : une seule règle, lue par les deux sites.
// wanneerkopen.com a été déclassé pendant la mise à jour anti-spam de Google des 8 et 9 décembre 2026 (540 affichages par jour, puis 30) : c'est une
// traduction du site belge, et 9 fiches sur 10 n'avaient qu'un prix plat chez un seul magasin. On n'ouvre donc que les fiches qui apportent quelque chose :
// 14 jours de relevés, un nom néerlandais connu, un prix qui a bougé et au moins deux magasins en stock à comparer.
// Les autres restent en ligne (liens, alertes, achats), en noindex et hors plan du site.
import fs from "node:fs";
import path from "node:path";
import { enNeerlandais } from "../../config/langues.mjs";
import { stale, type Product } from "./data";
import { offers } from "./offers";
import { livre } from "./pays";
export const JOURS_NL = 14;
// Nom retrouvé après coup par scripts/noms-bol.mjs (4e champ) : la fiche se lit enfin en néerlandais, mais reste fermée. Près de 1 700 fiches
// s'ouvriraient sinon le même jour ; les ouvrir est une décision à part.
// data/nl.json { p: { id: [nom publié ou null, chemin, adresse figée, origine du nom] } } ; fichier illisible : aucune fiche bol, IKEA ou Maxi Zoo n'est ouverte.
let noms: { p: Record<string, [string | null, string, string?, string?]> } | null = null;
const nomsNl = () => noms ??= (() => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "nl.json"), "utf8")); } catch { return { p: {} }; } })()!;
const nomNeerlandais = (p: Product) => enNeerlandais(p, nomsNl()) && nomsNl().p[p.id]?.[0] !== null && !nomsNl().p[p.id]?.[3];
export const utileNl = (p: Product) => new Set(p.history.map((h) => h.p)).size > 1 && offers(p).filter((o) => o.stock).length > 1;
// Fiche du site belge ouverte aux moteurs (lib/fiche-ouverte) ; lue aussi par la variante France (lib/france, versFr), qui a en plus des offres françaises : elles ne comptent pas ici.
// Fiche reprise par un autre magasin (lib/reprise) : elle revient dans les rayons mais reste fermée aux moteurs, 105 pages s'ouvriraient sinon le même jour.
export const ouverteBe = (p: Product) => !stale(p) && !p.avant && utileNl(p) && offers(p).filter((o) => o.stock && livre(o.id, "BE")).length > 1;
export const ouverteNl = (p: Product) => !stale(p) && !p.avant && new Set(p.history.map((h) => h.d)).size >= JOURS_NL && nomNeerlandais(p) && utileNl(p);
