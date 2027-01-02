// Le relevé s'enregistre même quand main a modifié une fiche qu'il supprime (scripts/pousser.sh ; relevé perdu le 2/01/2027 à 4:58 UTC).
import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs"; import os from "node:os"; import path from "node:path";
const S = path.resolve("scripts/pousser.sh");
test("fiche supprimée par le relevé, modifiée sur main : la suppression gagne, le reste est gardé", () => {
  const T = fs.mkdtempSync(path.join(os.tmpdir(), "pousser-")), env = { ...process.env, PAUSE: "0", GIT_CONFIG_GLOBAL: "/dev/null", GIT_AUTHOR_NAME: "t", GIT_AUTHOR_EMAIL: "t@t", GIT_COMMITTER_NAME: "t", GIT_COMMITTER_EMAIL: "t@t" };
  const g = (d, ...a) => execFileSync("git", a, { cwd: path.join(T, d), env, stdio: "pipe" }).toString(), w = (d, f, x) => fs.writeFileSync(path.join(T, d, "app", f), x);
  g(".", "init", "-q", "--bare", "-b", "main", "o"); g(".", "clone", "-q", "o", "a"); g("a", "checkout", "-q", "-B", "main"); fs.mkdirSync(path.join(T, "a", "app"));
  for (const f of ["double.json", "prix.json"]) w("a", f, "1\n"); g("a", "add", "."); g("a", "commit", "-qm", "base"); g("a", "push", "-q", "-u", "origin", "main"); g(".", "clone", "-q", "o", "b");
  w("b", "double.json", "2\n"); w("b", "prix.json", "2\n"); w("b", "flux.json", "1\n"); g("b", "add", "."); g("b", "commit", "-qm", "flux"); g("b", "push", "-q");
  fs.rmSync(path.join(T, "a", "app", "double.json")); w("a", "prix.json", "3\n"); g("a", "add", "-A"); g("a", "commit", "-qm", "relevé");
  execFileSync("bash", [S], { cwd: path.join(T, "a", "app"), env, stdio: "pipe" });
  assert.equal(g("o", "ls-tree", "--name-only", "main", "app/").trim(), "app/flux.json\napp/prix.json"); assert.equal(g("o", "show", "main:app/prix.json"), "3\n");
  fs.rmSync(T, { recursive: true, force: true });
});
