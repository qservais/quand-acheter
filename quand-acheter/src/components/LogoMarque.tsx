import { LOGOS_MARQUES } from "@/lib/logos-marques";
import { LOGOS_MARQUES_IMG } from "@/lib/logos-fichiers";
const cadre = (v: string) => v.split(" ").map(Number);
// hasOwn : une marque peut s'appeler « Constructor ».
const logo = (slug: string) => (Object.hasOwn(LOGOS_MARQUES, slug) ? LOGOS_MARQUES[slug] : undefined);
// Logo en lettres (Samsung, Sony…) : plus de 1,6 fois plus large que haut. Il tient lieu de nom.
export const logoMot = (slug: string) => { const l = logo(slug); if (!l) return false; const [, , w, h] = cadre(l.v); return w / h >= 1.6; };
// Logo d'une marque, en ligne (pas d'image à charger). Avec `nom` : le logo suivi du nom, ou le logo en lettres seul avec le nom pour les lecteurs d'écran.
export default function LogoMarque({ slug, nom }: { slug: string; nom?: string }) {
  const l = logo(slug);
  // Sans tracé Simple Icons : l'icône du site de la marque (public/marques), carrée, devant le nom.
  if (!l) { if (!LOGOS_MARQUES_IMG.has(slug)) return nom ?? null; const img = <img className="lq lq-i" src={`/marques/${slug}.png`} alt="" width={48} height={48} loading="lazy" decoding="async" />; return nom === undefined ? img : <>{img}{nom}</>; }
  const [, , w, h] = cadre(l.v), mot = logoMot(slug);
  const svg = <svg className="lq" data-mot={mot ? "" : undefined} viewBox={l.v} aria-hidden="true" style={{ color: `#${l.hex}`, aspectRatio: `${w} / ${h}` }}><path d={l.d} fill="currentColor" /></svg>;
  if (nom === undefined) return svg;
  return mot ? <>{svg}<span className="sr">{nom}</span></> : <>{svg}{nom}</>;
}
