import { indexees } from "./indexee";
// Pages proposées par la recherche : familles indexées seulement (lib/indexee, seuils de tous les silos).
const families = indexees();
import { collections } from "./collections";
import { duels } from "./versus";
import { navCategories } from "./data";
import type { Page } from "@/components/Search";
// Pages proposées par la recherche, avec leurs mots-clés.
export const searchPages: Page[] = [...families.map((f) => ({ href: `/quand-acheter/${f.slug}/`, label: `Quand acheter ${f.one} ?`, keys: `${f.name} ${f.one}` })), ...navCategories.map((c) => ({ href: `/meilleur-moment-pour-acheter/${c.slug}/`, label: `Quand acheter ${c.one} ?`, keys: `${c.one} ${c.name}` })), ...collections().filter((c) => c.ok && c.kind !== "cadeau").map((c) => ({ href: c.path, label: c.h1, keys: c.h1 })), ...duels().map((d) => ({ href: `/comparer/${d.slug}/`, label: `${d.a.full} ou ${d.b.full} ?`, keys: `${d.a.full} ${d.b.full} comparer` })), { href: "/cyber-monday/", label: "Cyber Monday", keys: "cyber monday black friday" }, { href: "/soldes/", label: "Soldes", keys: "soldes solde janvier juillet" }, { href: "/idees-cadeaux/", label: "Idées cadeaux", keys: "cadeau cadeaux noel idee" }, { href: "/moins-cher/", label: "Moins cher ailleurs", keys: "moins cher comparer prix" }];
