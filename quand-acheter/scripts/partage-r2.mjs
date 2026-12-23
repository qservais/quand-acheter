// Images de partage des fiches (og:image, produit-*.png) : envoyées sur R2 et retirées de la construction, avant le dépôt sur Cloudflare Workers.
// Près de la moitié des fichiers du site étaient ces images (40 599 sur 86 719 le 22/12/2026), pour 100 000 permis par version.
// Adresses inchangées : worker/index.js les lit dans R2. Celles de l'accueil, des rayons et des guides restent des fichiers du site.
//   node scripts/partage-r2.mjs be|nl <dossier des images>
// Seules les images nouvelles ou changées partent : <site>/manifeste.json garde l'empreinte de chacune (un million d'écritures gratuites par mois).
// Par lots de LOT images, quatre envois à la fois, manifeste écrit après chaque lot : le premier envoi (39 000 images, plus de 20 minutes d'un seul
// tenant le 23/12/2026) reprend où il en était s'il est coupé.
// Une erreur : avertissement, et les images restent dans la construction, comme avant R2. Elles n'en sortent qu'une fois toutes sur R2.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawn } from "node:child_process";
const BUCKET = "quandacheter-partage", LOT = 4000, VOIES = 4;
export const ecarts = (avant, apres) => ({ envoyer: Object.keys(apres).filter((f) => avant[f] !== apres[f]), effacer: Object.keys(avant).filter((f) => !(f in apres)) });

async function main([site, dossier]) {
  if (!["be", "nl"].includes(site) || !dossier) throw new Error("usage : partage-r2.mjs be|nl <dossier>");
  const jeton = process.env.CLOUDFLARE_API_TOKEN, compte = process.env.CLOUDFLARE_ACCOUNT_ID; if (!jeton || !compte) throw new Error("jeton ou compte Cloudflare absent");
  const images = fs.readdirSync(dossier).filter((f) => /^produit-.+\.png$/.test(f)); if (!images.length) throw new Error(`aucune image de fiche dans ${dossier}`);
  const apres = Object.fromEntries(images.map((f) => [f, createHash("md5").update(fs.readFileSync(path.join(dossier, f))).digest("hex")]));
  // Clés S3 tirées du jeton d'API : son identifiant et l'empreinte SHA-256 de sa valeur (https://developers.cloudflare.com/r2/api/tokens/).
  const v = await (await fetch("https://api.cloudflare.com/client/v4/user/tokens/verify", { headers: { Authorization: `Bearer ${jeton}` }, signal: AbortSignal.timeout(30000) })).json();
  if (!v.result?.id) throw new Error("jeton Cloudflare refusé");
  const secret = createHash("sha256").update(jeton).digest("hex"); if (process.env.GITHUB_ACTIONS) console.log(`::add-mask::${secret}`);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "r2-")), conf = path.join(tmp, "aws.conf"), lot = path.join(tmp, "lot"), mf = path.join(tmp, "manifeste.json");
  fs.writeFileSync(conf, "[default]\ns3 =\n  max_concurrent_requests = 32\n  max_queue_size = 10000\n");
  const env = { ...process.env, AWS_ACCESS_KEY_ID: v.result.id, AWS_SECRET_ACCESS_KEY: secret, AWS_DEFAULT_REGION: "auto", AWS_CONFIG_FILE: conf, AWS_REQUEST_CHECKSUM_CALCULATION: "when_required", AWS_RESPONSE_CHECKSUM_VALIDATION: "when_required" };
  const aws = (...a) => new Promise((ok) => { let err = ""; const p = spawn("aws", [...a, "--endpoint-url", `https://${compte}.r2.cloudflarestorage.com`], { env, stdio: ["ignore", "ignore", "pipe"] }); p.stderr.on("data", (d) => { err = (err + d).slice(-400); }); p.on("error", (e) => ok({ ok: false, err: String(e) })); p.on("close", (c) => ok({ ok: c === 0, err: err.trim() })); });
  const exiger = (quoi, r) => { if (!r.ok) throw new Error(`${quoi} : ${r.err}`); };
  try {
    // Premier passage : pas de manifeste (404), tout part. Toute autre erreur arrête ici.
    const m = await aws("s3", "cp", `s3://${BUCKET}/${site}/manifeste.json`, mf, "--only-show-errors"); if (!m.ok && !/404|NoSuchKey|Not Found/i.test(m.err)) exiger("lecture du manifeste", m);
    const sur = m.ok ? JSON.parse(fs.readFileSync(mf, "utf8")) : {}, { envoyer, effacer } = ecarts(sur, apres);
    const noterManifeste = async (o) => { fs.writeFileSync(mf, JSON.stringify(o)); exiger("écriture du manifeste", await aws("s3", "cp", mf, `s3://${BUCKET}/${site}/manifeste.json`, "--only-show-errors")); };
    for (let i = 0; i < envoyer.length; i += LOT) {
      const l = envoyer.slice(i, i + LOT), voies = Array.from({ length: Math.min(VOIES, l.length) }, (_, v) => path.join(lot, String(v))); for (const d of voies) fs.mkdirSync(d, { recursive: true });
      l.forEach((f, k) => fs.copyFileSync(path.join(dossier, f), path.join(voies[k % voies.length], f)));
      for (const r of await Promise.all(voies.map((d) => aws("s3", "cp", d, `s3://${BUCKET}/${site}/`, "--recursive", "--only-show-errors", "--content-type", "image/png")))) exiger("envoi des images", r);
      fs.rmSync(lot, { recursive: true }); for (const f of l) sur[f] = apres[f]; await noterManifeste(sur);
      if (envoyer.length > LOT) console.log(`[partage] ${site} : ${i + l.length} images envoyées sur ${envoyer.length}`);
    }
    if (effacer.length) await noterManifeste(apres);
    for (let i = 0; i < effacer.length; i += 1000) {
      const l = path.join(tmp, "effacer.json"); fs.writeFileSync(l, JSON.stringify({ Quiet: true, Objects: effacer.slice(i, i + 1000).map((f) => ({ Key: `${site}/${f}` })) }));
      const r = await aws("s3api", "delete-objects", "--bucket", BUCKET, "--delete", `file://${l}`); if (!r.ok) { console.log(`::warning title=Images de partage::images périmées non effacées de R2 : ${r.err}`); break; }
    }
    for (const f of images) fs.rmSync(path.join(dossier, f));
    console.log(`[partage] ${site} : ${images.length} images de fiches sur R2, ${envoyer.length} envoyées, ${effacer.length} effacées`);
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
}
if (process.argv[1] && path.resolve(process.argv[1]) === new URL(import.meta.url).pathname)
  await main(process.argv.slice(2)).catch((e) => console.log(`::warning title=Images de partage::R2 indisponible, images gardées dans le site : ${String(e.message).replace(/\s+/g, " ")}`));
