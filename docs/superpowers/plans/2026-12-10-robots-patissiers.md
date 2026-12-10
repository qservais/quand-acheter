# Robots pâtissiers Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Un rayon « Robots pâtissiers » avec sept gammes, quatre duels entre gammes et un guide de choix, sur quandacheter.com et wanneerkopen.com.

**Architecture:** Nouveau rayon déclaré comme les autres (configs + listes Vanden Borre + catégorie bol). Fiches existantes déplacées une fois. Gammes dans `config/families.mjs`. Duels entre gammes : une gamme devient un `Model` (mêmes champs), si bien que `/comparer/[slug]` les affiche sans changement. Guide dans `guides-data` avec un tableau des gammes calculé.

**Tech Stack:** Next.js (export statique), modules `.mjs` de configuration, TypeScript, GitHub Actions.

**Spec:** `docs/superpowers/specs/2026-12-10-robots-patissiers-design.md`

## Global Constraints

- Adresse du rayon `robots-patissiers` (définitive). Adresse néerlandaise : `keukenmachines`.
- Meilleurs mois : novembre et décembre (`[11, 12]`).
- Pas d'ordre par commission. Pas de caractéristique sans source (page du fabricant, citée dans `sources`).
- Toute chaîne visible a sa traduction dans `nl/textes.json` (ajoutée en fin de fichier, sans reformater).
- Pas de construction complète sur le Mac : `npx tsc --noEmit` et des vérifications `node -e` seulement. Le rendu se vérifie en ligne.
- Les adresses produit (`/produit/<slug>/`) ne changent pas.

## Review Focus

1. Un Kenwood Cooking Chef ne doit jamais tomber dans la gamme « Kenwood Chef ». L'expression de Kenwood Chef exclut « cooking ».
2. Les accessoires (bol seul, kit pâtes, hachoir pour Artisan, fouet) ne doivent pas entrer dans le rayon. Les `exclut` bol et l'expression de déplacement sont vérifiés sur les noms réels.
3. Une gamme qui passe sous 3 produits disparaît (`families` filtre à 3). Un duel qui la cite doit être ignoré, pas planter la construction.
4. Le prochain passage bol de `robots-cuisine` ne doit pas ramener un robot pâtissier dans l'ancien rayon. Il faut un `exclut` en miroir.
5. Une chaîne non traduite sur wanneerkopen.com : vérifier avec `STRICT=1 node scripts/nl.mjs` en CI (étape existante) après publication.

---

### Task 1: Le rayon

**Files:**
- Modify: `quand-acheter/config/categories.mjs` (après `robots-cuisine`), `config/adresses-nl.mjs`, `config/icons.mjs`, `config/listes.mjs:15`, `config/bol-rayons/maison.mjs:16`, `src/lib/data.ts:63,77`, `src/lib/tranches.ts:14`, `src/lib/collections.ts:34`, `nl/textes.json`, `public/icones.svg` (régénéré)

**Interfaces:**
- Produces: la catégorie `robots-patissiers` (`one: "un robot pâtissier"`, `name: "Robots pâtissiers"`) et la constante exportée `PATISSIER: RegExp` dans `config/categories.mjs`, qui reconnaît un robot pâtissier à son nom.

- [ ] **Step 1:** Écrire l'entrée dans `categories.mjs`.
  - Champs : `slug: "robots-patissiers"`, `one: "un robot pâtissier"`, `name: "Robots pâtissiers"`, `match: /(?!)/`, `liste: true`, `minPrice: 100`, `bestMonths: [11, 12]`.
  - `why` : « Black Friday et fin d’année concentrent les remises sur les robots pâtissiers, souvent avec des accessoires offerts. »
  - Exporter `PATISSIER = /\b(kenwood (titanium )?chef|cooking chef|kmix|kitchenaid (artisan|classic|heavy|5ksm|5k45)|5ksm|bosch mum|\bmums?\d|smeg smf|moulinex (masterchef|wizzo|i-?companion touch xl)|robot pâtissier)\b/i`.
  - Ajuster cette expression sur les noms réels de `robots-cuisine` à l'étape 2.
- [ ] **Step 2:** Vérifier l'expression sur les données.
  - Commande : `node -e` qui lit `data/products/*.json` de `robots-cuisine` et imprime les noms reconnus et non reconnus.
  - Résultat attendu : aucun Thermomix, Monsieur Cuisine, multicuiseur ni hachoir parmi les reconnus, et aucun robot sur socle parmi les non reconnus.
