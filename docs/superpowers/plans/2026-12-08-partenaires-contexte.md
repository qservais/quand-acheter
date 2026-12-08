# Carte « Bon à savoir » (partenaires en contexte) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Afficher au plus une carte partenaire contextuelle par page (guides, fiches, rayons, mazout), pilotée par un fichier de règles.

**Architecture:** Règles et choix d'offre en JavaScript pur (`config/partenaires.mjs`, `src/lib/partenaires.mjs`, testables avec `node`), un composant serveur `BonASavoir` qui remplit le texte (kWh, €, prix du mazout) et rend un `aside`, placé une fois par type de page. Site statique : le choix se fait au build (quotidien).

**Tech Stack:** Next.js (export statique), TypeScript, CSS simple, `node:assert` pour le test de la logique, build NL via `scripts/nl.mjs`.

**Spec:** `docs/superpowers/specs/2026-12-08-partenaires-contexte-design.md`

## Global Constraints

- Au plus une carte partenaire par page ; jamais au-dessus du prix ni du verdict.
- Lien : `rel="sponsored nofollow noopener"`, `target="_blank"`, `data-m={marchand}`, `data-z="partenaire-<page>"`.
- Étiquette visible commençant par « Partenaire ».
- Offre sans `lien` = inactive (rien en production). En `next dev` seulement, une offre inactive s'affiche en aperçu avec `href="#"` et la mention « Aperçu ».
- `type: "credit"` ou `"placement"` sans `mentions` non vides : jamais rendue, même en aperçu.
- Crédit : phrase exacte « Attention, emprunter de l'argent coûte aussi de l'argent. » (NL : « Let op, geld lenen kost ook geld. »).
- Énergie : chiffres libellés « en moyenne », source et date en commentaire dans `config/consommations.mjs`.
- Images éventuelles dans `public/bannieres/` uniquement.
- NL : `CLES=… node scripts/nl.mjs` doit afficher « 0 manquants ».
- Cible de clic ≥ 44 px, contraste AA.

## Review Focus

- Deux offres actives sur le même contexte → une seule carte (priorité, puis rotation par jour) — test dans Task 1.
- Offre hors dates (`du` futur ou `au` passé) → aucune carte — test dans Task 1.
- Rayon sans moyenne de consommation alors que le texte contient `{kwh}` → la carte n'est pas rendue (pas de « undefined kWh ») — test dans Task 1.
- Crédit sans mentions → jamais rendu, même en dev — test dans Task 1.
- Guide affiché entre 760 et 1340 px : la carte ne doit pas chevaucher le texte (inline, pas dans la marge) — vérification visuelle Task 3.

---

### Task 1: Règles, consommations et choix d'offre

**Files:**
- Create: `quand-acheter/config/partenaires.mjs` (export `OFFRES`)
- Create: `quand-acheter/config/consommations.mjs` (export `KWH` : `{ [slugRayon]: number }`, export `PRIX_KWH` : number €/kWh TTC)
- Create: `quand-acheter/src/lib/partenaires.mjs`
- Test: `quand-acheter/scripts/test-partenaires.mjs`

**Interfaces:**
- Produces: `choisir(ctx, offres, jour, apercu) -> Offre | null` où `ctx = { page: "guide"|"fiche"|"rayon"|"combustible", rayon?: string, guide?: string }`, `jour = "AAAA-MM-JJ"`, `apercu: boolean`.
- Produces: `remplir(texte, valeurs) -> string | null` — remplace `{kwh}`, `{euros}`, `{prix}` ; renvoie `null` si une valeur manque.
- Offre : `{ id, marchand, type: "energie"|"mazout"|"credit"|"placement", lien, du, au, priorite, contextes: { pages?: string[], rayons?: string[], guides?: string[] }, etiquette, titre, texte, bouton, mentions? }`.

- [ ] **Step 1: Test** `scripts/test-partenaires.mjs` with `node:assert/strict`:
  - offre active rayon `lave-linge` → `choisir({page:"fiche",rayon:"lave-linge"}, …, "2026-12-08", false).id === "mega"`;
  - même contexte, deux offres priorité 2 et 1 → la priorité 2 ;
  - deux offres de même priorité → résultat différent pour deux jours consécutifs, identique pour le même jour ;
  - `du: "2027-01-01"` au jour `2026-12-08` → `null` ;
  - offre sans `lien` : `null` si `apercu=false`, l'offre si `apercu=true` ;
  - `type:"credit"` sans `mentions` → `null` même avec `apercu=true` ;
  - `remplir("~{kwh} kWh", {})` → `null` ; `remplir("~{kwh} kWh ≈ {euros}", {kwh:"180", euros:"55 €"})` → `"~180 kWh ≈ 55 €"`.
