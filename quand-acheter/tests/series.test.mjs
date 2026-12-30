import test from "node:test";
import assert from "node:assert/strict";
import { styles } from "../src/lib/series.ts";
test("une couleur par magasin, jamais deux fois la même", () => {
  const ids = ["bol", "dreamland", "coolblue", "conrad", "lego", "brickworld", "joybuy"];
  const m = styles(ids); assert.equal(new Set([...m.values()].map((x) => x.c)).size, ids.length);
});
test("bol qui arrive en direct ne repeint pas les autres", () => {
  const a = styles(["coolblue", "tink", "lg"]), b = styles(["coolblue", "tink", "lg", "bol"]);
  for (const id of ["coolblue", "tink", "lg"]) assert.deepEqual(a.get(id), b.get(id));
});
test("jamais le vert ni le rouge des avis", () => { for (const { c } of styles(["bol", "a", "b", "c", "d", "e", "f", "g"]).values()) assert.ok(!["#0b7048", "#e8190c", "#b5130a"].includes(c)); });
