// Clés des alertes de baisse, en une commande, à lancer soi-même depuis le Mac, à la racine du dépôt : node quand-acheter/scripts/cles-alertes.mjs
// 1. vérifie gh (connecté) et l'accès SSH au serveur OVH ;
// 2. crée en mémoire la paire VAPID (P-256) et PUSH_LOT_CLE (32 octets aléatoires) ; demande, si on veut, la clé API Brevo (saisie masquée, vide = inchangée) ;
// 3. écrit ces lignes dans /home/bolflux/.env : valeurs passées par l'entrée standard de ssh, fichier temporaire 600 (bolflux) puis mv, autres lignes intactes ;
// 4. range VAPID_PUBLIC et PUSH_LOT_CLE dans les secrets GitHub (entrée standard de gh) et lance « Secrets des Workers ».
// Rien n'est passé en argument, affiché (sauf la clé publique, qui n'est pas secrète) ni écrit sur le disque du Mac.
// --essai : crée et vérifie les clés en mémoire, sans rien écrire ni contacter. --remplacer : écrase des clés VAPID déjà posées
// (tous les abonnements aux notifications cessent alors de fonctionner : chaque visiteur devra les réactiver).
import { spawnSync } from "node:child_process";
import readline from "node:readline/promises";
import { pathToFileURL } from "node:url";
import { realpathSync } from "node:fs";
import { b64u, deB64u, jwtVapid, vapidPresent } from "../functions/push/webpush.js";
const DEPOT = "qservais/quand-acheter", WORKFLOW = "secrets-workers.yml";
const SSH = ["-i", `${process.env.HOME}/.ssh/ovh_bolflux`, "-o", "BatchMode=yes", "-o", "ConnectTimeout=20", "ubuntu@51.161.177.120"];
const args = new Set(process.argv.slice(2)), essai = args.has("--essai"), remplacer = args.has("--remplacer");
const stop = (m) => { console.error(m); process.exit(1); };
const lancer = (cmd, a, input) => spawnSync(cmd, a, { input, encoding: "utf8", stdio: [input === undefined ? "ignore" : "pipe", "pipe", "pipe"] });
const VALEUR = /^[A-Za-z0-9_-]{16,200}$/;

// Paire VAPID : publique = point non compressé (65 octets), privée = scalaire d (32 octets), en base64url ; PUSH_LOT_CLE = 32 octets aléatoires.
async function creer() {
  const p = await crypto.subtle.generateKey({ name: "ECDSA", namedCurve: "P-256" }, true, ["sign", "verify"]);
  const pub = new Uint8Array(await crypto.subtle.exportKey("raw", p.publicKey)), { d } = await crypto.subtle.exportKey("jwk", p.privateKey);
  return { VAPID_PUBLIC: b64u(pub), VAPID_PRIVATE: d.replace(/=+$/, ""), PUSH_LOT_CLE: b64u(crypto.getRandomValues(new Uint8Array(32))) };
}
async function verifier(c) {
  if (!vapidPresent(c) || deB64u(c.PUSH_LOT_CLE)?.length !== 32 || !Object.values(c).every((v) => VALEUR.test(v))) throw new Error("format des clés");
  const [h, x, s] = (await jwtVapid("https://fcm.googleapis.com", c)).split(".");
  const k = await crypto.subtle.importKey("raw", deB64u(c.VAPID_PUBLIC), { name: "ECDSA", namedCurve: "P-256" }, false, ["verify"]);
  if (!(await crypto.subtle.verify({ name: "ECDSA", hash: "SHA-256" }, k, deB64u(s), new TextEncoder().encode(`${h}.${x}`)))) throw new Error("signature");
}
// Côté serveur (root) : lit « NOM=valeur » sur l'entrée standard, garde les autres lignes du .env, remplace celles-ci, puis mv.
export const ECRIRE = `set -euo pipefail
F=${process.env.CLES_ENV_ESSAI ?? "/home/bolflux/.env"}; T=$(mktemp "$F.XXXXXX"); trap 'rm -f "$T"' EXIT
${process.env.CLES_ENV_ESSAI ? "" : "chown bolflux:bolflux \"$T\"; "}chmod 600 "$T"
NOMS=(); VALS=()
while IFS='=' read -r nom val; do
  [[ "$nom" =~ ^(VAPID_PUBLIC|VAPID_PRIVATE|PUSH_LOT_CLE|BREVO_API_KEY)$ && "$val" =~ ^[A-Za-z0-9_-]+$ ]] || { echo "ligne refusée" >&2; exit 1; }
  NOMS+=("$nom"); VALS+=("$val")
done
[ \${#NOMS[@]} -gt 0 ] || exit 1
motif="^($(IFS='|'; echo "\${NOMS[*]}"))="
{ [ -f "$F" ] && grep -vE "$motif" "$F" || true; } > "$T"
for i in "\${!NOMS[@]}"; do printf "%s='%s'\\n" "\${NOMS[$i]}" "\${VALS[$i]}" >> "$T"; done
mv "$T" "$F"; trap - EXIT
echo "ok"`;
export const distant = (script) => `sudo bash -c "$(echo ${Buffer.from(script).toString("base64")} | base64 -d)"`;

