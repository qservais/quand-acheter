// Filtre des robots sur /api/clic (functions/api/clic.js).
import { test } from "node:test";
import assert from "node:assert/strict";
import { robot } from "../functions/api/clic.js";

test("écarte les robots, garde les vrais navigateurs", () => {
  assert.ok(robot("Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X) AppleWebKit/605.1.15"));
  assert.ok(robot("Mozilla/5.0 (compatible; Googlebot/2.1)"));
  assert.ok(robot(null));
  assert.ok(!robot("Mozilla/5.0 (iPhone; CPU iPhone OS 26_6 like Mac OS X) AppleWebKit/605.1.15 Version/26.6 Mobile Safari"));
  assert.ok(!robot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/158.0 Safari/537.36"));
});