- [ ] **Step 2:** `node scripts/test-partenaires.mjs` → fails (module missing).
- [ ] **Step 3:** Implement `src/lib/partenaires.mjs` (rotation : index = somme des codes du jour modulo nombre d'ex aequo). Fill `config/consommations.mjs` with sourced averages for `lave-linge`, `seche-linge`, `lave-linge-sechants`, `lave-vaisselle`, `refrigerateurs`, `congelateurs`, `chauffages` and a sourced Belgian kWh price. Fill `config/partenaires.mjs` with Mega, Frank Energie (énergie : rayons ci-dessus + guide `consommation-electromenager`), Octa+ (pages `mazout`, rayons `chauffages`, `poeles`), Mozzeno (`type:"credit"`, guide `payer-en-plusieurs-fois`, `mentions` vides tant que l'exemple représentatif officiel n'est pas repris) — all `lien: ""` until accepted.
- [ ] **Step 4:** `node scripts/test-partenaires.mjs` → prints `ok`.
- [ ] **Step 5:** Commit.

### Task 2: Composant `BonASavoir`

**Files:**
- Create: `quand-acheter/src/components/BonASavoir.tsx`, `quand-acheter/src/components/bon-a-savoir.css`

**Interfaces:**
- Consumes: `choisir`, `remplir`, `OFFRES`, `KWH`, `PRIX_KWH`, `mazout()` (`src/lib/mazout.ts`, champ `prix`), `litre()`.
- Produces: `<BonASavoir page="guide"|"fiche"|"rayon"|"mazout" rayon?={slug} guide?={slug} />` → `aside.bas` ou `null`.

- [ ] **Step 1:** Implement: `apercu = process.env.NODE_ENV === "development"`; valeurs `kwh` = `KWH[rayon]` arrondi, `euros` = `kwh × PRIX_KWH` en « 55 € », `prix` = `litre(mazout().prix)`; texte `null` → `null`. Markup : `aside.bas[aria-label="Partenaire"]` > étiquette `small`, `b` titre, `p` texte avec « en moyenne », lien bouton (min-height 44 px), `p.bas-m` mentions si présentes, « Aperçu » si lien vide.
- [ ] **Step 2:** Style in the site's vocabulary: fond `var(--sand)`, rayon 22 px, étiquette `var(--muted)` 13 px, bouton `var(--ink)` / `var(--paper)` pilule. `.guide` wide variant: `@media (min-width:1340px)` → `.guide{position:relative}` and `.bas-g` absolute in the right margin (`left:calc(100% + 40px); top:0; bottom:0; width:240px`) with the card `position:sticky; top:calc(var(--hh) + 24px)`.
- [ ] **Step 3:** `npx tsc --noEmit` → no output.
- [ ] **Step 4:** Commit.

### Task 3: Placements

**Files:**
- Modify: `quand-acheter/src/app/guides/[slug]/page.tsx` (after sections, before sources: `<div className="bas-g"><BonASavoir page="guide" guide={g.slug} rayon={g.cat ?? undefined} /></div>`)
- Modify: `quand-acheter/src/app/produit/[slug]/page.tsx` (in `.pp-info`, after the offers: `page="fiche" rayon={p.category}`)
- Modify: `quand-acheter/src/app/meilleur-moment-pour-acheter/[cat]/page.tsx` (before the FAQ: `page="rayon" rayon={c.slug}`)
- Modify: `quand-acheter/src/app/quand-acheter/mazout/page.tsx` (replace the `mz-part` block and its `PROMOS` lookup with `page="combustible"`); remove the commented « mazout » slot from `config/bannieres.mjs` (now in `config/partenaires.mjs`).

- [ ] **Step 1:** Place the four calls.
- [ ] **Step 2:** Dev server: `/produit/<un lave-linge>/`, `/meilleur-moment-pour-acheter/lave-linge/`, `/quand-acheter/mazout/`, a guide — one card each in preview at 375 px and 1440 px; guide at 1100 px inline; no horizontal overflow; product without context (Sonos) → no card.
- [ ] **Step 3:** Commit.

### Task 4: Deux guides

**Files:**
- Modify: `quand-acheter/src/lib/guides-data.ts` (append two `Guide` objects)
- Modify: `quand-acheter/nl/textes.json` (NL of every new string)

- [ ] **Step 1:** `consommation-electromenager` — « Combien consomme votre électroménager ? » (topic existing « Maison »-like, `cat: "lave-linge"`), sections : moyennes par appareil from `config/consommations.mjs` numbers, lire l'étiquette énergie, coût annuel au prix moyen du kWh ; sources cited.
- [ ] **Step 2:** `payer-en-plusieurs-fois` — « Payer en plusieurs fois ou attendre le bon mois ? » (`cat: null`), sections : ce que coûte un crédit (TAEG, exemple chiffré générique), ce que rapporte d'attendre le meilleur mois (lien calendrier), quand un crédit peut se justifier ; sources (SPF Économie crédit à la consommation).
- [ ] **Step 3:** `CLES=$S/cles.json node scripts/nl.mjs` → « 0 manquants » after adding NL strings; `npx tsc --noEmit` clean; `node scripts/test-partenaires.mjs` → ok.
- [ ] **Step 4:** Commit, push, PR, merge after both Cloudflare checks pass.