- [ ] **Step 3:** Les sources.
  - Dans `listes.mjs`, sortir `"aide-culinaire-mixeur-robot/tous-les-robot-de-cuisine/robot-patissier"` vers `...S("robots-patissiers", …)`.
  - Dans `bol-rayons/maison.mjs`, ajouter `"robots-patissiers": { cats: ["<id bol Robots pâtissiers>"], max: 80, exclut: ex("\\bhachoir\\b|^(bol|fouet|crochet|batteur|housse|couvercle|lame|joint|kit|accessoire)\\b|pour (kitchenaid|kenwood|bosch)") }`. L'id se trouve sur bol.com/be/fr/l/robots-patissiers/…, ou par `/api/bol` une fois publié. S'il est introuvable, garder 10815, filtré par `PATISSIER`.
  - Ajouter à `robots-cuisine` un `exclut` qui écarte `PATISSIER`. C'est le miroir du point 4 de Review Focus.
- [ ] **Step 4:** Le rayon sur le site.
  - `adresses-nl` : `"robots-patissiers": "keukenmachines"`.
  - Une icône dans le style de `icons.mjs` : bol sur socle, tête inclinée.
  - Régénérer `public/icones.svg` avec `node scripts/icones.mjs`.
  - Ajouter le rayon à `MAISON` et au groupe « Préparation culinaire » de `data.ts`.
  - `tranches.ts` : `"robots-patissiers": [200, 400, 600, 900]`.
  - L'ajouter aux `cats` de `idees-cadeaux-maison`.
  - Traductions NL : « Robots pâtissiers », « un robot pâtissier » et le `why`.
- [ ] **Step 5:** Lancer `npx tsc --noEmit` et `node -e 'import("./config/bol.mjs")'`. Attendu : aucune erreur.
- [ ] **Step 6:** Commit « Rayon robots pâtissiers ».

### Task 2: Déplacer les fiches existantes

**Files:**
- Modify: `quand-acheter/data/products/*.json` (champ `category` uniquement)

**Interfaces:**
- Consumes: `PATISSIER` (Task 1).

- [ ] **Step 1:** Exécuter un `node -e` unique : pour chaque fiche `category === "robots-cuisine"` dont le nom passe `PATISSIER`, écrire `category = "robots-patissiers"` (même mise en forme JSON). Le script imprime le nombre de fiches déplacées. Attendu : environ 100, Kenwood et KitchenAid en tête.
- [ ] **Step 2:** Lancer `git diff --stat`. Attendu : seuls des fichiers de `data/products` changent, une ligne chacun.
- [ ] **Step 3:** Commit « Robots pâtissiers : fiches déplacées depuis Robots de cuisine ».

### Task 3: Les gammes

**Files:**
- Modify: `quand-acheter/config/families.mjs` (après `nintendo-switch` ou en fin de liste), `nl/textes.json`

**Interfaces:**
- Produces: les slugs `kenwood-chef`, `kenwood-cooking-chef`, `kitchenaid-artisan`, `kitchenaid-classic`, `bosch-mum`, `smeg-robot`, `moulinex-masterchef`, tous de `cat: "robots-patissiers"`, `months: [11, 12]`.

- [ ] **Step 1:** Écrire les sept `f(...)`.
  - L'expression de `kenwood-chef` exclut `cooking` : `/kenwood (titanium )?chef(?! ?cooking)|kenwood kvl|kenwood kvc/i`. À ajuster sur les noms réels.
  - `answer` : 1 à 2 phrases. Pour chaque gamme, deux `points` sur les variantes ; toute capacité ou puissance citée renvoie au guide.
- [ ] **Step 2:** Vérifier avec `node -e`, qui imprime pour chaque gamme le nombre de membres en `robots-patissiers` et les noms pris par deux gammes.
  - Attendu : au moins 3 membres pour chaque gamme gardée, et aucun nom en double.
  - Une gamme sous 3 est retirée de la liste, pas forcée.
- [ ] **Step 3:** Traductions NL de `name`, `one`, `answer` et `points`.
- [ ] **Step 4:** Commit « Robots pâtissiers : sept gammes ».

