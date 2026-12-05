import { LOGOS_MARQUES } from "@/lib/logos-marques";
// Logo d'une marque, en ligne (pas d'image à charger). Rien si la marque n'a pas de logo connu.
export default function LogoMarque({ slug, className = "lq" }: { slug: string; className?: string }) {
  const l = LOGOS_MARQUES[slug]; if (!l) return null;
  return <svg className={className} viewBox="0 0 24 24" aria-hidden="true" style={{ color: `#${l.hex}` }}><path d={l.d} fill="currentColor" /></svg>;
}
