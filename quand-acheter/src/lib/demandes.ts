import fs from "node:fs";
import path from "node:path";
import { live, withVerdict } from "./data";
type D = { s: "suivi" | "refus" | "attente"; r?: string; slug?: string; n?: 1; d: string };
export const demandes = (): Record<string, D> => { try { return JSON.parse(fs.readFileSync(path.join(process.cwd(), "data", "demandes.json"), "utf8")); } catch { return {}; } };
// Derniers produits ajoutés grâce aux visiteurs.
export const ajouts = (n: number) => { const m = new Map(live().map((p) => [p.slug, p])); return Object.values(demandes()).filter((x) => x.n && x.slug && m.has(x.slug)).sort((a, b) => b.d.localeCompare(a.d)).slice(0, n).map((x) => withVerdict(m.get(x.slug!)!)); };
