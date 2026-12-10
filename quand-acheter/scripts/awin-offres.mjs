// Offres des annonceurs Awin (codes promo et promotions) : lues avant chaque construction du site (publier.yml),
// écrites dans data/awin-offres.json, puis montrées dans les rayons concernés (src/lib/offres-awin.ts).
// API éditeur Awin, « Promotions » : programmes rejoints, Belgique, offres actives ou à venir.
// Jeton : AWIN_API_TOKEN (secret GitHub, lecture seule), envoyé dans l'en-tête, jamais écrit.
// Sans jeton ou si Awin ne répond pas, le fichier déjà présent est gardé tel quel.
import fs from "node:fs/promises";
import path from "node:path";
const JETON = process.env.AWIN_API_TOKEN, EDITEUR = process.env.AWIN_PUBLISHER || "3171293";
const SORTIE = path.join(path.dirname(new URL(import.meta.url).pathname), "..", "data", "awin-offres.json");
if (!JETON) { console.log("[offres awin] AWIN_API_TOKEN absent : offres gardées telles quelles."); process.exit(0); }

async function page(status, n) {
  const r = await fetch(`https://api.awin.com/publisher/${EDITEUR}/promotions`, {
    method: "POST", headers: { Authorization: `Bearer ${JETON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ filters: { membership: "joined", regionCodes: ["BE"], status, type: "all" }, pagination: { page: n, pageSize: 200 } }),
    signal: AbortSignal.timeout(30000),
  });
  if (!r.ok) throw new Error(`Awin a répondu ${r.status}`);
  return r.json();
}

try {
  const offres = [];
  for (const status of ["active", "upcoming"]) {
    for (let n = 1; n <= 10; n++) {
      const d = await page(status, n), l = d.data ?? [];
      for (const o of l) offres.push({
        id: o.promotionId, mid: String(o.advertiser?.id ?? ""), marchand: o.advertiser?.name ?? "", type: o.type, code: o.voucher?.code || o.code || "",
        titre: o.title ?? "", description: o.description ?? "", conditions: o.terms ?? "", du: o.startDate, au: o.endDate, url: o.url ?? "", lien: o.urlTracking ?? "",
      });
      if (l.length < 200) break;
    }
  }
  const vus = new Set(), uniques = offres.filter((o) => !vus.has(o.id) && vus.add(o.id)).sort((a, b) => a.id - b.id);
  await fs.writeFile(SORTIE, JSON.stringify({ genere: new Date().toISOString(), offres: uniques }, null, 1) + "\n");
  console.log(`[offres awin] ${uniques.length} offres (${[...new Set(uniques.map((o) => o.marchand))].join(", ")}).`);
} catch (e) {
  console.log(`::warning::[offres awin] ${e.message} : offres gardées telles quelles.`);
}
