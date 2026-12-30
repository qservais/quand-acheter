import { byCategory, type Product } from "./data";
// Marque pour les filtres : celle de la fiche, sinon celle qui ouvre le nom si le rayon la connaît déjà.
// Beaucoup de fiches bol n'ont pas de marque : « Apple iPhone 13 » manquait au filtre « Apple ».
const cache = new Map<string, string[]>();
const connues = (cat: string) => { let l = cache.get(cat); if (!l) cache.set(cat, l = [...new Set(byCategory(cat).map((p) => p.brand ?? "").filter((b) => b.length > 1))].sort((a, b) => b.length - a.length)); return l; };
export const debute = (nom: string, marques: string[]) => marques.find((b) => nom.toLowerCase().startsWith(`${b.toLowerCase()} `)) ?? "";
export const marqueDe = (p: Product) => p.brand || debute(p.name, connues(p.category));
