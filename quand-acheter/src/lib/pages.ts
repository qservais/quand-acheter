import { families } from "./families";
import { navCategories } from "./data";
import type { Page } from "@/components/Search";
// Pages proposées par la recherche, avec leurs mots-clés.
export const searchPages: Page[] = [...families.map((f) => ({ href: `/quand-acheter/${f.slug}/`, label: `Quand acheter ${f.one} ?`, keys: `${f.name} ${f.one}` })), ...navCategories.map((c) => ({ href: `/meilleur-moment-pour-acheter/${c.slug}/`, label: `Quand acheter ${c.one} ?`, keys: `${c.one} ${c.name}` }))];
