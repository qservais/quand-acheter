// Fiches de l'index de recherche, dans l'ordre commun à /api/recherche.json et /api/codes.json.
import { createHash } from "node:crypto";
import { live, type Product } from "./data";
// Numéro de fiche Coolblue : les plus grands sont les plus récents.
const neuf = (id: string) => (id.startsWith("coolblue-") ? Number(id.slice(9)) : 0);
let l: Product[] | null = null;
export const fichesIndex = () => (l ??= [...live()].sort((a, b) => neuf(b.id) - neuf(a.id)));
export const empreinte = () => createHash("sha1").update(fichesIndex().map((p) => p.slug).join()).digest("hex").slice(0, 12);
