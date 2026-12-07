# Journal du pilote

Une entrée par passage, la plus récente en haut. Le pilote relit les 14 dernières entrées à chaque passage.
Le même texte, raccourci, est posté dans le ticket « Journal du pilote ».
Tout ce que le pilote écrit sur GitHub commence par `🤖 Pilote` : un commentaire sans cette marque vient d'une personne.

## Format d'une entrée

```
## AAAA-MM-JJ — <phase : rodage | normal>

**État** : ✅ tout tourne | ⚠️ <ce qui cloche> | 🔴 <ce qui est cassé>
**Chiffres d'hier** : <n> visites BE · <n> clics · <x> % payés · relevé <ok/manqué> · publication <ok/échec>
**Contrôle des actions passées** :
- #<PR> <titre> — effet attendu : <…> — constaté : <…> (<tenu / pas encore / raté>)
**Fait aujourd'hui** :
- <PR ou ticket> — <ce que c'est> — pourquoi : <…> — effet attendu : <chiffre, date de contrôle>
**En attente du propriétaire** : <tickets à décider, PR proposition> ou « rien »
**Réponses au propriétaire** : <ce qu'il a écrit, ce que le pilote en fait> ou « rien »
**Prochaine idée** : <une ligne>
```

Le bilan du lundi ajoute : les 5 chiffres sur 7 jours comparés à la semaine d'avant et aux cibles de `OBJECTIFS.md`, ce qui a marché, ce qui n'a pas marché, et les priorités de la semaine.

---

## 2026-12-07 — rodage (chantier Vanden Borre, demandé par le propriétaire)

**État** : ✅ clés Cloudflare et Awin en place, métriques du 06/12 remplies (47 visites BE, 52 clics, 65 % payés).
**Constat** : Vanden Borre a refusé (pour l'instant). 5 831 fiches Vanden Borre à jour, seulement **202** avec un prix bol (3 %). Aucune fiche Coolblue n'est le même produit qu'une fiche Vanden Borre (les deux catalogues ne se recoupent presque pas) : pas de levier de ce côté. Les fiches Vanden Borre montrent déjà des liens de recherche bol et Amazon (affiliés). Hier, Vanden Borre n'a reçu que 3 clics sur 52 : les clics se font surtout sur Coolblue, bol et Amazon.
**Fait** : la couverture (fiches par marchand, et combien ont un prix chez un marchand qui paie) entre dans les métriques du matin, champ `couverture`.
**Effet attendu** : dès que le serveur OVH livre `bol-flux.json` dans `donnees-bol` (les 11 012 codes-barres, Vanden Borre compris, sont déjà dans `eans.txt`), `couverture.vandenborre.avecOffrePayante` doit passer de 202 à plusieurs milliers. Contrôle : 3 jours après le premier `bol-flux.json`.
**Si ça ne monte pas** : vérifier que `bol-flux-appliquer.mjs` rattache bien les prix (journal du relevé, ligne « [flux bol] »). Ne pas toucher au serveur.
**Prochaine idée** : quand Electro Dépôt BE est accepté chez Awin (en attente), brancher son lien : il a déjà des prix sur 34 fiches Vanden Borre.

## 2026-12-07 — rodage (passage à blanc)

**État** : ✅ tout tourne. Relevé réussi aujourd'hui (06:39, 12:40, 16:06 UTC), publication réussie après (17:30 UTC), `meta.json` du jour, flux bol du jour (14:48), les deux sites répondent 200.
**Chiffres d'hier** : métriques du 06/12 présentes mais vides : il manque `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID` et `AWIN_API_TOKEN`. `PILOTE_CLE` absente (revenus non lus).
**Accès testés** :
- `gh auth status` : ❌ « The token in GH_TOKEN is invalid. » (faux négatif connu : l'API REST marche avec ce jeton).
- `gh pr list -L 1` et `gh issue view 116` : ❌ « HTTP 403: GitHub GraphQL is not available from Claude Code sessions; use the REST API ». ✅ Les mêmes lectures par `gh api repos/qservais/quand-acheter/...` (PR, tickets, commentaires, Actions) marchent.
- `git push --dry-run origin HEAD:main` : ✅ « Everything up-to-date » (un premier essai a été refusé car `main` avait bougé pendant le passage ; après `git pull`, c'est bon).
- Conséquence : le pilote doit utiliser `gh api` (REST) au lieu de `gh pr …` / `gh issue …`. Fusion d'une PR : `gh api -X PUT repos/…/pulls/<n>/merge`, à vérifier au premier vrai passage.
**Contrôle des actions passées** : rien à contrôler.
**Fait aujourd'hui** : rien (passage à blanc). Tâches retenues pour demain : 1) préparer les pages « vraies remises » des soldes d'hiver (FR + NL, en ligne avant le 20/12, attendront un « ok ») ; 2) rien d'autre tant que les métriques sont vides.
**En attente du propriétaire** : créer les clés Cloudflare et Awin (voir `LISEZMOI.md`) ; mettre à jour `PROMPT.md` pour remplacer `gh pr` / `gh issue` / `gh run` par `gh api`.
**Réponses au propriétaire** : rien (aucun commentaire dans le ticket 116).
**Prochaine idée** : lancer l'exécutant des pages soldes d'hiver.

## 2026-12-07 — mise en place

**État** : pilote installé, premier passage à blanc.
**Fait** : objectifs, règles et journal écrits ; ticket « Journal du pilote » ouvert ; relevé des métriques ajouté (il attend la clé Cloudflare, voir `LISEZMOI.md`).
**En attente du propriétaire** : créer les clés listées dans `LISEZMOI.md`.
