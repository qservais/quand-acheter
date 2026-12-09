// Envoie le reel du jour sur la chaîne YouTube QuandAcheter (Shorts) via l'API YouTube Data v3.
// Entrées : DOSSIER (défaut sortie-reels/) avec reel.mp4, titre.txt, legende.txt, choix.json ;
// secrets YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN (autorisation unique de la chaîne) ;
// VISIBILITE (public | unlisted | private, défaut public). Tant que le projet Google n'a pas passé l'audit
// YouTube, YouTube force les vidéos envoyées par l'API en « privé » : le script le signale sans échouer.
// Sortie : DOSSIER/youtube.json { id, url, visibilite } et la ligne « video=<id> » dans GITHUB_OUTPUT.
import { readFileSync, writeFileSync, statSync, appendFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const D = process.env.DOSSIER ?? "sortie-reels", VIS = process.env.VISIBILITE ?? "public";
for (const k of ["YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"]) if (!process.env[k]) { console.error(`[youtube] secret ${k} manquant`); process.exit(1); }
const mp4 = join(D, "reel.mp4");
if (!existsSync(mp4)) { console.log("[youtube] pas de reel.mp4 aujourd'hui, rien à envoyer"); process.exit(0); }

const tok = await (await fetch("https://oauth2.googleapis.com/token", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({ client_id: process.env.YT_CLIENT_ID, client_secret: process.env.YT_CLIENT_SECRET, refresh_token: process.env.YT_REFRESH_TOKEN, grant_type: "refresh_token" }) })).json();
if (!tok.access_token) { console.error("[youtube] jeton refusé :", tok.error, tok.error_description ?? ""); process.exit(1); }
const auth = { authorization: `Bearer ${tok.access_token}` };

// Titre ≤ 100 caractères avec #Shorts ; description = légende + lien ; balises sans « # ».
const titre = (readFileSync(join(D, "titre.txt"), "utf8").trim().slice(0, 90) + " #Shorts").replace(/[<>]/g, "");
const legende = readFileSync(join(D, "legende.txt"), "utf8").trim();
const description = `${legende}\n\nTous les prix, suivis chaque jour : https://quandacheter.com`.replace(/[<>]/g, "").slice(0, 4900);
const tags = ["bons plans", "promo", "belgique", "baisse de prix", "prix", "quandacheter"];
const meta = { snippet: { title: titre, description, tags, categoryId: "26", defaultLanguage: "fr", defaultAudioLanguage: "fr" },
  status: { privacyStatus: VIS, selfDeclaredMadeForKids: false, containsSyntheticMedia: false } };

// Envoi en deux temps (resumable) : on ouvre la session, puis on pousse le fichier en une fois.
const taille = statSync(mp4).size;
const init = await fetch("https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status", { method: "POST",
  headers: { ...auth, "content-type": "application/json; charset=UTF-8", "x-upload-content-type": "video/mp4", "x-upload-content-length": String(taille) }, body: JSON.stringify(meta) });
if (!init.ok) { console.error("[youtube] ouverture de l'envoi refusée :", init.status, (await init.text()).slice(0, 500)); process.exit(1); }
const put = await fetch(init.headers.get("location"), { method: "PUT", headers: { "content-type": "video/mp4", "content-length": String(taille) }, body: readFileSync(mp4) });
const v = await put.json().catch(() => ({}));
if (!put.ok || !v.id) { console.error("[youtube] envoi refusé :", put.status, JSON.stringify(v).slice(0, 500)); process.exit(1); }

const vis = v.status?.privacyStatus ?? "?";
const res = { id: v.id, url: `https://youtube.com/shorts/${v.id}`, visibilite: vis, demande: VIS, titre };
writeFileSync(join(D, "youtube.json"), JSON.stringify(res, null, 1));
if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `video=${v.id}\n`);
console.log(`[youtube] envoyé : ${res.url} (${vis})`);
if (vis !== VIS) console.log(`::warning::YouTube a mis la vidéo en « ${vis} » au lieu de « ${VIS} » : le projet Google n'a pas encore passé l'audit de l'API YouTube.`);