### Task 4: Duels entre gammes

**Files:**
- Modify: `quand-acheter/src/lib/models.ts`, `src/lib/versus.ts`

**Interfaces:**
- Consumes: `families`, `members` de `src/lib/families.ts`, et les slugs de Task 3.
- Produces:
  - `fromFamily(f: Family): Model | null` dans `models.ts` ;
  - le type `Duel["kind"]` élargi à `"generation" | "gamme" | "marques"` ;
  - la constante `ENTRE_GAMMES: [string, string][]` dans `versus.ts`, qui vaut `[["kenwood-chef","kitchenaid-artisan"],["kenwood-chef","bosch-mum"],["kitchenaid-artisan","smeg-robot"],["kenwood-cooking-chef","kitchenaid-artisan"]]`.

- [ ] **Step 1:** `fromFamily`.
  - Construire un `Model` : `cat = f.cat`, `brand` = premier mot de `f.name`, `base = full = f.name`.
  - `list` : les membres `withVerdict`, triés comme dans `all()`. `lead`, `on`, `min`, `low` et `lowDate` se calculent comme dans `all()`. `caps: []`.
  - Retourner `null` si la gamme n'est pas dans `families` (moins de 3 membres).
- [ ] **Step 2:** Dans `duels()`, ajouter les paires d'`ENTRE_GAMMES` par `add(a, b, "marques")`, en sautant celles dont un côté est `null`. Le slug sort de `add` : `kenwood-chef-ou-kitchenaid-artisan`.
- [ ] **Step 3:** Vérifier `verdict`, `advice` et `DuelCard` avec `caps` vide et des `full` sans référence. Lancer `npx tsc --noEmit`. Attendu : aucune erreur.
- [ ] **Step 4:** Commit « Duels entre gammes de robots pâtissiers ».

### Task 5: Le guide

**Files:**
- Modify: `quand-acheter/src/lib/guides-data.ts` (ou le fichier qui exporte `MORE`), `src/lib/guides.ts` (type), `src/app/guides/[slug]/page.tsx`, `nl/textes.json`

**Interfaces:**
- Consumes: `families`, `rows` (Task 3), `duels` (Task 4).
- Produces:
  - le champ optionnel `familles?: string[]` du type `Guide` ;
  - le guide `slug: "choisir-robot-patissier"`, `topic: "Maison et cuisine"`, `cat: "robots-patissiers"`.

- [ ] **Step 1:** Écrire le guide.
  - Titre : « Quel robot pâtissier choisir ? ».
  - Sections : taille du bol, puissance et mouvement planétaire, accessoires, bruit et encombrement, garantie, quand acheter.
  - Une ligne par gamme (bol, puissance), avec la page du fabricant dans `sources`.
  - `familles` : les sept slugs de Task 3.
- [ ] **Step 2:** Dans la page guide, si `g.familles` est défini, afficher le tableau `qa-table` des gammes présentes :
  - colonnes : nom, lien `/quand-acheter/<slug>/`, prix le plus bas du jour, marchand ;
  - puis les puces des duels dont les deux côtés sont dans `familles`.
- [ ] **Step 3:** Traductions NL de tout le guide. Puis `npx tsc --noEmit`.
- [ ] **Step 4:** Commit « Guide : quel robot pâtissier choisir ».

### Task 6: Publier, créer les fiches, vérifier

- [ ] **Step 1:** Ouvrir une PR avec Tasks 1 à 5, puis la fusionner. Attendre la fin de l'étape `fr` de `publier.yml`.
- [ ] **Step 2:** Lancer `gh workflow run bol-rayons.yml -f rayons=robots-patissiers,robots-cuisine -f pages=20`. Attendu dans le journal : `[bol] … nouveaux`.
- [ ] **Step 3:** Relancer `publier.yml` si aucune publication n'est prévue dans l'heure.
- [ ] **Step 4:** Vérifier en ligne que ces pages répondent en 200 avec du contenu :
  - `/meilleur-moment-pour-acheter/robots-patissiers/` ;
  - `/quand-acheter/kenwood-chef/` ;
  - `/comparer/kenwood-chef-ou-kitchenaid-artisan/` ;
  - `/guides/choisir-robot-patissier/` ;
  - `wanneerkopen.com/…/keukenmachines/`.

  Faire une capture du rayon dans le navigateur.
