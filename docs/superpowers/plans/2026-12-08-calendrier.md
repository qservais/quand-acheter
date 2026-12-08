# Calendrier des achats Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Remplacer la liste de /calendrier/ par une grille de 12 mois avec fiches au survol et trois vues (Année, Par rayon, Ce mois-ci).

**Architecture:** Un module de données serveur (`src/lib/calendrier.ts`) calcule mois, répartition par univers et rayons phares à partir de `navCategories`, `groupe()`, `byCategory()`, `withVerdict()`. Un composant serveur rend tout le HTML ; onglets en radios + CSS, fiches révélées par `:hover` / `:focus-within`, un petit script `public/calendrier.js` pour Échap. Styles dans `src/app/calendrier/calendrier.css`.

**Tech Stack:** Next.js (export statique), TypeScript, CSS, aucun paquet ajouté.

**Spec:** docs/superpowers/specs/2026-12-08-calendrier-design.md

## Global Constraints
- Titre, description, h1, URL de /calendrier/ inchangés ; tout le contenu dans le HTML servi.
- Aucun paquet npm ajouté ; JS client limité à Échap (le reste marche sans JS).
- `prefers-reduced-motion` respecté ; fiches atteignables au clavier ; mobile : appui = focus = fiche.
- Chaque nouveau texte français a sa traduction dans `nl/textes.json` (le build NL affiche « 0 manquants » pour ces textes).
- Libellés honnêtes : « rayons au bon moment », jamais de pourcentage de baisse mesuré.

## Review Focus
- Mois sans aucun rayon favorable (ex. février) : case calme, fiche « Pas de période favorable », pas de barre vide cassée.
- Rayon sans produit en stock ou sans image : phare ignoré, le rayon reste lié dans la liste.
- Fiche des mois du bord droit / de la dernière ligne : ne sort pas de l'écran (ancrage gauche/droite, ouverture vers le haut en bas).
- Écran étroit (375 px) : grille 2 colonnes, fiche en pleine largeur sous la case, tableau « Par rayon » défilable horizontalement avec 1re colonne figée.
- Décembre → mois courant marqué ; vue « Ce mois-ci » = mois courant au moment du build (page statique).

---

### Task 1: Données du calendrier
**Files:** Create `quand-acheter/src/lib/calendrier.ts`
**Interfaces — Produces:**
- `EVENEMENTS: Record<number, string[]>` (déplacé de page.tsx, mêmes textes).
- `type Phare = { slug: string; nom: string; image: string; prix: number }`
- `type Mois = { n: number; nom: string; evenements: string[]; rayons: { slug: string; name: string }[]; parUnivers: { nom: string; n: number }[]; phares: Phare[] }`
- `moisDuCalendrier(): Mois[]` — 12 entrées ; `rayons` = navCategories dont bestMonths contient n ; `parUnivers` = comptage par `groupe(slug)`, trié décroissant ; `phares` = jusqu'à 4 rayons du mois ayant le plus de produits en stock, chacun avec le produit en stock le moins cher qui a une image.
- `rayonsParUnivers(): { nom: string; rayons: { slug: string; name: string; mois: number[]; phare: Phare | null }[] }[]` — ordre des `groups` de data.ts.
- [ ] Écrire le module ; vérifier par le rendu (Task 2).

### Task 2: Page et composants
**Files:** Modify `quand-acheter/src/app/calendrier/page.tsx` ; Create `quand-acheter/src/app/calendrier/calendrier.css`, `quand-acheter/public/calendrier.js`
- [ ] Onglets : 3 `<input type="radio" name="vue">` + labels, sections `.cal-annee`, `.cal-rayons`, `.cal-mois` ; CSS `:has(#v-annee:checked)` affiche la bonne vue (sans JS, toutes les vues restent dans le HTML).
- [ ] Vue Année : `<ol class="cal-grille">` de 12 `<li tabIndex=0>` ; case = nom, événements, « N rayons au bon moment », barre empilée (`<span style="--n">` par univers, couleur par univers via classe `u-<index>`) ; fiche `.cal-fiche` (role="group", aria-label) avec événements, barres par univers + nombres, phares (vignette 56 px, nom du rayon, « dès <prix> »), lien « Les N rayons du mois » vers la vue Ce mois-ci / liste.
- [ ] Vue Par rayon : `<table>` groupée par univers (`<tbody>` avec en-tête d'univers), 1re colonne = lien rayon + fiche au survol (mois favorables, phare), 12 cellules pleines/vides, colonne du mois courant marquée.
- [ ] Vue Ce mois-ci : la fiche du mois courant dépliée + toutes ses puces de rayons (liens) comme aujourd'hui.
- [ ] `public/calendrier.js` : Échap → `document.activeElement.blur()` dans `.cal-grille`/table ; charger avec `<script src="/calendrier.js" defer>` dans la page.
- [ ] Vérification : `next dev` (preview), /calendrier/ : 12 cases, survol ouvre la fiche, Tab ouvre la fiche, Échap ferme, 3 vues basculent, aucun message d'erreur console ; tous les liens `/meilleur-moment-pour-acheter/<slug>/` présents dans le HTML (compter = nombre de navCategories ayant au moins un bon mois).

### Task 3: Finitions, traductions, publication
**Files:** Modify `quand-acheter/nl/textes.json`
- [ ] Captures 1440 px et 375 px ; corriger débordements (Review Focus).
- [ ] Ajouter les traductions NL des nouveaux textes ; `node scripts/nl.mjs` (ou le build NL) ne liste aucun de ces textes comme manquant.
- [ ] Commit, PR, fusion, attendre « publier », vérifier /calendrier/ en ligne (200, 12 cases, fiche visible au survol).
