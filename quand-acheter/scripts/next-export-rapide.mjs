// Accélère l'étape « Finalizing page optimization » de next build (export statique), lancé juste avant next build.
// Next y recopie chaque page de .next vers out/ : le .html, son index.txt (données RSC) et les fichiers de segments __next.*.txt,
// que scripts/slim.mjs efface ensuite (le site n'utilise que des liens classiques). Ce script modifie sur place
// node_modules/next/dist/export/index.js, par remplacements de texte exacts :
//  - pages de l'app : ni index.txt ni segments, et un lien dur pour le .html (copie si le lien échoue : EXDEV, EEXIST…) ;
//  - pages distribuées aux workers une par une, et non par blocs qui se suivent (le dernier bloc finissait seul).
// Rien d'autre ne change : la branche des routes (.body : robots.txt, llms.txt, sitemap.xml, api/*.json, partage/*.png…)
// et les deux copies de 404.html restent des copies. Une seule passe suffit pour les trois sites : .nl/ et .france/
// lisent le node_modules du dossier parent. Sans le texte attendu (autre version de Next), le fichier reste tel quel
// avec un avertissement, et la construction continue, seulement plus lente.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const VERSION = "16.4.6";
const MARQUE = "/* quand-acheter : next-export-rapide */";
const avertir = (m) => console.warn(`[next-export-rapide] ATTENTION : ${m} Export laissé tel quel (plus lent, même résultat).`);

const REMPLACEMENTS = [
  ["pages en blocs qui se suivent",
`        // Calculate the page count per batch based on the number of workers.
        const pageCountPerBatch = Math.ceil(exportPaths.length / numWorkers);
        const batches = Array.from({
            length: numWorkers
        }, (_, i)=>exportPaths.slice(i * pageCountPerBatch, (i + 1) * pageCountPerBatch));
        // Distribute remaining pages.
        const remainingPages = exportPaths.slice(numWorkers * pageCountPerBatch);
        remainingPages.forEach((page, index)=>{
            batches[index % batches.length].push(page);
        });
`,
`        ${MARQUE}
        // Pages distribuées une par une (round-robin) : chaque worker reçoit un peu de chaque route.
        const batches = Array.from({
            length: numWorkers
        }, ()=>[]);
        exportPaths.forEach((page, index)=>{
            batches[index % numWorkers].push(page);
        });
`],
  ["copie des pages vers out/",
`            await _fs.promises.copyFile(htmlSrc, htmlDest);
            await _fs.promises.copyFile(jsonSrc, jsonDest);
            const segmentsDir = \`\${orig}\${_constants.RSC_SEGMENTS_DIR_SUFFIX}\`;
            if (isAppPath && (0, _fs.existsSync)(segmentsDir)) {
`,
`            ${MARQUE}
            // Pages de l'app : lien dur vers le .html de .next (copie en repli), sans index.txt ni segments __next.*.txt.
            if (isAppPath) await _fs.promises.link(htmlSrc, htmlDest).catch(()=>_fs.promises.copyFile(htmlSrc, htmlDest));
            else await _fs.promises.copyFile(htmlSrc, htmlDest);
            if (!isAppPath) await _fs.promises.copyFile(jsonSrc, jsonDest);
            const segmentsDir = \`\${orig}\${_constants.RSC_SEGMENTS_DIR_SUFFIX}\`;
            if (false && isAppPath && (0, _fs.existsSync)(segmentsDir)) {
`],
];

try {
  const req = createRequire(path.join(process.cwd(), "package.json"));
  const pkg = req.resolve("next/package.json");
  const version = JSON.parse(fs.readFileSync(pkg, "utf8")).version;
  const fichier = path.join(path.dirname(pkg), "dist", "export", "index.js");
  if (version !== VERSION) avertir(`Next ${version} au lieu de ${VERSION} : correctif à revoir.`);
  else {
    let s = fs.readFileSync(fichier, "utf8");
    if (s.includes(MARQUE)) console.log(`[next-export-rapide] déjà appliqué (${fichier}).`);
    else {
      const manquants = REMPLACEMENTS.filter(([, ancre]) => s.split(ancre).length !== 2).map(([nom]) => nom);
      if (manquants.length) avertir(`texte introuvable ou en double dans ${fichier} : ${manquants.join(", ")}.`);
      else {
        for (const [, ancre, nouveau] of REMPLACEMENTS) s = s.replace(ancre, () => nouveau);
        // Nouveau fichier puis renommage : un fichier partagé par lien dur (autre copie de node_modules) n'est jamais modifié.
        fs.writeFileSync(`${fichier}.tmp`, s); fs.renameSync(`${fichier}.tmp`, fichier);
        console.log(`[next-export-rapide] appliqué à ${fichier}.`);
      }
    }
  }
} catch (e) { avertir(`erreur ${String(e)}.`); }
