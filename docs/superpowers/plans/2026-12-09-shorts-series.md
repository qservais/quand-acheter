# Séries de Shorts : plan d'implémentation

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal :** remplacer le reel « baisses du jour » par trois séries avec un hook : « N'achète pas maintenant », « Devine le prix » et « Le Black Friday t'a eu ». Elles sont générées chaque jour ouvrable et envoyées sur YouTube.

**Architecture :**
- Le site publie à chaque build un fichier `/api/shorts.json` avec tout ce dont les vidéos ont besoin.
- `scripts/reels.mjs` choisit la série du jour, puis le sujet.
- Chaque série a sa composition HyperFrames, dans un module à part.
- `youtube.yml` reste inchangé.

**Tech Stack :** Next.js (export statique), Node 22, HyperFrames 0.10.29 + GSAP, sharp, `node --test`.

**Spec :** `docs/superpowers/specs/2026-12-09-shorts-series-design.md`

## Global Constraints

- Aucun chiffre inventé. Le calendrier ne mesure rien par mois, donc pas de pourcentage par mois.
- Le verdict STOP ou GO vient uniquement de la règle de `src/lib/verdict-mois.ts` : le mois en cours est-il dans les meilleurs mois ?
- Aucun magasin nommé dans « Black Friday ». Chiffres agrégés uniquement.
- Pas de plan fixe de plus de 0,4 s. Couleurs : rouge `#e8190c`, encre `#0d0d0d`, blanc. Police : Hanken Grotesk. Grille de 120 à 124 BPM. Format 9:16 en 1080×1920, durée de 12 à 16 s.
- Zone sûre des Shorts : x de 120 à 888, y de 288 à 1248.
- Chaque vidéo finit sur une adresse courte `quandacheter.com/<slug>` (ou `/black-friday`).
- Le nom du workflow reste « Reels des baisses » et l'artefact reste `reel`.
- L'artefact contient à sa racine : `reel.mp4`, `titre.txt`, `legende.txt` et `choix.json` (liste `[{slug, url}]`). Le slug sert de clé de déjà-vu : `qa:<slug>`, `devine:<slug>`, `bf:<année>-<n>`.
- Ne rien fusionner sur `main` avant que l'utilisateur ait validé le rendu : `youtube.yml` publie dès qu'un run de `main` réussit.

## Review Focus

1. **Jour sans données utilisables** (aucun sujet hors déjà-vu, aucun produit avec un plus bas différent du prix du jour) : on passe à l'autre série quotidienne, sinon on sort avec le code 0 sans fichier `reel.mp4`. `youtube.yml` sait gérer ce cas.
2. **Nom de produit très long, ou prix à décimales** (`1 249,99 €`) : le texte reste dans la zone sûre. Le contrôle `check --json` ne signale aucun débordement.
3. **« Devine le prix »** : une fausse réponse égale au prix du jour ou à la bonne réponse serait un bug.
4. **Week-end, ou série forcée par `SERIE`** : un lancement manuel un samedi avec `SERIE=devine` fonctionne quand même.
5. **« Black Friday » lancé en janvier** : il utilise la dernière édition terminée, jamais une édition vide.

---

### Task 1 : adresses courtes (fait par la session principale)

**Fichiers :** modifier `quand-acheter/public/_redirects`.

- [ ] Ajouter une ligne `/<slug> /quand-acheter/<slug>/ 301` pour chacun des 42 sujets `/quand-acheter/` du sitemap.
- [ ] Ne rien ajouter si une page `/<slug>/` existe déjà.
- [ ] Vérifier après le déploiement : `curl -sI https://quandacheter.com/ps5` répond `301` avec `location: /quand-acheter/ps5/`.

### Task 2 : `/api/shorts.json`

**Fichiers :**
- créer `quand-acheter/src/app/api/shorts.json/route.ts`, sur le modèle de `src/app/api/lettre.json` ;
- créer `quand-acheter/src/lib/shorts.ts`.

**Produit :** `shorts(): Shorts`, avec

```ts
type Shorts = {
  sujets: { slug: string; nom: string; meilleurs: number[]; prixMin: number; plusBas: number | null; image: string; url: string }[];
  produits: { slug: string; nom: string; image: string; prix: number; chez: string; plusBas: number; plusBasLe: string; histo: [string, number][] }[];
  blackFriday: { an: number; n: number; moins: number; pareil: number; plus: number; apres: { n: number; plus: number; jusqua: string } | null } | null;
};
```

