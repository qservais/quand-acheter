import { split } from "@/lib/title";
// type : ce qu'est le produit, devant son nom (config/types-produit.mjs).
// marque : la remet devant le modèle (titre H1 de la fiche), sauf si le nom commence déjà par elle.
export default function Name({ name, brand, note, marque, type }: { type?: string; name: string; brand?: string | null; note?: string; marque?: boolean }) {
  const x = split(name, brand);
  // Titre de fiche : le modèle en grand, la suite de caractéristiques des flux (« Noir, Blanc, 16384 Mo, GDDR6 ») en petit dessous. Rien n'est retiré.
  const v = marque ? x.base.indexOf(", ") : -1, coupe = v > 12 && /\s/.test(x.base.slice(0, v));
  const b0 = coupe ? x.base.slice(0, v) : x.base, s = coupe ? [x.base.slice(v + 2), ...x.specs] : x.specs, specs = note ? [...s, note] : s;
  // Comparaison sans accents ni casse : « Pokemon » (marque du flux) et « Pokémon - 30e Anniversaire » sont la même marque.
  const plat = (t: string) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // La marque telle que le nom l'écrit (« LEGO Icones »), pas celle du flux (« Lego »).
  const ecrite = brand && name.toLowerCase().startsWith(`${brand.toLowerCase()} `) ? name.slice(0, brand.length) : brand;
  const base = marque && brand && !plat(b0).startsWith(plat(brand)) ? `${ecrite} ${b0}` : b0;
  return (<span className="nm"><span className="nm-b">{type ? `${type} ${base}` : base}</span>{specs.length > 0 && <>{" "}<small>{specs.join(", ")}</small></>}</span>);
}
