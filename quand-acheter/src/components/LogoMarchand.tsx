// Logo du marchand devant son nom, pour qu'on le reconnaisse d'un coup d'œil. Sans fichier connu : son initiale.
// Les fichiers sont dans public/marchands/ ; la liste évite de demander une image absente.
const LOGOS: Record<string, string> = {};
const cle = (nom: string) => nom.toLowerCase().replace(/\s*\(.*\)$/, "").replace(/\.com(\.be)?$|\.be$/, "").replace(/[^a-z]/g, "");
export default function LogoMarchand({ nom }: { nom: string }) {
  const f = LOGOS[cle(nom)];
  return <span className="lm" aria-hidden="true">{f ? <img src={`/marchands/${f}`} alt="" width={36} height={36} loading="lazy" decoding="async" /> : nom.trim().charAt(0).toUpperCase()}</span>;
}
