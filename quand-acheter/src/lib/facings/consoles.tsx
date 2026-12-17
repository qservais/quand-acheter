import { ConsolesMere } from "@/components/ConsolesSilo";
import { rayons } from "./rayons";
import type { Facing } from "./types";
// Rayon consoles, page mère du silo consoles (lib/consoles-silo) : mêmes filtres que les autres rayons (./rayons), plus le prix du jour de chaque console.
export const consoles: Facing = { id: "consoles", cats: ["consoles"], reperes: rayons.reperes, Haut: () => <ConsolesMere /> };
