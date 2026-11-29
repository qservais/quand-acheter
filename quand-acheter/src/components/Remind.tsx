import { nextMonth } from "@/lib/remind";
// Lien vers un événement de calendrier : sans compte ni donnée personnelle.
export default function Remind({ id, months }: { id: string; months: number[] }) {
  const n = nextMonth(months);
  return (<a className="remind" href={`/rappel/${id}.ics`} download={`quandacheter-${id}.ics`}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16v14H4zM4 10h16M8 3v5M16 3v5M12 13v4M10 15h4" /></svg>Me le rappeler en {n.name}{n.y > new Date().getFullYear() ? ` ${n.y}` : ""}</a>);
}
