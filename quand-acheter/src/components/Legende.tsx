import { meta } from "@/lib/data";
import { le } from "@/lib/soldes-silo";
import { PAYS } from "@/lib/pays-site";
// Légende de tableau datée et sourcée : un tableau repris seul (moteur, assistant, lecteur d'écran) dit ce qu'il montre, quand et d'après qui. Hors écran (.sr).
export default function Legende({ t, d = meta().lastRun ?? "" }: { t: string; d?: string }) {
  const j = le(d);
  return <caption className="sr">{t}{j && <> au {j}</>}, relevés QuandAcheter{PAYS === "BE" && ", magasins belges"}</caption>;
}
