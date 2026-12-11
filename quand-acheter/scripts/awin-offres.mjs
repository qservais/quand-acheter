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

// Awin occupé (429, 503, 504) : un seul nouvel essai après Retry-After (60 s sans en-tête, 120 s au plus). Autre refus : abandon direct.
async function appel(url, options) {
  for (let essai = 1; ; essai++) {
    const r = await fetch(url, { ...options, signal: AbortSignal.timeout(30000) });
    if (r.ok) return r.json();
    if (essai >= 2 || ![429, 503, 504].includes(r.status)) throw new Error(`Awin a répondu ${r.status}`);
    const v = r.headers.get("retry-after")?.trim(), s = !v ? NaN : /^\d+$/.test(v) ? Number(v) : (Date.parse(v) - Date.now()) / 1000;
    const attente = Math.min(s >= 0 ? Math.ceil(s) : 60, 120);
    console.log(`[offres awin] Awin a répondu ${r.status} : nouvel essai dans ${attente} s.`);
    await new Promise((ok) => setTimeout(ok, attente * 1000));
  }
}

function page(status, n) {
  return appel(`https://api.awin.com/publisher/${EDITEUR}/promotions`, {
    method: "POST", headers: { Authorization: `Bearer ${JETON}`, "Content-Type": "application/json" },
    body: JSON.stringify({ filters: { membership: "joined", regionCodes: ["BE"], status, type: "all" }, pagination: { page: n, pageSize: 200 } }),
  });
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
