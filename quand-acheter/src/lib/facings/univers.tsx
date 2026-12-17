import { groupe, inStock } from "@/lib/data";
import { jour } from "@/lib/when";
import { auPlusBas } from "@/lib/prix-fiable";
import type { P } from "./types";
// Habillage par univers (facing-univers.css) : chaque famille de rayons a son décor de bandeau et ses cartes,
// en plus du facing du rayon (filtres, puces, gabarits). Les rayons déjà habillés (TCG, LEGO, jouets) gardent le leur.
const UNIVERS: Record<string, string> = {
  "High-tech": "tech", "Gros électroménager": "gros", "Maison et cuisine": "cuisine", "Meubles": "meubles", "Soin et beauté": "soin",
  "Bricolage et jardin": "brico", "Animaux": "animaux", "Bébé": "bebe", "Mode et accessoires": "mode", "Sport et loisirs": "sport",
};
// Les jeux vidéo ont leur propre décor, à part du reste du high-tech.
const JEUX_VIDEO = new Set(["consoles", "jeux-video", "jeux-pc", "casques-gaming"]);
export const univers = (slug: string) => JEUX_VIDEO.has(slug) ? "jv" : UNIVERS[groupe(slug) ?? ""] ?? null;
// Repères du bandeau : produits suivis, fiches en stock (toutes les fiches du rayon, accessoires compris : libellé distinct des blocs de silo, qui comptent
// des modèles), marques, et la date de début tant qu'il y a moins de deux semaines de relevés. « Au plus bas » : après une vraie baisse (lib/prix-fiable).
export function UniversHaut({ ps }: { ps: P[] }) {
  const st = ps.filter(inStock), marques = new Set(ps.map((p) => p.brand).filter(Boolean)).size;
  const debut = ps.map((p) => p.history[0].d).sort()[0], neuf = Date.now() - Date.parse(debut) < 14 * 864e5;
  const bas = st.filter(auPlusBas).length;
  return (<section className="u-haut" aria-label="Le rayon en chiffres">
    <dl className="u-k">
      <div><dt>Produits suivis</dt><dd>{ps.length}</dd></div>
      <div><dt>Fiches en stock</dt><dd>{st.length}</dd></div>
      {marques > 1 && <div><dt>Marques</dt><dd>{marques}</dd></div>}
      {neuf ? <div className="u-l"><dt>Prix relevés depuis le</dt><dd>{jour(debut)}</dd></div> : bas > 0 && <div><dt>Au plus bas après une baisse</dt><dd>{bas}</dd></div>}
    </dl>
  </section>);
}
