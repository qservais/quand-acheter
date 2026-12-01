import { split } from "@/lib/title";
export default function Name({ name, brand, note }: { name: string; brand?: string | null; note?: string }) {
  const { base, specs: s } = split(name, brand), specs = note ? [...s, note] : s;
  return (<span className="nm"><span className="nm-b">{base}</span>{specs.length > 0 && <>{" "}<small>{specs.join(", ")}</small></>}</span>);
}
