import { test } from "node:test";
import assert from "node:assert/strict";
import { ecarts } from "../scripts/partage-r2.mjs";
test("partage-r2 : seules les images nouvelles ou changées partent, les disparues sont effacées", () => {
  assert.deepEqual(ecarts({ a: "1", b: "1", c: "1" }, { a: "1", b: "2", d: "1" }), { envoyer: ["b", "d"], effacer: ["c"] });
  assert.deepEqual(ecarts({}, { a: "1" }), { envoyer: ["a"], effacer: [] });
});
