import { test } from "node:test";
import assert from "node:assert/strict";
import { serieDuJour, verdict, choisirSujet, reponses } from "./choix.mjs";

test("série du jour selon le jour de la semaine", () => {
  assert.equal(serieDuJour(new Date("2026-12-14")), "nachete");
  assert.equal(serieDuJour(new Date("2026-12-15")), "devine");
  assert.equal(serieDuJour(new Date("2026-12-12")), null);
  assert.equal(serieDuJour(new Date("2026-12-12"), "devine"), "devine");
});

test("verdict : même règle que verdictMois", () => {
  assert.deepEqual(verdict([1, 2], new Date("2026-12-09")), { bon: false, prochain: 1 });
  assert.equal(verdict([11, 12], new Date("2026-12-09")).bon, true);
});

test("choisirSujet écarte les sujets vus depuis moins de 60 jours, ordre stable", () => {
  const sujets = ["ps5", "switch-2", "iphone", "dyson"].map((slug) => ({ slug }));
  const d = new Date("2026-12-09");
  const deja = { "qa:ps5": "2026-11-20", "qa:switch-2": "2026-09-01", "qa:iphone": "2026-12-01" };
  const x = choisirSujet(sujets, deja, d);
  assert.ok(["switch-2", "dyson"].includes(x.slug));
  assert.equal(choisirSujet(sujets, deja, d).slug, x.slug);
  assert.equal(choisirSujet(sujets, { "qa:ps5": "2026-12-01", "qa:switch-2": "2026-12-01", "qa:iphone": "2026-12-01", "qa:dyson": "2026-12-01" }, d), null);
});

test("reponses : 3 entiers distincts, dont la bonne, jamais le prix du jour", () => {
  for (let g = 1; g <= 200; g++) {
    const r = reponses(444, 499, g);
    assert.equal(r.length, 3);
    assert.equal(new Set(r).size, 3);
    assert.ok(r.includes(444));
    assert.ok(!r.includes(499));
    for (const v of r.filter((v) => v !== 444)) {
      assert.ok(Number.isInteger(v));
      const e = Math.abs(v - 444) / 444;
      assert.ok(e >= 0.12 && e <= 0.30, `${v} : écart ${e}`);
    }
  }
});
