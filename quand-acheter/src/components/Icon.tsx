import { ICONS } from "../../config/icons.mjs";
// Version du fichier : changée quand une icône change, pour que le cache long reste juste.
const V = [...JSON.stringify(ICONS)].reduce((h, c) => (Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0), 2166136261).toString(36);
export const hasIcon = (id: string) => id in ICONS;
// Icône du jeu maison. Le mouvement vient de globals (--t, --b) : jamais nécessaire pour comprendre.
export default function Icon({ id, className }: { id: string; className?: string }) {
  return id in ICONS ? <svg className={className ? `ic ${className}` : "ic"} aria-hidden="true" focusable="false"><use href={`/icones.svg?v=${V}#${id}`} /></svg> : null;
}
