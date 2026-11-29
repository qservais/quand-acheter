import { reminders, nextMonth } from "@/lib/remind";
import { SITE_URL } from "../../../../config/site.mjs";
export const dynamic = "force-static"; export const dynamicParams = false;
export const generateStaticParams = () => reminders.map((r) => ({ file: `${r.id}.ics` }));
export async function GET(_: Request, { params }: { params: Promise<{ file: string }> }) {
  const file = (await params).file, it = reminders.find((x) => `${x.id}.ics` === file)!, n = nextMonth(it.months);
  const end = `${n.day.slice(0, 6)}02`, url = `${SITE_URL}${it.path}`, stamp = new Date().toISOString().replace(/[-:]|\.\d+/g, "");
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//QuandAcheter//Rappel//FR", "BEGIN:VEVENT", `UID:${it.id}-${n.day}@quandacheter.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${n.day}`, `DTEND;VALUE=DATE:${end}`, `SUMMARY:C’est le bon mois pour acheter ${it.one}`, `DESCRIPTION:Prix du jour et historique : ${url}`, `URL:${url}`, "TRANSP:TRANSPARENT", "BEGIN:VALARM", "ACTION:DISPLAY", "DESCRIPTION:Rappel", "TRIGGER;VALUE=DURATION:PT9H", "END:VALARM", "END:VEVENT", "END:VCALENDAR", ""].join("\r\n");
  return new Response(ics, { headers: { "Content-Type": "text/calendar; charset=utf-8" } });
}
