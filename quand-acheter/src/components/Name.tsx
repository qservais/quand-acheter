import { split } from "@/lib/title";
// type : ce qu'est le produit, devant son nom (config/types-produit.mjs).
// marque : la remet devant le modèle (titre H1 de la fiche), sauf si le nom commence déjà par elle.
export default function Name({ name, brand, note, marque, type }: { type?: string; name: string; brand?: string | null; note?: string; marque?: boolean }) {
  const { base: b0, specs: s } = split(name, brand), specs = note ? [...s, note] : s;
  // Comparaison sans accents ni casse : « Pokemon » (marque du flux) et « Pokémon - 30e Anniversaire » sont la même marque.
  const plat = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const base = marque && brand && !plat(b0).startsWith(plat(brand)) ? `${brand} ${b0}` : b0;
  return (<span className="nm"><span className="nm-b">{type ? `${type} ${base}` : base}</span>{specs.length > 0 && <>{" "}<small>{specs.join(", ")}</small></>}</span>);
}
