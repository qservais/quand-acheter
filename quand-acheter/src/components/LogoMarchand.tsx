// Logo du marchand devant son nom, pour qu'on le reconnaisse d'un coup d'œil. Sans fichier connu : son initiale.
// Les fichiers sont dans public/marchands/ ; la liste (scripts/logos-sites.mjs) évite de demander une image absente.
import { LOGOS_MARCHANDS } from "@/lib/logos-fichiers";
const cle = (nom: string) => nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s*\(.*\)$/, "").replace(/\.com(\.be)?$|\.be$|\.fr$/, "").replace(/[^a-z]/g, "");
export default function LogoMarchand({ nom }: { nom: string }) {
  const k = cle(nom), f = LOGOS_MARCHANDS.has(k) ? `${k}.png` : undefined;
  return <span className="lm" aria-hidden="true">{f ? <img src={`/marchands/${f}`} alt="" width={36} height={36} loading="lazy" decoding="async" /> : nom.trim().charAt(0).toUpperCase()}</span>;
}
