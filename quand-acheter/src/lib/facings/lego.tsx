import { inStock, type Category } from "@/lib/data";
import { jour } from "@/lib/when";
import type { Facing, P } from "./types";
// LEGO : le rayon habillé en briques (facing-lego.css). Bandeau en plaque à tenons, cartes en briques de couleur,
// le numéro du set sur la carte et un filtre par gamme.
// Gammes, la plus précise d'abord (Icons avant Creator : « Creator Expert Icons »).
const GAMMES = [
  ["star-wars", "Star Wars", /star wars/i], ["harry-potter", "Harry Potter", /harry potter|poudlard|hogwarts/i], ["technic", "Technic", /technic/i],
  ["speed", "Speed Champions", /speed\W*champions/i], ["icons", "Icons", /\bicons\b|creator expert/i], ["botanicals", "Botanicals", /botanic/i],
  ["city", "City", /\bcity\b/i], ["friends", "Friends", /\bfriends\b/i], ["duplo", "Duplo", /duplo/i], ["creator", "Creator", /creator/i],
  ["ninjago", "Ninjago", /ninjago/i], ["minecraft", "Minecraft", /minecraft/i], ["marvel", "Marvel", /marvel|avengers|spider-?man/i],
  ["disney", "Disney", /disney|vaiana|stitch|reine des neiges|frozen/i], ["mario", "Super Mario", /mario/i], ["classic", "Classic", /\bclassic\b/i],
] as const;
export const gamme = (name: string) => GAMMES.find(([, , r]) => r.test(name)) ?? null;
// Numéro du set : cinq ou six chiffres dans le nom (76419, 10328) ; les codes-barres sont plus longs.
const numero = (name: string) => name.match(/(?<![\d-])(\d{5,6})(?![\d-])/)?.[1] ?? null;
function Haut({ ps }: { c: Category; ps: P[] }) {
  const st = ps.filter(inStock), g = new Set(ps.map((p) => gamme(p.name)?.[0]).filter(Boolean));
  const debut = ps.map((p) => p.history[0].d).sort()[0], neuf = Date.now() - Date.parse(debut) < 14 * 864e5;
  const bas = st.filter((p) => p.v.current <= p.v.minAll * 1.005).length;
  return (<section className="lg-haut" aria-label="Sets LEGO suivis">
    <dl className="lg-k">
      <div className="lg-r"><dt>Sets suivis</dt><dd>{ps.length}</dd></div>
      <div className="lg-b"><dt>En stock</dt><dd>{st.length}</dd></div>
      <div className="lg-v"><dt>Gammes</dt><dd>{g.size}</dd></div>
      {neuf ? <div className="lg-w"><dt>Prix relevés depuis le</dt><dd>{jour(debut)}</dd></div> : bas > 0 && <div className="lg-w"><dt>Au plus bas relevé</dt><dd>{bas}</dd></div>}
    </dl>
  </section>);
}
export const lego: Facing = {
  id: "lego",
  cats: ["lego"],
  lead: () => <>Le prix de chaque set relevé chaque jour, comparé à son plus bas. Deux vagues de nouveautés par an ; un set retiré du catalogue devient souvent plus cher.</>,
  reperes: () => [{ id: "gamme", nom: "Gamme", opts: GAMMES.map(([v, l]) => ({ v, l, t: (name: string) => gamme(name)?.[0] === v })) }],
  carte: (p) => { const n = numero(p.name); return n ? { puce: <span className="lg-n">{n}</span> } : null; },
  Haut,
  habille: true,
};
