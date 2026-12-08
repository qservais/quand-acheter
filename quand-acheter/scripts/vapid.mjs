// Clés VAPID des notifications (Web Push), en une commande, à lancer soi-même : node quand-acheter/scripts/vapid.mjs
// Crée une paire P-256 (WebCrypto), la range dans les secrets GitHub du dépôt (VAPID_PUBLIC, VAPID_PRIVATE) par l'entrée standard de `gh`,
// puis lance le workflow « Secrets des Workers » qui les recopie dans les deux Workers. Les clés ne sont ni affichées ni écrites sur disque.
// Options : --essai (crée et vérifie une paire en mémoire, sans rien ranger) ; --remplacer (écrase des clés existantes : tous les
// abonnements en cours cessent de fonctionner, chaque visiteur devra réactiver les notifications).
import { spawnSync } from "node:child_process";
import readline from "node:readline/promises";
import { b64u, deB64u, jwtVapid, vapidPresent } from "../functions/push/webpush.js";
const DEPOT = "qservais/quand-acheter", WORKFLOW = "secrets-workers.yml";
const args = new Set(process.argv.slice(2)), essai = args.has("--essai"), remplacer = args.has("--remplacer");
const stop = (m) => { console.error(m); process.exit(1); };
const gh = (a, input) => spawnSync("gh", a, { input, encoding: "utf8", stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"] });

// Paire P-256 : publique = point non compressé (65 octets), privée = scalaire d (32 octets), en base64url.
async function creer() {
  const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey)), { d } = await crypto.subtle.exportKey("jwk", p.privateKey);
  return { VAPID_PUBLIC: b64u(pub), VAPID_PRIVATE: d.replace(/=+$/, "") };
}
// Vérifie la paire : formats, puis un jeton signé avec la privée et vérifié avec la publique.
async function verifier(env) {
  if (!vapidPresent(env)) throw new Error("format des clés");
  const t = await jwtVapid("https://fcm.googleapis.com", env), [h, c, s] = t.split(".");
  const cle = await crypto.subtle.importKey("raw", deB64u(env.VAPID_PUBLIC), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  if (!(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, cle, deB64u(s), new TextEncoder().encode(`${h}.${c}`)))) throw new Error("signature");
}

if (essai) {
  const env = await creer(); await verifier(env);
  console.log("Essai réussi : une paire VAPID valide a été créée et vérifiée en mémoire. Rien n'a été rangé ni affiché.");
  process.exit(0);
}

if (gh(["auth", "status"]).status !== 0) stop("gh n'est pas connecté : lancez d'abord « gh auth login ».");
const l = gh(["secret", "list", "-R", DEPOT, "--json", "name"]);
if (l.status !== 0) stop(`Impossible de lire la liste des secrets de ${DEPOT} : ${l.stderr.trim()}`);
const existants = JSON.parse(l.stdout || "[]").map((x) => x.name).filter((n) => n === "VAPID_PUBLIC" || n === "VAPID_PRIVATE");
if (existants.length && !remplacer) stop(`Des clés existent déjà (${existants.join(", ")}). Rien n'est changé.\nLes remplacer casse tous les abonnements en cours : seulement si c'est voulu, relancez avec --remplacer.`);
if (existants.length) {
  console.warn("ATTENTION : remplacer les clés VAPID rend inutilisables tous les abonnements aux notifications existants.");
  if (!process.stdin.isTTY) stop("Confirmation impossible sans terminal. Rien n'est changé.");
  const q = readline.createInterface({ input: process.stdin, output: process.stdout });
  const r = await q.question("Tapez REMPLACER pour confirmer : "); q.close();
  if (r.trim() !== "REMPLACER") stop("Abandon. Rien n'est changé.");
}

const env = await creer(); await verifier(env);
for (const nom of ["VAPID_PRIVATE", "VAPID_PUBLIC"]) {
  const r = gh(["secret", "set", nom, "-R", DEPOT], env[nom]); // valeur sur l'entrée standard, jamais en argument
  if (r.status !== 0) stop(`Échec pour ${nom} : ${r.stderr.trim()}\nLes deux clés doivent aller ensemble : relancez avec --remplacer.`);
  console.log(`${nom} rangé dans les secrets de ${DEPOT}.`);
}
const w = gh(["workflow", "run", WORKFLOW, "-R", DEPOT]);
if (w.status !== 0) stop(`Clés rangées, mais le workflow n'a pas démarré : ${w.stderr.trim()}\nLancez « Secrets des Workers » à la main dans GitHub Actions.`);
console.log("Workflow « Secrets des Workers » lancé : les clés seront dans les deux Workers d'ici une minute. Les notifications s'ouvrent ensuite d'elles-mêmes.");
