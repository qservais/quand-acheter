import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { CAMPAGNES } from "../config/bannieres.mjs";
import { CATEGORIES } from "../config/categories.mjs";
const taille = (b) => {
  if (b.toString("latin1", 0, 3) === "GIF") return `${b.readUInt16LE(6)}x${b.readUInt16LE(8)}`;
  for (let i = 2; i < b.length;) { const m = b[i + 1]; if (m >= 0xc0 && m <= 0xc3) return `${b.readUInt16BE(i + 7)}x${b.readUInt16BE(i + 5)}`; i += 2 + b.readUInt16BE(i + 2); }
};
test("campagnes : images présentes au format annoncé, rayons existants, lien numéroté", () => {
  const slugs = new Set(CATEGORIES.map((c) => c.slug));
  for (const c of CAMPAGNES) {
    assert.match(c.lien, /\{id\}/, c.id);
    for (const r of c.rayons) assert.ok(slugs.has(r), `${c.id} : ${r}`);
    for (const [f, v] of Object.entries(c.visuels)) for (const [, src] of Object.values(v)) assert.equal(taille(fs.readFileSync(new URL(`../public${src}`, import.meta.url))), f, src);
  }
});
