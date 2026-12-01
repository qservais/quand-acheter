import Icon from "@/components/Icon";
import { categories } from "@/lib/data";
import { duels } from "@/lib/versus";
import { page as share } from "@/lib/share";
export const metadata = share({ title: "Comparer deux modèles : lequel acheter ?", description: "iPhone, Galaxy, Pixel, Apple Watch, iPad : prix du jour et plus bas connus, modèle contre modèle.", path: "/comparer/", img: "comparer" });
export default function Page() { return (<><h1 className="h-ic"><Icon id="comparer" className="ic-xl" /><span>Comparer deux modèles</span></h1>{categories.map((c) => { const l = duels().filter((d) => d.a.cat === c.slug); return l.length > 0 && <section key={c.slug}><h2>{c.name}</h2><div className="chips">{l.map((d) => <a key={d.slug} href={`/comparer/${d.slug}/`}>{d.a.full} ou {d.b.full}</a>)}</div></section>; })}</>); }
