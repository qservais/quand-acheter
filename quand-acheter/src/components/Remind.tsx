import { nextMonth } from "@/lib/remind";
import Rappel from "./Rappel";
// Rappel du bon mois : par e-mail (Brevo, une seule fois) ou, sans JavaScript, un événement de calendrier à télécharger.
export default function Remind({ id, months }: { id: string; months: number[] }) {
  const n = nextMonth(months), quand = `${n.name}${n.y > new Date().getFullYear() ? ` ${n.y}` : ""}`;
  return <Rappel id={id} quand={quand} mois={`${n.y}-${String(n.m).padStart(2, "0")}`} fichier={`quandacheter-${id}.ics`} />;
}