**Contenu :**
- `sujets` = les pages `/quand-acheter/`. `meilleurs` contient les mois de la page. `image` est le produit phare du sujet, comme dans `calendrier.ts`.
- `produits` = les produits en stock avec photo et `plusBas < prix`. `histo` garde au plus 60 points.
- `blackFriday` = la dernière entrée de `bilans()` avec `ok`.

- [ ] Après le build, `out/api/shorts.json` contient au moins 30 sujets, au moins 1 produit, et un `blackFriday.an` égal à 2026.
- [ ] Commit.

### Task 3 : choix de la série et du sujet

**Fichiers :**
- créer `quand-acheter/scripts/shorts/choix.mjs` ;
- tester dans `quand-acheter/scripts/shorts/choix.test.mjs`.

**Produit :**
- `serieDuJour(date: Date, forcee?: string): "nachete" | "devine" | "black-friday" | null`. Lundi, mercredi et vendredi renvoient `nachete`, mardi et jeudi `devine`, samedi et dimanche `null`. `forcee` l'emporte toujours.
- `verdict(meilleurs: number[], date: Date): { bon: boolean; prochain: number }`. C'est la même règle que `verdictMois`.
- `choisirSujet(sujets, deja: Record<string, string>, date: Date)`. Il écarte `qa:<slug>` vu depuis moins de 60 jours et renvoie le premier sujet restant dans un ordre stable, mélangé avec la date comme graine.
- `reponses(bonne: number, prixJour: number, graine: number): number[]`. Il renvoie 3 entiers distincts, mélangés, dont `bonne`. Les deux autres sont à 12 à 30 % de `bonne`, et aucun n'est égal à `prixJour`.

- [ ] Écrire les tests :
  - `serieDuJour(new Date("2026-12-14"))` vaut `"nachete"` ;
  - `serieDuJour(new Date("2026-12-15"))` vaut `"devine"` ;
  - `serieDuJour(new Date("2026-12-12"))` vaut `null` ;
  - `serieDuJour(new Date("2026-12-12"), "devine")` vaut `"devine"` ;
  - `verdict([1, 2], new Date("2026-12-09"))` vaut `{ bon: false, prochain: 1 }` ;
  - `verdict([11, 12], new Date("2026-12-09")).bon` vaut `true` ;
  - pour `reponses(444, 499, g)` avec g de 1 à 200 : la liste contient 444, compte 3 éléments distincts, ne contient pas 499, et chaque autre valeur v vérifie `0.12 ≤ |v − 444| / 444 ≤ 0.30`.
- [ ] `node --test scripts/shorts/` doit d'abord échouer, puis passer.
- [ ] Commit.

### Task 4 : les trois compositions

**Fichiers :**
- créer `quand-acheter/scripts/shorts/nachete.mjs`, `devine.mjs` et `black-friday.mjs`. Chacun exporte `composer(donnees, projet): { titre: string; legende: string; choix: {slug: string; url: string}[] }` et écrit `index.html` et `assets/` dans `projet` ;
- adapter `quand-acheter/scripts/reels.mjs` : il lit `/api/shorts.json`, appelle `serieDuJour`, essaie une autre série si les données manquent, puis effectue le rendu comme aujourd'hui.

**Déroulés et titres :** ceux de la spec, au mot près.
- Le hook de « N'achète pas maintenant » est « N'achète pas ta {nom} en {mois}. » ou « C'est maintenant qu'il faut acheter ta {nom}. ».
- Le commentaire épinglé de « Devine le prix », « Ta réponse : A, B ou C ? », est ajouté à la légende. Chaque légende contient l’adresse courte en texte.

- [ ] Pour chaque série, `npx hyperframes check --json` ne remonte aucune erreur.
- [ ] Une planche `snapshot` à 0,5 s, au milieu et à la fin est jointe à l'artefact.
- [ ] Commit.

### Task 5 : workflow

**Fichiers :** modifier `.github/workflows/reels.yml`.

- [ ] Déclencheurs :
  - `schedule: cron "30 6 * * 1-5"` ;
  - `workflow_dispatch` avec l'entrée `serie` (choix : vide, `nachete`, `devine` ou `black-friday`) ;
  - supprimer le déclencheur `push`.
- [ ] Récupérer `deja.json` depuis la branche `donnees-reels` (sans erreur si elle est absente), puis le passer via `DEJA`. La valeur de `serie` est passée via `SERIE`.
- [ ] Lancer la série `devine` à la main sur la branche `reels`. L'artefact `reel` doit contenir les 4 fichiers et la planche.
- [ ] Commit, puis remettre les 3 rendus à l'utilisateur pour validation avant de fusionner.