// Saisie masquée (rien ne s'affiche), Entrée pour valider ; vide = ne pas toucher.
function saisieMasquee(question) {
  return new Promise((ok) => {
    if (!process.stdin.isTTY) return ok("");
    process.stdout.write(question); let v = "";
    process.stdin.setRawMode(true); process.stdin.resume(); process.stdin.setEncoding("utf8");
    const fin = (x) => { process.stdin.setRawMode(false); process.stdin.pause(); process.stdin.off("data", lu); process.stdout.write("\n"); ok(x); };
    const lu = (c) => { for (const ch of c) {
      if (ch === "\r" || ch === "\n") return fin(v.trim());
      if (ch === "\u0003") { process.stdout.write("\n"); process.exit(1); }
      if (ch === "\u007f" || ch === "\b") v = v.slice(0, -1); else if (ch >= " ") v += ch;
    } };
    process.stdin.on("data", lu);
  });
}

async function principal() {
if (essai) {
  const c = await creer(); await verifier(c);
  if (!ECRIRE.includes("mv \"$T\" \"$F\"") || !/^sudo bash -c "\$\(echo [A-Za-z0-9+/=]+ \| base64 -d\)"$/.test(distant(ECRIRE))) throw new Error("commande distante");
  console.log("Essai réussi : paire VAPID et PUSH_LOT_CLE créées et vérifiées en mémoire. Rien n'a été écrit, rangé ni contacté.");
  process.exit(0);
}

if (lancer("gh", ["auth", "status"]).status !== 0) stop("gh n'est pas connecté : lancez d'abord « gh auth login ».");
if (lancer("ssh", [...SSH, "true"]).status !== 0) stop("Pas d'accès SSH au serveur (clé ~/.ssh/ovh_bolflux). Rien n'est changé.");
// Clés déjà posées ? Le serveur ne renvoie qu'un nombre de lignes, jamais une valeur.
const n = lancer("ssh", [...SSH, "sudo grep -cE \"^VAPID_(PUBLIC|PRIVATE)='?[A-Za-z0-9_-]\" /home/bolflux/.env || true"]);
if (n.status !== 0) stop("Lecture du .env du serveur impossible. Rien n'est changé.");
if (Number(n.stdout.trim()) > 0) {
  if (!remplacer) stop("Des clés VAPID existent déjà sur le serveur. Rien n'est changé.\nLes remplacer casse tous les abonnements aux notifications : seulement si c'est voulu, relancez avec --remplacer.");
  console.warn("ATTENTION : remplacer les clés VAPID rend inutilisables tous les abonnements aux notifications existants.");
  if (!process.stdin.isTTY) stop("Confirmation impossible sans terminal. Rien n'est changé.");
  const q = readline.createInterface({ input: process.stdin, output: process.stdout });
  const r = await q.question("Tapez REMPLACER pour confirmer : "); q.close();
  if (r.trim() !== "REMPLACER") stop("Abandon. Rien n'est changé.");
}

const c = await creer(); await verifier(c);
const brevo = await saisieMasquee("Clé API Brevo d'envoi (facultatif, rien ne s'affiche ; Entrée seule = ne pas toucher) : ");
if (brevo && !VALEUR.test(brevo)) stop("Clé Brevo de forme inattendue (lettres, chiffres, tirets). Rien n'est changé.");
if (brevo && !brevo.startsWith("xkeysib-")) console.warn("Note : une clé API Brevo commence d'habitude par « xkeysib- ».");
const lignes = [["VAPID_PUBLIC", c.VAPID_PUBLIC], ["VAPID_PRIVATE", c.VAPID_PRIVATE], ["PUSH_LOT_CLE", c.PUSH_LOT_CLE], ...(brevo ? [["BREVO_API_KEY", brevo]] : [])];
const w = lancer("ssh", [...SSH, distant(ECRIRE)], lignes.map(([k, v]) => `${k}=${v}\n`).join(""));
if (w.status !== 0 || w.stdout.trim() !== "ok") stop(`Écriture du .env du serveur ratée : ${w.stderr.trim().slice(0, 300)}\nRien d'autre n'est changé.`);
console.log(`Serveur : ${lignes.map((l) => l[0]).join(", ")} écrits dans /home/bolflux/.env.`);
for (const nom of ["PUSH_LOT_CLE", "VAPID_PUBLIC"]) {
  const r = lancer("gh", ["secret", "set", nom, "-R", DEPOT], c[nom]); // valeur sur l'entrée standard, jamais en argument
  if (r.status !== 0) stop(`Échec pour ${nom} dans GitHub : ${r.stderr.trim()}\nLe serveur a déjà les nouvelles clés : relancez avec --remplacer.`);
  console.log(`${nom} rangé dans les secrets de ${DEPOT}.`);
}
const g = lancer("gh", ["workflow", "run", WORKFLOW, "-R", DEPOT]);
if (g.status !== 0) stop(`Le workflow n'a pas démarré : ${g.stderr.trim()}\nLancez « Secrets des Workers » à la main dans GitHub Actions.`);
console.log(`Workflow « Secrets des Workers » lancé : les Workers auront la clé d'ici une minute.\nClé publique (non secrète) : ${c.VAPID_PUBLIC}`);
}
// Lancé directement (pas importé par un test).
if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) await principal();
