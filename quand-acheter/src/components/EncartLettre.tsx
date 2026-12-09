import Encart from "./Encart";
import { universLettre } from "@/lib/lettre";
import { LANGUE } from "@/lib/langue";
import { LETTRE } from "../../config/lettre.mjs";
// Encart d'inscription à la lettre : seulement si la liste Brevo de cette langue existe. Inscrit à tous les rayons (on change de rayons sur /newsletter/).
export default function EncartLettre() {
  const c = LETTRE[LANGUE];
  return c.liste > 0 && c.modele > 0 ? <Encart rayons={universLettre().map((u) => u.slug)} /> : null;
}
