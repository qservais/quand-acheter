// Garde-fou des adresses en double (src/lib/doublons.ts, appelé par allProducts) : une fiche par slug, choix stable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { uneParSlug } from "../src/lib/doublons.ts";

const f = (id, slug, lastSeen, seenAt) => ({ id, slug, lastSeen, seenAt });
test("même slug : la fiche la plus récemment relevée reste, quel que soit l'ordre de lecture", () => {
  const bol = f("bol-1", "krups-f4720057-2117674", "2026-12-22"), vdb = f("vandenborre-1", "krups-f4720057-2117674", "2026-12-12"), seule = f("coolblue-9", "autre-9", "2026-12-01");
  for (const l of [[bol, vdb, seule], [seule, vdb, bol]]) { const r = uneParSlug(l); assert.deepEqual(r.gardees.map((p) => p.id).sort(), ["bol-1", "coolblue-9"]); assert.deepEqual(r.ecartees, [vdb]); }
});
test("même jour : l'heure du relevé départage, puis le plus petit id", () => {
  const a = f("bol-1", "s", "2026-12-22", "2026-12-22T02:50Z"), b = f("vandenborre-1", "s", "2026-12-22", "2026-12-22T07:51Z"), c = f("coolblue-1", "s", "2026-12-22", "2026-12-22T07:51Z");
  assert.deepEqual(uneParSlug([a, b]).gardees, [b]);
  assert.deepEqual(uneParSlug([b, c]).gardees, [c]); assert.deepEqual(uneParSlug([c, b]).gardees, [c]);
});
test("sans doublon : rien n'est écarté, l'ordre est conservé", () => {
  const l = [f("b", "y", "2026-12-01"), f("a", "x", "2026-12-02")];
  assert.deepEqual(uneParSlug(l), { gardees: l, ecartees: [] });
});
