// Logo du marchand devant son nom, pour qu'on le reconnaisse d'un coup d'œil. Sans fichier connu : son initiale.
// Les fichiers sont dans public/marchands/ ; la liste évite de demander une image absente.
const LOGOS: Record<string, string> = {alternate: "alternate.png", amazon: "amazon.png", artcraft: "artcraft.png", bol: "bol.png", coolblue: "coolblue.png", electrodepot: "electrodepot.png", gomibo: "gomibo.png", ikea: "ikea.png", maxizoo: "maxizoo.png", mediamarkt: "mediamarkt.png", mrbricolage: "mrbricolage.png", steam: "steam.png", vandenborre: "vandenborre.png", zooplus: "zooplus.png"};
const cle = (nom: string) => nom.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s*\(.*\)$/, "").replace(/\.com(\.be)?$|\.be$/, "").replace(/[^a-z]/g, "");
export default function LogoMarchand({ nom }: { nom: string }) {
  const k = cle(nom), f = Object.hasOwn(LOGOS, k) ? LOGOS[k] : undefined;
  return <span className="lm" aria-hidden="true">{f ? <img src={`/marchands/${f}`} alt="" width={36} height={36} loading="lazy" decoding="async" /> : nom.trim().charAt(0).toUpperCase()}</span>;
}
