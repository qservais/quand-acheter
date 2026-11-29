import { split } from "@/lib/title";
export default function Name({ name, brand }: { name: string; brand?: string | null }) {
  const { base, specs } = split(name, brand);
  return (<span className="nm"><span className="nm-b">{base}</span>{specs.length > 0 && <>{" "}<small>{specs.join(", ")}</small></>}</span>);
}
