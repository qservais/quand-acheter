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

## 2027-01-02 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 02/01 05:47 ; celui de 04:58 a échoué, ceux de 05:46 et 07:50 ont réussi), flux bol (06:48) et flux bol/Awin appliqués (04:53, 05:50, 06:50, 07:50), les deux sites en 200. Le propriétaire a fusionné huit PR depuis 06:56 (#533 à #542). La publication de 07:01 a réussi ; celle de 07:55 a échoué sur un toner Samsung sans numéro lisible (`TypeError … reading '1'`), corrigé par #542 à 08:14 ; la publication de 08:15 (#540) tourne. Les autres ont été annulées par les fusions suivantes, comme prévu. #488 reste ouvert pour le seul point côté serveur.
**Chiffres d'hier (01/01)** : 75 visites BE dans Web Analytics (299 la veille, gonflées par des robots) · **11 clics** (10 la veille) · 100 % payés (bol 6, Amazon.fr 2, DreamLand 2, Coolblue 1) · relevé ok · publication ok. 10 clics depuis quandacheter.com, 1 depuis wanneerkopen.com ; 3 sur la fiche du coffret Pokémon 30e anniversaire. Awin : 4 ventes en attente sur 7 jours (Coolblue 3, DreamLand 1), inchangé. bol : 4 ventes ouvertes sur 7 jours (26/12 au 01/01), rapport importé hier (21:55). Daisycon : 4 programmes acceptés, 0 vente. Aucun nouveau programme accepté ni refusé. Objectif ×3 : 11 clics payés (base 56 : ×0,2 ; cible 170) ; 8 ventes sur 7 jours (base 8 : ×1 ; cible 24).
**Contrôle des actions passées** : aucune date de contrôle aujourd'hui. Pages retouchées le 22/12 et zones `baisses`, `soldes`, `comparer`, `guide` — 5/01. #185 soldes — 8/01.
**Fait aujourd'hui** : rien. Premier jour des soldes, et le propriétaire fusionne ses propres passes ce matin (#538, #541 et #543 encore ouvertes) : on ne touche pas aux mêmes fichiers le même jour, et chaque fusion de plus annulerait la publication en cours.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : 14 entrées, dernière le 22/12).
**Usage** : fenêtre du 26/12 au 01/01 (598 vues, rebond 34,5 %, 1,14 clic par vue). Fiches sur téléphone : 49,3 % des clics au premier écran (48,4 % hier). Pages « Quand acheter » : 95 vues, rebond 25,6 %, 1,08 clic par vue (0,64 la semaine d'avant). Les clics morts sur `p.lead` restent ceux d'une seule journée (12 sur « Quand acheter », 14 sur « Meilleur moment » pour 17 vues) : rien à conclure.
**Recherche** : quandacheter.com 542 clics en 28 jours (547 hier), position 13 ; wanneerkopen.com 68. « solde janvier 2027 belgique » 379 affichages, position 8,9, 0 clic ; « soldes hiver belgique 2027 » 281, 0 clic (page `/soldes/`, en mesure jusqu'au 5/01). En tête : « quand acheter une ps5 » (5 clics, position 4,2).
**Prochaine idée** : le 3/01, vérifier que la publication de #540 et #542 a réussi, puis regarder les premiers clics des soldes (zones `soldes`, pages `/soldes/`).

## 2027-01-01 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 01/01 02:04, relevés de 05:50 et 07:50 réussis), flux bol (07:46) et flux bol/Awin appliqués (05:50, 06:50, 07:50), publications réussies (05:54, 06:50, 06:53, 07:53 ; celle de #521, fusionnée à 08:35 par le propriétaire, tourne), veille de Francky réussie (01:26), aucun échec d'Actions depuis hier 08:00, les deux sites en 200. Le ticket `alerte` #488 reste ouvert pour un seul point côté serveur (relevé de nuit raté pour animaux, refait par GitHub) : rien à faire de ce côté.
**Chiffres d'hier (31/12)** : 299 visites BE dans Web Analytics (84 la veille), mais 205 sur ordinateur et 298 « directes » : le compteur d'usage, lui, ne voit que 134 entrées sur ordinateur en 7 jours ; c'est sans doute une vague de robots, pas un vrai bond · **10 clics** (17 la veille) · 100 % payés (DreamLand 6, bol 2, Coolblue 1, Joybuy 1) · relevé ok · publication ok. Tous depuis quandacheter.com ; 4 sur la zone `quand` (page PS5 : 3). Awin : 4 ventes en attente sur 7 jours (Coolblue 3, DreamLand 1), inchangé. bol : 4 ventes ouvertes sur 7 jours (25 au 31/12), rapport importé cette nuit (00:58). Daisycon : 4 programmes acceptés, 0 vente. Objectif ×3 : 10 clics payés (base 56 : ×0,18 ; cible 170) ; 8 ventes sur 7 jours (base 8 : ×1 ; cible 24).
**Contrôle des actions passées** : aucune date de contrôle aujourd'hui. Pages retouchées le 22/12 et zones `baisses`, `soldes`, `comparer`, `guide` — 5/01. #185 soldes — 8/01.
**Fait aujourd'hui** : rien. Le propriétaire fusionne encore des passes de fond (#521 ce matin, #522 en brouillon) et les soldes ouvrent demain : on ne touche pas aux mêmes pages le même jour.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : 14 entrées, dernière le 22/12).
**Usage** : fenêtre du 25 au 31/12 (593 vues, rebond 31,1 %, 1,22 clic par vue). Fiches sur téléphone : 48,4 % des clics au premier écran (48,9 % hier, 35 % avant le 22/12), 38,2 % au deuxième. Pages « Quand acheter » : 101 vues, rebond 23,9 %, 1,1 clic par vue (0,52 la semaine d'avant) ; les 12 clics morts sur `p.lead` sont toujours ceux d'une seule journée.
**Recherche** : quandacheter.com 547 clics en 28 jours (552 hier), position 13 ; wanneerkopen.com 68 (67). « solde janvier 2027 belgique » 388 affichages, position 8,9, 0 clic ; « soldes hiver belgique 2027 » 291, position 9,1, 0 clic (page `/soldes/`, en mesure jusqu'au 5/01).
**Prochaine idée** : le 2/01, premier jour des soldes, regarder les clics des pages soldes et l'effet de #516 et #521 sur l'usage des fiches.

## 2026-12-31 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 31/12 01:17, relevés de 05:50 et 07:50 réussis), flux bol (06:45) et flux bol/Awin appliqués (05:50, 06:50, 07:50), « Alertes de baisse », « Liens directs Amazon.fr » et « Lettre du jeudi » réussis, les deux sites en 200. Deux publications ont échoué cette nuit après les fusions du propriétaire : 23:30 (refus passager de l'API Cloudflare pour wanneerkopen.com) et 02:19 (#513 : une fiche Acer de la variante France plantait, `stock` absent) ; les suivantes ont réussi (01:01, 03:20, 05:54, 06:53, 07:35), celle de #516 tourne. L'« Horloge de secours » a échoué à 06:50 parce qu'elle a dû lancer 5 tâches en retard, toutes parties ; les autres passages ont réussi. Le ticket `alerte` #488 a été mis à jour à 01:07 (relevé de nuit raté pour animaux, refait par GitHub ; publication de 23:30) : il doit se fermer seul.
**Chiffres d'hier (30/12)** : 84 visites BE dans Web Analytics (39 la veille ; 70 sur quandacheter.com, dont 13 sur l'accueil et 6 sur `/pilote/admin` : une partie vient sans doute du propriétaire qui teste ses changements) · **17 clics** (31 la veille) · 100 % payés (DreamLand 10, bol 3, Amazon.fr 2, Coolblue 2) · relevé ok · publication ok (après deux échecs de nuit). 9 clics depuis wanneerkopen.com, dont 6 sur `/wanneer-kopen/ps5/`. Awin : 4 ventes en attente sur 7 jours (Coolblue 3, DreamLand 1), sans changement. bol : 5 ventes ouvertes sur 7 jours (24 au 30/12), rapport importé hier (20:54). Daisycon : 4 programmes acceptés, 0 vente. Objectif ×3 : 17 clics payés (base 56 : ×0,3 ; cible 170) ; 9 ventes sur 7 jours (base 8 : ×1,1 ; cible 24).
**Contrôle des actions passées** :
- #489 compteur d'usage sans robots — attendu : une fenêtre de 7 jours lisible — constaté : première fenêtre entière après le filtre (24 au 30/12) : 740 vues (2 560 avant), rebond total 49,5 % (82,9 %), entrées des États-Unis 210 (763 hier, 1 915 le 26/12). Sur ordinateur, il reste des robots (355 vues, rebond 80 %, 9 s par vue) ; téléphone propre (375 vues, rebond 16,7 %). Tenu en partie : les chiffres de téléphone et des pages « Quand acheter » sont lisibles, ceux d'ordinateur pas encore.
- #437 Conrad BE — attendu : environ 3 clics par jour — constaté : 0 clic du 24 au 30/12, comme du 18 au 23/12 (raté, deuxième fois). Ne pas défaire : Conrad paie, n'a pas de fiches à lui (seulement des offres dans les listes, triées par prix) et ne coûte rien ; il est rarement le moins cher. Contrôle clos.
- #185 soldes — 8/01. Pages retouchées le 22/12 — 5/01.
**Fait aujourd'hui** : rien. Le propriétaire a fusionné trois passes d'interface depuis hier soir (#511, #513, #516, la dernière ce matin) : on laisse la publication finir et l'usage les mesurer avant de toucher aux mêmes pages. Les soldes commencent le 2/01.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : 14 entrées, dernière le 22/12).
**Usage** : pages « Quand acheter » (102 vues sur 7 jours) : rebond 20,7 % (25 %), 1,13 clic par vue (0,38), zone `quand` 49 clics ; 12 clics morts sur `p.lead`, dont 13 clics morts sur `/quand-acheter/ps5/` pour 14 vues (sans doute un ou deux visiteurs). Fiches sur téléphone : 48,9 % des clics au premier écran (47,2 % hier, 35 % avant le 22/12).
**Recherche** : quandacheter.com 552 clics en 28 jours, position 13 ; wanneerkopen.com 67. « solde janvier 2027 belgique » 394 affichages, position 8,9, 0 clic ; « soldes hiver belgique 2027 » 295, position 9,1, 0 clic (page `/soldes/`, en mesure jusqu'au 5/01).
**Prochaine idée** : le 2/01, regarder l'effet de #516 sur l'usage des fiches et, si les clics morts sur `p.lead` des pages « Quand acheter » tiennent avec plus de 30 vues, rendre ce paragraphe utile au toucher (une PR, une page type).

## 2026-12-30 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 30/12 02:07, relevés de 05:50 et 07:50 réussis), flux bol (07:46) et flux bol/Awin appliqués (05:50, 06:50, 07:50), publications réussies (05:54, 06:50, 06:53, 07:54), « Alertes de baisse » et « Liens directs Amazon.fr » réussis, veille de Francky réussie (01:22), aucun échec d'Actions depuis hier, les deux sites en 200. Le ticket `alerte` #488 (24/12) reste ouvert, sans nouveau commentaire.
**Chiffres d'hier (29/12)** : 39 visites BE dans Web Analytics (34 la veille ; 21 sur wanneerkopen.com, 18 sur quandacheter.com) · **31 clics** (44 la veille) · 100 % payés (DreamLand 19, bol 9, Amazon.fr 3) · relevé ok · publication ok. 22 clics depuis wanneerkopen.com, dont 9 sur `/wanneer-kopen/ps5/` et 7 sur la fiche PS5 Slim Digital ; 9 depuis quandacheter.com. **Awin : 4 ventes en attente sur 7 jours (Coolblue 3, DreamLand 1)**, contre 1 hier. bol : 2 ventes ouvertes sur 7 jours (23 au 29/12), rapport importé hier soir (23:36). Daisycon : 4 programmes acceptés, 0 vente. Objectif ×3 : 31 clics payés (base 56 : ×0,55 ; cible 170) ; 6 ventes sur 7 jours (base 8 : ×0,75 ; cible 24).
**Contrôle des actions passées** : aucune date de contrôle aujourd'hui. #489 usage sans robots et #437 Conrad — 31/12. #185 soldes — 8/01. Pages retouchées le 22/12 — 5/01.
**Fait aujourd'hui** :
- #505 (fusionnée ; la branche reste, sa suppression est refusée par le proxy) — `pilote/metriques.mjs` compte Brickworld, Acer et tink parmi les marchands payants. Pourquoi : défaut noté le 28/12 ; au premier clic vers l'un d'eux, la part payée aurait baissé à tort. Effet attendu : part payée toujours à 100 % quand ces clics arrivent. Contrôle : au premier clic Brickworld, Acer ou tink.
- Pas d'autre tâche : soldes le 2/01, pages en mesure jusqu'au 5/01, usage encore illisible jusqu'au 31/12.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : 14 entrées, dernière le 22/12).
**Usage** : ordinateur encore envahi de robots (907 vues, rebond 93,2 %, 763 entrées des États-Unis sur 7 jours, 1 758 il y a deux jours). Sur téléphone : 379 vues, rebond 14,6 %, 1,41 clic par vue ; 47,2 % des clics des fiches au premier écran (46,4 % hier). Pages « Quand acheter » : 95 vues, rebond 17,4 % (27,5 % la semaine d'avant), 1,19 clic par vue (0,55). Les clics morts sur `p.lead` apparaissent aussi sur « Meilleur moment » (14), mais ce modèle est surtout vu par des robots (rebond 87,8 %, 10 s par vue) : rien à conclure.
**Recherche** : 552 clics en 28 jours sur quandacheter.com (552), position 13 ; wanneerkopen.com 67 (64). « solde janvier 2027 belgique » 394 affichages, position 8,9, 0 clic ; « soldes hiver belgique 2027 » 296, position 9,1, 0 clic.
**Prochaine idée** : demain 31/12, contrôles #489 (usage propre ?) et #437 (Conrad) ; si l'usage est lisible, regarder les clics morts sur `p.lead` des pages « Quand acheter ».

## 2026-12-29 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 29/12 04:28, relevé de 07:50 réussi ; celui de 05:50 annulé, doublon), flux bol (07:46) et flux bol/Awin appliqués (05:50, 06:50, 07:50), publications réussies (06:50, 06:54, 07:54), « Alertes de baisse » et « Liens directs Amazon.fr » réussis, veille de Francky réussie (03:01), les deux sites en 200. Le ticket `alerte` #488 (24/12) est toujours ouvert, sans nouveau commentaire.
**Chiffres d'hier (28/12)** : 34 visites BE dans Web Analytics (31 la veille) · **44 clics** (28 la veille), nouveau plus haut depuis que les robots sont écartés · 100 % payés (DreamLand 15, Amazon.fr 12, bol 9, Coolblue 6, Joybuy 1, Vanden Borre 1) · relevé ok · publication ok. 35 clics depuis quandacheter.com, 9 depuis wanneerkopen.com. Awin : 1 vente en attente sur 7 jours (DreamLand). bol : 3 ventes ouvertes sur 7 jours (22 au 28/12), rapport importé hier (20:27). Daisycon : 4 programmes acceptés, 0 vente. Objectif ×3 : 44 clics payés (base 56 : ×0,79 ; cible 170) ; 4 ventes sur 7 jours (base 8 : ×0,5 ; cible 24).
**Contrôle des actions passées** :
- #466 liens Awin sur wanneerkopen.com — attendu : des clics Awin depuis wanneerkopen.com (0 avant le 22/12) — constaté : 66 clics depuis wanneerkopen.com du 22 au 28/12 (1, 2, 16, 14, 21, 3, 9), surtout DreamLand sur la PS5 Slim (tenu).
- Contrôle du 29/12 fixé dans `OBJECTIFS.md` (#466 à #473) : zones `baisses`, `soldes`, `comparer`, `guide` — 0 clic sur 7 jours, contre 34 pour `quand`. Les boutons sont bien en ligne (108 sur `/baisses/`, 12 sur `/soldes/`), mais ces pages ont eu 1 à 6 vues chacune sur 7 jours : rien à conclure (pas mesurable ; 2ᵉ contrôle le 5/01, soldes ouvertes). Zone `quand` : la page PS5 met bien DreamLand en tête (tenu).
- Brickworld (#492, #493) : 82 offres et 278 fiches en ligne, 0 clic depuis le 26/12 (pas encore ; peu de visites sur le rayon LEGO).
- #489 usage sans robots — 31/12. #437 Conrad — 31/12. #185 soldes — 8/01.
**Fait aujourd'hui** : rien. Pas de panne, pas de demande ; les soldes commencent le 2/01 et les pages retouchées le 22/12 sont en mesure jusqu'au 5/01.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : 14 entrées, dernière le 22/12).
**Usage** : ordinateur encore envahi de robots (1 616 vues, rebond 95,6 %). Sur téléphone : 357 vues, rebond 15,2 % (20 % hier), 1,43 clic par vue (1,35) ; 46,4 % des clics des fiches au premier écran (43,2 % hier, 35 % avant le 22/12). Pages « Quand acheter » : 71 vues, 1,17 clic par vue (0,69 la semaine d'avant). Les 12 clics morts sur `p.lead` restent dans la fenêtre (une seule journée).
**Recherche** : 552 clics en 28 jours sur quandacheter.com (552 hier), position 13 ; wanneerkopen.com 64 (63). « solde janvier 2027 belgique » 394 affichages, position 8,9, 0 clic ; « les soldes en belgique 2027 » 52 affichages, 1 clic.
**Prochaine idée** : le 31/12, contrôles #489 (usage propre ?) et #437 (Conrad) ; si l'usage est lisible, choisir la première retouche des fiches sur téléphone.

## 2026-12-28 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 28/12 01:36, relevés de 05:50 et 07:50 réussis), flux bol (07:48) et flux bol/Awin appliqués (05:50, 06:50, 07:50), publications réussies (05:53, 07:00, 07:53), « Alertes de baisse » réussie, les deux sites en 200. « Liens directs Amazon.fr » a échoué à 07:05 puis réussi à 07:07. Le ticket `alerte` #488 (veille de Francky, 24/12) est toujours ouvert, sans nouveau commentaire.
**Chiffres d'hier (27/12)** : 31 visites BE dans Web Analytics (28 la veille ; 29 sur téléphone) · **28 clics** (40 la veille) · 100 % payés (Amazon.fr 12, DreamLand 8, bol 6, Coolblue 2) · relevé ok · publication ok. 25 clics depuis quandacheter.com, 3 depuis wanneerkopen.com (21 la veille). **Awin : 1 vente en attente sur 7 jours (DreamLand)**, la première depuis le 17/12. bol : 3 ventes ouvertes sur 7 jours, rapport importé hier (22:14). Daisycon : 4 programmes acceptés, 6 en attente, 0 vente. Aucun clic Brickworld encore (branché le 26/12 au soir).
**Contrôle des actions passées** :
- `couverture.avecOffrePayante` à 0 pour tous les marchands (vu hier) — vérifié dans `metriques.mjs` : ce chiffre ne compte que les fiches d'un magasin qui ne paie pas ; depuis le retrait des magasins sans affiliation (#482, 23/12), il n'en reste plus, donc 0 est normal. Petit défaut : la liste des payants de ce script n'a pas Brickworld, Acer ni tink (sans effet aujourd'hui).
- #466 liens Awin sur wanneerkopen.com — contrôle demain 29/12. #489 usage sans robots — 31/12. #437 Conrad — 31/12. #185 soldes — 8/01.
**Fait aujourd'hui** : rien. Pas de panne, pas de demande, et les soldes commencent le 2/01 sur des pages fraîchement retouchées : on mesure.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : dernière entrée le 22/12).
**Usage** : la fenêtre du 21 au 27/12 reste envahie de robots (ordinateur : 1 894 vues, rebond 96,1 % ; 1 758 entrées des États-Unis, en baisse lente). Sur téléphone : 327 vues, rebond 20 %, 1,35 clic par vue ; 43,2 % des clics des fiches au premier écran (40,2 % hier, 35 % avant le 22/12). Nouveau : 12 clics morts sur le chapeau (`p.lead`) des pages « Quand acheter », tous sur une journée : probablement un seul visiteur, à revoir si ça dure.
**Recherche** : 552 clics en 28 jours sur quandacheter.com (550 hier), position 13 ; wanneerkopen.com 63 (63). « solde janvier 2027 belgique » 394 affichages, position 8,9, 0 clic.

### Bilan de la semaine (21 au 27/12, comparé au 14 au 20/12)

| # | Chiffre | Semaine | Semaine d'avant | Cible 4 janv. |
|---|---|---|---|---|
| 1 | Visites BE (moyenne par jour) | 50 (348) | 87 (608) | 450 |
| 2 | Clics marchands (par jour) | 24 (171) | 84 (588) | taux 7 % |
| 3 | Part payée | 100 % | 89 % | 60 % |
| 4 | Ventes sur 7 jours | Awin 1, bol 3 | Awin 0, bol 9 | — |
| 5 | Santé | 7 jours sur 7 | 7 jours sur 7 | 7 sur 7 |

Attention à la rupture : depuis le 22/12, les robots sont écartés du compteur de clics, et la semaine d'avant contenait aussi le pic d'avant Noël. Les deux semaines ne se comparent pas terme à terme.
Objectif ×3 (base du 10/12 : 56 clics payés par jour, 8 ventes par semaine) : 24 clics payés par jour (×0,43), 4 ventes (×0,5). Le terme le plus faible reste le nombre de visites.
Ce qui a marché : tous les clics vont vers un marchand qui paie (100 % depuis le 23/12, cible de mars dépassée) ; wanneerkopen.com envoie enfin des clics Awin (57 clics sur la semaine contre 0 à 2 par jour avant #466), surtout DreamLand sur la PS5 ; une vente Awin est revenue.
Ce qui n'a pas marché : Conrad (0 clic depuis le 17/12) ; aucun clic sur les recherches « soldes 2027 » malgré 394 affichages en position 9 ; l'usage reste illisible à cause des robots.
Pages à portée de la première page (relevé du 22/12 → aujourd'hui, 28 jours) : `/soldes/` 2 567 → 2 978 affichages, 8 → 9 clics, position 9,2 → 9,2 ; `/soldes/dates/` 1 263 → 1 937, 3 clics, 8,9 → 9,1 ; `/meilleur-moment-pour-acheter/televiseurs/` 760 → 769, 4 clics, 17,4 → 17,2 ; `/meilleur-moment-pour-acheter/ordinateurs-portables/` 373 → 387, 7 clics, 8,8 → 8,7 ; `/soldes/televiseurs/` 182 → 208, 6 clics, 16,3 → 16,9 ; `/quand-acheter/tv-samsung/` 103 → 105, 7 clics, 9,4. Rien ne bouge encore ; pas de retouche avant le 5/01.
Priorités de la semaine : 1) que rien ne casse pendant le lancement des soldes (2/01) ; 2) contrôles du 29/12 (#466) et du 31/12 (#489, #437 Conrad) ; 3) dès que l'usage est propre (31/12), choisir la première retouche d'interface sur les fiches téléphone.

**Prochaine idée** : demain 29/12, contrôle des clics Awin de wanneerkopen.com (#466) sur 7 jours, et des premiers clics Brickworld.

## 2026-12-27 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 27/12 01:00, relevés de 04:50 et 06:50 réussis), flux bol (07:47) et flux bol/Awin appliqués (05:50, 06:50, 07:50), publications réussies (05:53, 06:50, 06:53, 07:52), « Alertes de baisse » réussie, les deux sites en 200. Le ticket `alerte` #488 (veille de Francky, 24/12) est toujours ouvert, sans nouveau commentaire ; il se ferme seul.
**Chiffres d'hier (26/12)** : 28 visites BE dans Web Analytics (19 la veille ; 16 sur quandacheter.com, 12 sur wanneerkopen.com) · **40 clics** (35 la veille), nouveau plus haut depuis que les robots sont écartés · 100 % payés (DreamLand 21, bol 9, Amazon.fr 5, Coolblue 4, Vanden Borre 1) · relevé ok · publication ok. **21 clics depuis wanneerkopen.com**, 19 depuis quandacheter.com : première fois que le site néerlandais passe devant. La fiche PS5 Slim Digital de wanneerkopen.com en fait 11 à elle seule, `/wanneer-kopen/ps5/` 5. Awin : 0 vente sur 7 jours. bol : 3 ventes ouvertes sur 7 jours (20 au 26/12), rapport importé ce matin (05:38). Daisycon : 4 programmes acceptés, 6 en attente, 0 vente. Objectif ×3 : 40 clics payés (base 56 : ×0,71 ; cible 170) ; 3 ventes sur 7 jours (base 8 : ×0,38 ; cible 24).
**Le propriétaire a fusionné 2 PR hier soir** : #492 (Brickworld branché : prix LEGO par numéro de set) et #493 (Brickworld sur wanneerkopen.com). Awin 132015 apparaît dans `awin.rejoints`.
**Contrôle des actions passées** :
- #460 verdict cliquable — attendu : `div.pp-call` sort des clics morts — constaté : absent des frustrations du 20 au 26/12 (28 morts + 3 rageurs du 14 au 20/12) (tenu).
- #466 liens Awin sur wanneerkopen.com — 21 clics depuis wanneerkopen.com hier (14 la veille, 0 à 2 avant le 22/12), surtout DreamLand. Contrôle : 29/12.
- #489 usage sans robots — la fenêtre du 20 au 26/12 compte encore 1 915 entrées des États-Unis et un rebond ordinateur de 95,5 % ; elle contient 4 jours d'avant le filtre. Contrôle : 31/12.
- #437 Conrad — contrôle : 31/12. #185 soldes — 8/01.
**Fait aujourd'hui** : rien. Brickworld vient d'être branché par le propriétaire (#492, #493) : on mesure d'abord. L'usage reste illisible jusqu'au 31/12.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : dernière entrée le 22/12).
**Usage** : encore envahi de robots (ordinateur : 2 051 vues, rebond 95,5 %). Sur téléphone : 301 vues, rebond 19,6 %, 1,14 clic par vue ; 40,2 % des clics des fiches au premier écran (30,1 % le 24/12). La fiche PS5 Slim Digital de wanneerkopen.com : 35 vues, rebond 6,1 %, 1,91 clic par vue.
**Recherche** : 550 clics en 28 jours sur quandacheter.com (547 hier), position 13 ; wanneerkopen.com 63 (63). « solde janvier 2027 belgique » : 394 affichages, position 8,9, toujours 0 clic ; ça devrait bouger quand les soldes commencent.
**Prochaine idée** : le 29/12, contrôle des clics Awin de wanneerkopen.com (#466) sur 7 jours ; regarder si les clics Brickworld arrivent ; le champ `couverture.avecOffrePayante` des métriques vaut 0 pour tous les marchands depuis au moins le 22/12, à vérifier.

## 2026-12-26 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 26/12 04:20, relevés de 04:19 et 06:50 réussis), flux bol (07:46) et flux bol/Awin appliqués (05:50, 06:50, 07:50), publications réussies (06:50, 06:53), « Alertes de baisse » réussie, les deux sites en 200. Le ticket `alerte` #488 (veille de Francky, 24/12) est toujours ouvert, sans nouveau commentaire ; il se ferme seul.
**Chiffres d'hier (25/12)** : 19 visites BE dans Web Analytics (24 la veille ; 18 en « direct », 1 depuis Google) · **35 clics** (20 la veille), le plus haut depuis que les robots sont écartés (22/12) · 100 % payés (DreamLand 15, Coolblue 8, Amazon.fr 6, bol 4, Vanden Borre 2) · relevé ok · publication ok. 21 clics depuis quandacheter.com, 14 depuis wanneerkopen.com. Les deux fiches PS5 Slim font 15 clics à elles seules (8 sur wanneerkopen.com, 7 sur quandacheter.com). Awin : 0 vente sur 7 jours. bol : 2 ventes ouvertes sur 7 jours (19 au 25/12), rapport importé hier (14:10). Daisycon : 4 programmes acceptés, 6 en attente, 0 vente. Objectif ×3 : 35 clics payés (base 56 : ×0,63 ; cible 170) ; 2 ventes sur 7 jours (base 8 : ×0,25 ; cible 24).
**Contrôle des actions passées** :
- #469 Amazon.fr — attendu : les clics Amazon.fr reviennent (11 par jour avant le 21/12, robots compris) — constaté : 4, 6, 2 et 6 clics du 22 au 25/12, soit 4,5 par jour (tenu : ils sont revenus ; le niveau d'avant comptait des robots, écartés depuis le 22/12).
- #455 / #461 liens bol en néerlandais — attendu : des clics bol depuis wanneerkopen.com — constaté : les métriques donnent les clics par site et par marchand, pas les deux croisés ; wanneerkopen.com fait 14 clics hier, surtout DreamLand (pas mesurable ainsi ; les liens restent bons, vérifiés le 20 et le 21/12).
- #466 liens Awin sur wanneerkopen.com — 14 clics depuis wanneerkopen.com hier (16 la veille, 0 à 2 avant le 22/12). Contrôle : 29/12.
- #460 verdict cliquable — contrôle : 27/12. #489 usage sans robots — contrôle : 31/12. #437 Conrad — contrôle : 31/12. #185 soldes — 8/01.
**Fait aujourd'hui** : rien. Lendemain de Noël, aucune demande, et l'usage reste illisible jusqu'au 31/12 (fenêtre encore pleine de robots). On mesure.
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote (`decisions.json` : dernière entrée le 22/12).
**Usage** : toujours envahi de robots (ordinateur : 2 119 vues sur 7 jours, rebond 95 %). Sur téléphone : 311 vues, rebond 25,3 %, 1,03 clic par vue. Rien à conclure.
**Recherche** : 547 clics en 28 jours sur quandacheter.com (546 hier), position 13 ; wanneerkopen.com 63 (60). « solde janvier 2027 belgique » : 394 affichages, position 8,9, 0 clic. « ikea belgique » (288 affichages) arrive sur `/magasin/ikea/`, qui renvoie maintenant (301) vers le guide armoires et dressings : rien à faire.
**Prochaine idée** : demain 27/12, contrôle du verdict cliquable (#460) ; comparer les deux fiches PS5 Slim (15 clics hier) aux autres fiches consoles pour voir ce qui les rend si cliquées.

## 2026-12-25 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 25/12 05:48, relevés de 04:17, 04:50 et 06:50 réussis), flux bol (07:46) et flux bol/Awin appliqués, publications réussies (05:56, 06:50, 06:53), « Alertes de baisse » réussie ce matin, les deux sites en 200. Le ticket `alerte` #488 (veille de Francky : relevé de nuit « animaux » raté le 24/12, refait par GitHub) est ouvert depuis hier ; il se ferme seul, rien à faire côté pilote.
**Chiffres d'hier (24/12)** : 24 visites BE dans Web Analytics (55 la veille ; 19 en « direct », 3 depuis chatgpt.com, 2 depuis Google ; 4 sur `/pilote/admin`) · **20 clics** (22 la veille) · 100 % payés (DreamLand 10, bol 6, Amazon.fr 2, Coolblue 2) · relevé ok · publication ok. **16 clics depuis wanneerkopen.com** (2 la veille), dont 12 sur la fiche PS5 Slim Digital, contre 4 depuis quandacheter.com. Awin : 0 vente sur 7 jours. bol : 3 ventes ouvertes sur 7 jours, rapport importé hier (20:09). Daisycon : 4 programmes acceptés, 6 en attente, 0 vente. Objectif ×3 : 20 clics payés (base 56 : ×0,36 ; cible 170) ; 3 ventes sur 7 jours (base 8 : ×0,38 ; cible 24).
**Le propriétaire a fusionné 2 PR hier** : #490 (rayons : pluriels et dates des soldes France) et #491 (hub Apple : renvoi vers les guides de Hello Cupertino).
**Contrôle des actions passées** :
- #466 liens Awin sur wanneerkopen.com — attendu : des clics Awin depuis wanneerkopen.com (0 avant le 22/12) — constaté : 16 clics depuis wanneerkopen.com hier, surtout DreamLand sur la fiche PS5 (pas encore ; bon signe, contrôle le 29/12 sur 7 jours).
- #469 Amazon.fr — 2 clics hier (6 la veille). Contrôle : 26/12.
- #489 compteur d'usage sans robots — fusionnée hier ; la fenêtre de 7 jours contient encore surtout des robots (ordinateur : 2 170 vues, rebond 94,4 %). Contrôle : 31/12.
- #460, #461 / #455, #437, #185 : dates de contrôle pas encore arrivées (26/12 à 8/01).
**Fait aujourd'hui** : rien. Jour de Noël, le propriétaire a changé rayons et hub Apple hier, l'usage n'est pas encore lisible : on mesure. La branche `pilote/usage-robots` (#489, fusionnée) existe encore : sa suppression est toujours refusée par le proxy.
**En attente du propriétaire** : rien. La lettre du jeudi est bien partie : le passage programmé de 12:40 hier a vu la campagne fr « déjà partie » et n'a rien renvoyé (liste nl vide).
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote.
**Usage** : encore envahi de robots (2 373 entrées sur 7 jours, dont 1 613 « directes » sur wanneerkopen.com et seulement 66 engagées). Sur téléphone : 348 vues, rebond 25,1 %, 0,92 clic par vue. Rien à conclure avant que la fenêtre ne soit propre.
**Recherche** : 546 clics en 28 jours sur quandacheter.com (544 hier), position 13 ; wanneerkopen.com 60. « solde janvier 2027 belgique » 394 affichages, position 8,9, toujours 0 clic ; « ikea belgique » (288 affichages) mène à une page de magasin retiré.
**Prochaine idée** : demain 26/12, contrôles Amazon.fr (#469) et liens bol NL (#461) ; regarder pourquoi la fiche PS5 de wanneerkopen.com attire autant de clics, pour faire de même sur d'autres fiches très demandées.

## 2026-12-24 — normal

**État** : ⚠️ le site tourne, deux envois d'e-mails ont échoué ce matin. Relevé fait (`lastRun` 24/12 04:16, relevés de 05:50 et 07:50 réussis), flux bol (07:46) et flux bol/Awin appliqués, publications réussies (05:54, 06:50, 07:27 ; une en cours à 07:52), les deux sites en 200. Échecs : « Lettre du jeudi » (05:50, Brevo a répondu 503 à l'envoi de la campagne 11) et « Alertes de baisse » (07:50, délai de connexion dépassé vers Cloudflare). Deux pannes réseau passagères. Le pilote ne les relance pas : les deux envoient des e-mails, et une relance pourrait faire un double envoi si Brevo a quand même parti la lettre. À vérifier par le propriétaire dans Brevo (campagne 11 envoyée ou non).
**Chiffres d'hier (23/12)** : 55 visites BE dans Web Analytics (179 la veille, dont beaucoup de robots ; 52 en « direct ») · **22 clics** (18 la veille) · 100 % payés (bol 7, Amazon.fr 6, DreamLand 5, Coolblue 2, Vanden Borre 1, Joybuy 1) · relevé ok · publication ok. 20 clics depuis quandacheter.com, 2 depuis wanneerkopen.com. Awin : 0 vente sur 7 jours. bol : 4 ventes ouvertes sur 7 jours, rapport importé ce matin (05:46). Daisycon : 4 programmes acceptés (Prime Video et Valhalla en plus de LEGO et Lotana), 6 en attente, 0 vente. Objectif ×3 : 22 clics payés (base 56 : ×0,39 ; cible 170) ; 4 ventes sur 7 jours (base 8 : ×0,5 ; cible 24).
**Le propriétaire a fusionné 5 PR depuis hier** (#483 à #487) : Acer BE et tink BE branchés, Valhalla (prix), bannières Prime Video et Figo, nom de l'annonceur à la place de « Partenaire » sur les bannières et cases.
**Contrôle des actions passées** :
- #185 / #371 pages soldes — attendu : `/soldes/` monte en première page sur « soldes … 2027 belgique » — constaté : positions 8,0 à 9,6 (8,6 à 9,2 le 22/12), « solde janvier 2027 belgique » 394 affichages (328), 0 clic sur les 13 grandes requêtes ; 1 clic sur « soldes d'hiver 2027 belgique » et 1 sur `/soldes/dates/` (pas encore ; 2ᵉ contrôle le 8/01, quand les soldes auront commencé).
- #437 Conrad BE — attendu : environ 3 clics par jour — constaté : 0 clic du 18 au 23/12, 1 le 17/12 (raté, une première fois). Conrad n'avait aucun lien sur wanneerkopen.com avant #466 (22/12) ; nouveau contrôle le 31/12 avant de proposer quoi que ce soit.
- #469 Amazon.fr — 6 clics hier (4 la veille ; 11 par jour avant le 21/12). Contrôle : 26/12.
- #466 liens Awin sur wanneerkopen.com — 2 clics depuis wanneerkopen.com hier (1 la veille). Contrôle : 29/12.
- #460 verdict cliquable — `div.pp-call` : 3 clics morts sur 7 jours (12 + 2 rageurs le 22/12) (tenu, à confirmer le 27/12).
- #461 / #455 liens bol NL — contrôle : 26/12 et 27/12.
**Fait aujourd'hui** :
- #489 (fusionnée ; la branche `pilote/usage-robots` reste, sa suppression est refusée par le proxy) — compteur d'usage : ne plus compter les robots (même filtre que #456 pour les clics, plus les grands hébergeurs). Pourquoi : sur ordinateur, 2 077 vues sur 7 jours, rebond 93,1 %, 88 % des vues « lues jusqu'en bas » en 6 secondes ; 1 857 entrées des États-Unis contre 138 de Belgique. Effet attendu : au relevé du 31/12, rebond ordinateur sous 50 % et entrées des États-Unis divisées par 5 au moins. Contrôle : 31/12.
- Pas d'autre tâche : le propriétaire a changé bannières, partenaires et marchands ce matin ; on mesure d'abord.
**En attente du propriétaire** : vérifier dans Brevo si la lettre du jeudi (campagne 11) est partie, et relancer le workflow « Lettre du jeudi » seulement si elle n'est pas partie.
**Réponses au propriétaire** : aucun commentaire, aucune demande sur la page pilote.
**Usage** : toujours envahi de robots (voir ci-dessus). Sur téléphone : 464 vues, rebond 26,4 % ; 30,1 % des clics des fiches au premier écran (36,7 % la veille). 6 clics rageurs sur `.po a` des fiches (liens des offres) : à surveiller une fois les robots écartés.
**Recherche** : 544 clics en 28 jours sur quandacheter.com (508 hier), position 13 ; wanneerkopen.com 60. « ikea belgique » (288 affichages) ne sert plus depuis le retrait d'IKEA.
**Prochaine idée** : après la fusion du filtre, relire l'usage des fiches sur ordinateur ; le 26/12, contrôle Amazon.fr et liens bol NL.

## 2026-12-23 — normal

**État** : ✅ tout tourne. Relevé fait (`lastRun` 23/12 04:13, 4 relevés réussis depuis hier), flux bol (07:45) et flux bol/Awin appliqués, publications réussies (4, plus 4 annulées par la suivante, normal), les deux sites en 200. Aucun ticket `alerte`.
**Chiffres d'hier (22/12)** : 179 visites BE dans Web Analytics (12 la veille ; 173 en « direct », et 317 visites d'Allemagne : surtout des robots) · **18 clics** (8 la veille) · 100 % payés (bol 9, Amazon.fr 4, DreamLand 3, Coolblue 1, Vanden Borre 1) · relevé ok · publication ok. 17 clics viennent de quandacheter.com, 1 de wanneerkopen.com. Awin : 0 vente sur 7 jours. bol : 7 ventes ouvertes sur 7 jours, rapport importé hier (22:46). Daisycon : LEGO et Lotana acceptés, 8 en attente, 0 vente. Objectif ×3 : 18 clics payés (base 56 : ×0,32 ; cible 170) ; 7 ventes sur 7 jours (base 8 : ×0,9 ; cible 24). Premier jour complet avec le compteur sans robots (#456).
**Le propriétaire a fusionné 9 PR depuis hier matin** (#456, #471 à #482) : compteur sans robots, guides étoffés, Vanden Borre une fiche par produit, audit SEO-GEO, pages d'entrée (bouton marchand sur `/baisses/`, `/soldes/dates/` devient le calendrier des périodes suivantes), images de partage sur R2, lettre du jeudi, et retrait des magasins sans affiliation (IKEA, Zooplus, Maxi Zoo, Mr Bricolage, #482).
**Contrôle des actions passées** :
- #408 titre « Décrivez votre besoin » — attendu : `#bs-t` sort des clics morts — constaté : absent des frustrations du 16 au 22/12 (tenu).
- #469 Amazon.fr — 4 clics hier (11 par jour avant le 21/12). Contrôle : 26/12 (pas encore).
- #466 liens Awin sur wanneerkopen.com — 1 clic depuis wanneerkopen.com hier. Contrôle : 29/12 (pas encore).
- #460 verdict cliquable — `div.pp-call` : 12 morts + 2 rageurs sur 7 jours (18 + 2 hier), en baisse. Contrôle : 27/12.
- #461 / #455 liens bol NL — contrôle : 26/12 et 27/12. #437 Conrad BE — contrôle : 24/12. #185 pages soldes — positions le 24/12.
**Fait aujourd'hui** : pas de PR. Le premier candidat de `OBJECTIFS.md` (`/soldes/dates/`) a été retravaillé par le propriétaire cette nuit (d6911b27c), et fiches, soldes, guides et pages d'entrée ont tous changé en 48 h : on mesure d'abord. #463 fermé (réponse du propriétaire : il reste affilié en France, Amazon.fr est revenu par #469).
**En attente du propriétaire** : rien.
**Réponses au propriétaire** : #463 — « France je suis tjrs affilié » : lu, rien à changer, ticket fermé. Aucune demande sur la page pilote.
**À noter** : la liste Awin du relevé met La Redoute, Fnac, AEG BE et Maxi Zoo en « refusés » (déjà le 21/12), alors que `OBJECTIFS.md` (section 2) les dit encore en attente. Le pilote ne modifie pas cette section ; à corriger par le propriétaire s'il le souhaite.
**Usage** : inutilisable cette semaine. 1 018 entrées « directes » sur wanneerkopen.com, et sur ordinateur 87,5 % de rebond avec 79,8 % des vues « lues jusqu'en bas » en 8 secondes : ce sont des robots, que le compteur d'usage ne filtre pas encore (#456 ne filtre que les clics). Sur téléphone, plus fiable : 669 vues, rebond 28,7 %, 36,7 % des clics des fiches au premier écran (32,6 % le 19/12). 3 clics morts sur `#__next_error__` de `/produits/` : non reproduit (3 adresses testées sans erreur).
**Recherche** : 508 clics en 28 jours sur quandacheter.com (468 hier), position 13,3 ; wanneerkopen.com 59. « solde janvier 2027 belgique » : 328 affichages, position 8,8, et 4 autres recherches « soldes … 2027 » entre 8,7 et 9,2. « ikea belgique » (288 affichages) ne sert plus : IKEA est retiré.
**Prochaine idée** : demain 24/12, contrôle des positions des recherches « soldes » (#185, #371) et de Conrad (#437) ; si le compteur d'usage reste envahi de robots, proposer d'y appliquer le même filtre que #456.

## 2026-12-22 — normal (premier jour)

**État** : ✅ tout tourne. Relevé fait (`lastRun` 22/12 02:51, relevé de 07:50 réussi), flux bol (07:45) et flux bol/Awin appliqués (06:45), publications réussies (05:53, 06:50, 06:54 ; plusieurs annulées par la suivante, normal), les deux sites en 200.
**Chiffres d'hier (21/12)** : 12 visites BE dans Web Analytics (24 la veille) · **8 clics** (26 la veille) · 100 % payés (bol 3, Amazon BE 1, Amazon.fr 1, Coolblue 1, DreamLand 1, Vanden Borre 1) · relevé ok · publication ok. Tous les clics viennent de quandacheter.com. Awin : 0 vente sur 7 jours. bol : 6 ventes ouvertes sur 7 jours, rapport importé hier (18:25). Daisycon : LEGO et Lotana acceptés, 8 en attente, 0 vente. Objectif ×3 : 8 clics payés (base 56 : ×0,14 ; cible 170) ; 6 ventes sur 7 jours (base 8 : ×0,75 ; cible 24). Premier jour complet sans Amazon : la chute des clics était attendue (12 Amazon sur 26 la veille), le reste baisse aussi avec les visites.
**Le propriétaire a fusionné 5 PR ce matin** :
- #469 Amazon.fr de retour (sa réponse sur #463 : « France c'est toujours ok, c'était que Belgique »). Amazon.com.be, .nl et .de restent masqués.
- #466 wanneerkopen.com : la traduction cassait la règle des liens payés (`awinmid=\d` devenu `awinmid=d`), si bien qu'aucun lien Coolblue, Vanden Borre, DreamLand, Conrad ou LG ne sortait sur le site néerlandais, seulement bol. C'est sans doute une cause des 0 vente Awin sur 7 jours (toutes les ventes Awin venaient de wanneerkopen.com). Un garde-fou arrête maintenant la construction si ça recommence.
- #467 soldes, « Quand acheter », listes et fiche (boutons et magasins plus haut) ; #468 et #470 guides.
**Contrôle des actions passées** :
- #469 Amazon.fr — attendu : des clics Amazon.fr reviennent (11 par jour avant le 21/12). Contrôle : 26/12.
- #466 liens Awin sur wanneerkopen.com — attendu : des clics Coolblue/Vanden Borre/DreamLand depuis wanneerkopen.com (0 hier), et une vente Awin avant le 5/01. Contrôle : 29/12.
- #460 verdict cliquable — `div.pp-call` : 18 morts + 2 rageurs sur 7 jours (28 + 3 la semaine d'avant), en baisse ; la fiche a encore changé ce matin (#467). Contrôle : 27/12.
- #461 / #455 liens bol NL — contrôle : 26/12 et 27/12.
- #408 titre « Décrivez votre besoin » — contrôle : 23/12.
- #437 Conrad BE — 0 clic hier. Contrôle : 24/12 ; sans doute faussé, Conrad n'avait aucun lien sur wanneerkopen.com avant #466.
- #185 pages soldes — positions le 24/12, visites le 5/01.
**Fait aujourd'hui** : rien. Le propriétaire vient de changer fiches, listes, soldes, guides et liens payés : une PR du pilote sur ces fichiers croiserait les siennes, et on ne pourrait plus mesurer l'effet de chacune. On mesure d'abord. Fin du rodage : le pilote peut désormais fusionner seul les PR qui respectent la section 4.
**En attente du propriétaire** : #463 (à décider) a sa réponse pour la France ; reste à savoir s'il veut postuler à d'autres magasins français (Cdiscount, Boulanger, Fnac, LDLC). #456 (clics des robots) reste son brouillon.
**Réponses au propriétaire** : #463 — réponse lue, déjà appliquée par #469. Aucune demande sur la page pilote.
**Usage** : fiches produit sur 7 jours : 1 278 vues (1 445 avant), rebond 57 % (27,8 %), `d75` 39 % (4,3 %). Des écarts aussi forts viennent surtout du changement de public (robots, toutes les entrées « directes ») : on ne conclut rien avant #456.
**Recherche** : 468 clics en 28 jours sur quandacheter.com (position 13,5), 59 sur wanneerkopen.com. `/soldes/` en position 8,6 à 9,2 sur 3 recherches « soldes … 2027 belgique » (722 affichages, 0 clic) : ça devrait bouger quand les soldes approchent.
**Prochaine idée** : demain, vérifier sur une fiche belge vue depuis la France que le lien Amazon.fr réapparaît, et compter les clics Awin de wanneerkopen.com ; puis, si les fiches se stabilisent, un lien bol ou Coolblue en repli là où Amazon BE était le seul lien.

## 2026-12-21 — rodage (dernier jour) · bilan de la semaine

**État** : ⚠️ tout tourne, mais Amazon est masqué depuis ce matin. Relevé fait (`lastRun` 21/12 04:08, relevé de 07:50 réussi), flux bol de 07:47 et flux bol/Awin appliqués (07:51), publications réussies (06:14, 06:50, 07:52), les deux sites en 200.
**Chiffres d'hier (20/12)** : 24 visites BE dans Web Analytics (dont 8 sur `/pilote/admin`) · **26 clics** · 100 % payés (Amazon.fr 11, bol 9, Coolblue 3, DreamLand 2, Amazon BE 1) · relevé ok · publication ok. Awin : 0 vente sur 7 jours. bol : 9 ventes ouvertes sur 7 jours, rapport importé hier soir (22:11). Daisycon : LEGO et Lotana acceptés, 9 en attente, 0 vente. Objectif ×3 : 26 clics payés hier (base 56 : ×0,46 ; cible 170) ; 9 ventes sur 7 jours (base 8 : ×1,1 ; cible 24).
**Amazon refusé** : le propriétaire a fusionné #462 ce matin (06:14) : plus aucun lien Amazon sur les trois sites. Amazon pesait 158 clics sur 588 du 14 au 20/12 (27 %) et 12 sur 26 hier. Pour les visiteurs de France, seul Lotana reste payant. Sans remplaçant, on attend environ 14 clics payés par jour. Ticket #463 (`à décider`) ouvert.
**Contrôle des actions passées** :
- #461 liens bol en néerlandais (repli) — attendu : 0 lien `bol.com%2Fbe%2Ffr` sur `/product/krups-f4720057-2117674/` — constaté : 5 liens `be%2Fnl`, 0 en français (tenu).
- #460 verdict cliquable — en ligne (« Voir l'évolution du prix ↓ » sur la fiche PS5). `div.pp-call` : 28 morts + 3 rageurs sur 7 jours, encore d'avant la fusion. Contrôle : 27/12.
- #455 liens bol NL — clics bol depuis wanneerkopen.com : contrôle le 26/12.
- #408 titre « Décrivez votre besoin » — contrôle : 23/12.
- #437 Conrad BE — 1 clic en 7 jours (attendu : 3 par jour). Contrôle : 24/12 ; « raté » si rien ne bouge.
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** :
- #463 (ticket `à décider`) — quels marchands payants après Amazon. Recommandation : postuler à 2 ou 3 magasins français déjà cliqués sans être payés (Cdiscount 7, Boulanger 4, Fnac 3, LDLC 3 clics cette semaine), et demander à Amazon s'il est possible de postuler à nouveau. Le pilote branche le jour même tout programme accepté.
- Pas de PR : 4 changements du propriétaire sont arrivés en 24 h (#459 audit visuel, #460, #461, #462). On mesure d'abord.
- `OBJECTIFS.md`, priorités : ajout d'une ligne sur le refus d'Amazon.
**En attente du propriétaire** : #463. #456 (clics des robots) reste son brouillon.
**Réponses au propriétaire** : #460 et #461 acceptées hier sur la page pilote, fusionnées par le relais. Aucun commentaire, aucune demande.
**Usage** : fiches produit sur 7 jours : 1 261 vues (1 183 avant), rebond 42,2 % (27,3 %), `d75` 21,6 % (3,9 %). Ces changements nets arrivent en même temps que les robots et que #459 : on ne conclut pas avant #456. Toutes les entrées sont comptées « directes » cette semaine.
**Recherche** : Search Console jusqu'au 17/12 : 424 clics en 28 jours sur quandacheter.com (42 à 54 par jour du 13 au 16/12, 30 le 17/12) ; wanneerkopen.com 57. `/soldes/` en position 8,6 à 9,2 sur 4 recherches « soldes … 2027 belgique » (plus de 640 affichages, 0 clic) : titre et description donnent déjà les dates, on attend le début des soldes.
**Bilan de la semaine (14 au 20/12, comparé au 7 au 13/12)** :
1. Visites BE : 87 par jour en moyenne (cible 450) ; semaine d'avant non comparable (3 jours sans donnée). La courbe descend de 140 (14/12) à 24 (20/12) : le haut venait en partie de robots (#456).
2. Clics : 588 (600 avant). Le taux de clic ne se lit pas : la moitié des clics venaient de France.
3. Part payée : 89 % (67,5 % avant ; cible 60 % au 4/01). Sans Amazon, elle serait tombée à 62 %.
4. Ventes : 9 sur 7 jours (bol 9, Awin 0), contre 15 au 13/12 (bol 10, Awin 5). ×1,1 par rapport à la base.
5. Santé : relevé 7 jours sur 7 ; publication 6 sur 7 (panne de 10 h les 16-17/12, réparée par #450).
Ce qui a marché : liens bol en néerlandais (#455, #461), premier écran « Quand acheter » (#375, #378 : 32 clics `quand` en une semaine), mois favorables cliquables (#395). Ce qui n'a pas marché : Conrad (#437, 1 clic), 3 pannes de publication en 3 jours (textes renommés sans `france/patchs.mjs` ni `nl/patchs.mjs`), et le refus d'Amazon. Le terme qui a le plus bougé : la part payée, qui monte puis retombe avec Amazon.
Priorités de la semaine : (1) remplacer Amazon (#463) et brancher le jour même tout programme accepté ; (2) avant le 2/01, soigner les pages soldes ; (3) relire les chiffres sans robots dès que #456 est fusionnée.
**Prochaine idée** : à partir du 22/12, le pilote sort du rodage et peut fusionner seul les PR qui respectent la section 4 ; première candidate : un lien bol ou Coolblue en repli là où Amazon était le seul lien d'une fiche belge (vérifier combien de fiches sont touchées).

## 2026-12-20 — rodage

**État** : ✅ tout tourne. Relevé fait (`lastRun` 20/12 04:05, relevé de 07:50 réussi), flux bol de 07:46 et flux bol/Awin appliqués (07:50), publications réussies (05:53, 07:08, 07:52), les deux sites en 200.
**Chiffres d'hier (19/12)** : 42 visites BE dans Web Analytics (63 la veille) · **26 clics** · 96,2 % payés (25 payés : Amazon.fr 11, bol 11, DreamLand 2, Amazon BE 1, LG 1) · relevé ok · publication ok. Awin : 1 vente en attente sur 7 jours (Coolblue). bol : 10 ventes ouvertes sur 7 jours, rapport importé ce matin (03:15). Daisycon : LEGO et Lotana acceptés, 9 en attente, 0 vente. Objectif ×3 : 25 clics payés hier (base 56 : ×0,45 ; cible 170) ; 11 ventes sur 7 jours (base 8 : ×1,4 ; cible 24).
**Baisse du trafic expliquée** : la PR #456 du propriétaire (brouillon) montre que le pic de clics du 13 au 16/12 venait de robots (faux iPhone iOS 15.0, surtout des États-Unis, en accès direct). La baisse touche presque seulement l'accès « direct » (entrées BE en direct : 121 le 14/12, 24 hier). Google, lui, monte : 10 entrées BE hier (5 à 6 avant), et 47 à 54 clics par jour dans la Search Console du 13 au 16/12 (26 à 28 le 11-12/12). Pas de panne, pas de ticket `alerte`. Les chiffres du 13 au 16/12 (clics, ×2,4) sont donc gonflés : la vraie base se lira après #456.
**Contrôle des actions passées** :
- #455 liens bol en néerlandais — attendu : 0 lien `be%2Ffr` sur la fiche PS5 de wanneerkopen.com — constaté : 5 liens `bol.com%2Fbe%2Fnl`, 0 en français (tenu). Clics bol depuis wanneerkopen.com : contrôle le 26/12.
- #395 mois favorables cliquables — attendu : clics morts sur `li.best` proches de 0 — constaté : `li.best` sort des clics morts (10 morts + 1 rageur du 6 au 12/12, absent du 13 au 19/12), et `.best a` reçoit 8 clics (tenu).
- #408 titre « Décrivez votre besoin » — `#bs-t` sort aussi des clics morts (9 du 6 au 12/12). Contrôle : 23/12.
- #437 Conrad BE — 0 clic hier. Contrôle : 24/12.
- #375 / #378 premier écran « Quand acheter » — 1 clic `quand` hier.
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** :
- #461 (correction, étiquette `proposition`) — sur wanneerkopen.com, 7 417 fiches bol sans adresse néerlandaise dans `data/nl.json` envoyaient vers bol en français (bouton d'achat compris ; exemple : `/product/krups-f4720057-2117674/`, 5 liens `be%2Ffr`). Une ligne dans `urlDe` (`config/langues.mjs`) applique en repli le même remplacement que #455, plus un test. Constructions Cloudflare des deux sites réussies. Effet attendu : 0 lien `bol.com%2Fbe%2Ffr` sur cette fiche après publication. Contrôle : 27/12. Le pilote n'a pas pu fusionner : l'appel a de nouveau été refusé par le contrôle automatique de la session.
- #460 (proposition) — le verdict des fiches (`div.pp-call`) devient cliquable : un lien « Voir l'évolution du prix ↓ » (NL : « Bekijk het prijsverloop ↓ ») couvre le bloc et mène à la courbe (`#prix`). 3 fichiers. Pourquoi : 1re source de clics morts des fiches, 28 morts + 3 rageurs du 13 au 19/12. Effet attendu : clics morts sur `div.pp-call` sous 5 en 7 jours. Contrôle : 7 jours après la fusion.
**En attente du propriétaire** : « ok #461 », « ok #460 ». #456 (clics des robots) est son brouillon : le pilote n'y touche pas.
**Réponses au propriétaire** : rien (aucun commentaire, une seule décision : #455 acceptée hier, fusionnée par le relais ; aucune demande).
**Usage** : fiches produit sur 7 jours : 1 315 vues (958 avant), `d75` 11,2 % (4,2 %), rebond 33,5 % (28 %). Prudence : ces 7 jours comptent encore des robots.
**Recherche** : `/soldes/` en position 8,7 à 9,3 sur trois recherches « soldes … 2027 belgique » (592 affichages, 0 clic). Search Console arrêtée au 16/12.
**Prochaine idée** : demain 21/12 (dernier jour de rodage), relire les chiffres sans robots si #456 est fusionnée ; avant le 2/01, revoir la description de `/soldes/` (0 clic sur 592 affichages en position 9).

## 2026-12-19 — rodage

**État** : ⚠️ tout tourne, mais le trafic baisse depuis deux jours. Relevé fait (`lastRun` 19/12 00:52, relevé de 07:50 réussi), flux bol et Awin appliqués (06:45), publications réussies (05:52, 06:50, 06:52, 07:52), les deux sites en 200. Rien de cassé.
**Chiffres d'hier (18/12)** : 63 visites BE dans Web Analytics (113 la veille) ; 21 entrées belges selon notre compteur (50 la veille, 72 le 16/12) · **32 clics** (73 la veille, 140 le 16/12) · 100 % payés (bol 12, Amazon.fr 11, DreamLand 4, Amazon BE 3, Coolblue 1, LEGO.com 1) · relevé ok · publication ok. Awin : 1 vente en attente sur 7 jours (Coolblue 1). bol : 11 ventes ouvertes sur 7 jours, rapport importé ce matin (05:30). Daisycon : LEGO et Lotana acceptés, 9 en attente, 0 vente. Objectif ×3 : 32 clics payés hier (base 56 : ×0,6 ; cible 170) ; 12 ventes sur 7 jours (base 8 : ×1,5 ; cible 24).
**Baisse du trafic** : elle touche tout en même temps (visiteurs belges, visiteurs de France, clics, ChatGPT 2 entrées contre 12). Vérifié ce matin : robots.txt et sitemaps en ligne, pages en « index, follow » avec la bonne adresse canonique, 69 des 72 pages les plus vues ou cliquées du 13 au 16/12 répondent 200 (les 3 autres sont `/pilote`, protégé). Compteur de clics en ligne. Search Console s'arrête au 15/12 : on ne voit pas encore Google après le 17/12. Pas de panne trouvée. Si la baisse continue demain, ouvrir un ticket `alerte`.
**Contrôle des actions passées** :
- #437 Conrad BE — 0 clic hier. Contrôle : 24/12 (au moins 3 par jour).
- #375 / #378 premier écran « Quand acheter » — 1 clic `quand` hier, 19 sur 7 jours (tenu sur la semaine, à suivre).
- #395 mois favorables cliquables — contrôle : 20/12.
- #408 titre « Décrivez votre besoin » — contrôle : 23/12.
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** :
- #455 (correction, ouverte avec l'étiquette `proposition`) — sur wanneerkopen.com, les offres bol de la barre d'achat et de la liste des offres menaient à la version française de bol (5 liens `bol.com/be/fr` sur la fiche PS5 néerlandaise). Une ligne dans `config/langues.mjs` (`offreNl`) les envoie vers `bol.com/be/nl`, comme le fait déjà le prix bol en direct. Le site français ne change pas. Vérifié : test du remplacement, patchs NL appliqués sans erreur, `tsc` passe, constructions de prévisualisation Cloudflare des deux sites réussies. Pourquoi : priorité 3 (wanneerkopen.com), un visiteur néerlandophone arrive sur un magasin en français. Effet attendu : 0 lien `be%2Ffr` sur la fiche PS5 de wanneerkopen.com après publication, et plus de clics bol depuis wanneerkopen.com (3 clics en tout hier). Contrôle : 26/12. Le pilote n'a pas pu fusionner : l'appel a été refusé par le contrôle automatique de la session.
- Reste à voir (signalé dans #455) : des fiches dont bol est le magasin principal gardent un lien bol en français quand leur adresse néerlandaise manque dans `data/nl.json`.
**En attente du propriétaire** : « ok #455 ». Joybuy : les métriques le comptent comme non payé alors que `config/merchants.mjs` le dit accepté le 11/12 ; il n'apparaît dans aucune liste Awin du relevé : à vérifier dans Awin.
**Réponses au propriétaire** : rien (aucun commentaire, aucune décision, aucune demande). Les branches `pilote/*` déjà fusionnées n'existent plus : rien à supprimer.
**Usage** : sur les fiches produit, les clics morts sur le verdict (`div.pp-call`) baissent à 28 en 7 jours (32 hier), 3 rageurs. Les 6 clics rageurs sur `.po a` restent. Sur téléphone, 32,6 % des clics des fiches se font dans le premier écran.
**Recherche** : rien de notable (Search Console toujours arrêtée au 15/12). `/soldes/` en position 8,7 à 9,3 sur trois recherches « soldes … 2027 belgique » (549 affichages, 0 clic).
**Prochaine idée** : demain 20/12, relire `div.pp-call`, `.po a` et `li.best` ; si le trafic baisse encore, chercher la cause par source (Google, ChatGPT, direct) et ouvrir un ticket `alerte`.

## 2026-12-18 — rodage

**État** : ✅ tout tourne. Relevé fait (`lastRun` 18/12 00:57, relevé de 06:50 réussi), flux bol de 07:50 et flux bol/Awin appliqués, publications réussies (05:52, 06:50, 06:52, 07:51), les deux sites en 200. La publication réparée hier par #450 tient : depuis le 17/12 à 12:46, aucune publication en échec (quelques-unes annulées par la suivante). À noter : `main` repart d'un seul commit depuis le 17/12 à 13:56 (l'historique d'avant n'y est plus). Le journal et les fichiers sont intacts.
**Chiffres d'hier (17/12)** : 113 visites BE dans Web Analytics (82 sur quandacheter.com, 31 sur wanneerkopen.com) · **73 clics** (140 la veille) · 95,9 % payés (70 payés : bol 28, DreamLand 17, Amazon.fr 12, Coolblue 8, Amazon BE 4, Conrad 1, LEGO.com 1 ; Joybuy 2 comptés non payés) · relevé ok · publication ok. Awin : 3 ventes en attente sur 7 jours (Coolblue 3). bol : 13 ventes ouvertes sur 7 jours, rapport importé ce matin (04:26). Daisycon : LEGO et Lotana acceptés, 9 en attente, 0 vente. Objectif ×3 : 70 clics payés hier (base 56 : ×1,25 ; cible 170) ; 16 ventes sur 7 jours (base 8 : ×2,0 ; cible 24).
**Baisse des clics** : les visites belges ne bougent pas (113 contre 107), mais le total des visites passe de 489 à 232, surtout depuis la France (Amazon.fr : 12 clics contre 30). Vérifié : le compteur `clics.js` est en ligne, inchangé, et les liens marchands de la fiche PS5 sont corrects (DreamLand, Coolblue, bol, Amazon). Pas une panne. À suivre demain.
**Contrôle des actions passées** :
- #375 / #378 premier écran « Quand acheter » — attendu : des clics de zone `quand` (0 avant) et des clics marchands depuis `/quand-acheter/ps5/` — constaté : 32 clics `quand` du 11 au 17/12 (0 du 4 au 10/12), dont 19 de clics marchands depuis `/quand-acheter/ps5/` ; le bouton « Voir » est en ligne sur les deux sites (tenu). Mais 0 clic `quand` le 17/12, jour où #449 a modifié ces pages : à surveiller.
- #437 Conrad BE — 1 clic le premier jour en ligne. Contrôle : 24/12 (au moins 3 par jour).
- #450 publication réparée — attendu : publication verte — constaté : verte depuis le 17/12 08:40 (tenu).
- #408 titre « Décrivez votre besoin » — contrôle : 23/12.
- #395 mois favorables cliquables — contrôle : 20/12.
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** : rien. Le propriétaire a fusionné 6 PR hier (#449 silos « quand acheter », #451 et #452 LEGO.com, #453 fiches techniques, #454 page pilote, #448 baisse du moment). On mesure leur effet et la baisse des clics avant de toucher aux pages.
**En attente du propriétaire** : rien de neuf. Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide`, `pilote/lastrun-sans-marchand` et `pilote/france-fiche-ouverte`, si elles existent encore après la remise à zéro de `main`.
**Réponses au propriétaire** : rien (aucun commentaire, aucune décision, aucune demande).
**Usage** : 6 clics rageurs sur les liens d'offres des fiches (`.po a`) en 7 jours : c'est nouveau. Les clics rageurs passent de 4 à 17 sur l'ensemble du site. Les clics morts sur le verdict (`div.pp-call`) restent hauts : 32 en 7 jours, plus 3 rageurs. Sur téléphone, 32 % des clics des fiches se font dans le premier écran (33,1 % hier).
**Recherche** : rien de notable (Search Console toujours arrêtée au 14/12). `/soldes/` en position 8,4 à 9,3 sur trois recherches « soldes … 2027 belgique » (496 affichages, 0 clic).
**Prochaine idée** : le 20/12, relire `div.pp-call` et `.po a` après une semaine de #446 en ligne. Les métriques comptent Joybuy comme non payé alors que `config/merchants.mjs` le dit accepté le 11/12 : à vérifier dans Awin.

## 2026-12-17 — rodage

**État** : ⚠️ publication en panne pendant 10 h, réparée ce matin. Relevé du matin fait (`lastRun` 17/12 04:51), flux bol de 07:45 et flux bol/Awin appliqués (07:50), les deux sites en 200 (ancienne version). **Panne** : « Publier le site » échouait depuis le 16/12 à 22:21 UTC (9 échecs) : #444 (fiches NL indexées seulement avec 14 jours de prix) a renommé `listed` en `ficheOuverte` dans la fiche et le plan du site, et `france/patchs.mjs` cherchait encore l'ancien texte. Réparé par #450 (fusionnée). La veille a ouvert #447, qui se fermera seul.
**Chiffres d'hier (16/12)** : 107 visites BE dans Web Analytics ; 72 entrées belges selon notre compteur (37 FR, 35 NL) · 140 clics · **97,1 % payés** (136 payés : bol 46, DreamLand 31, Amazon.fr 30, Coolblue 18, Amazon BE 11 ; Joybuy 4 non payés) · relevé ok · publication en échec depuis 22:21. Awin : 3 ventes en attente sur 7 jours (Coolblue 3). bol : 11 ventes ouvertes sur 7 jours, rapport importé hier soir. Daisycon : LEGO et Lotana acceptés, 9 en attente. Awin : LG BE et Conrad BE rejoints, déjà branchés (#437, #438). Objectif ×3 : 136 clics payés hier (base 56 : ×2,4 ; cible 170) ; 14 ventes sur 7 jours (base 8 : ×1,75 ; cible 24).
**Contrôle des actions passées** :
- #283 Lettre du jeudi — attendu : envoi du 17/12 en vert — constaté : exécution de 05:50 réussie (tenu).
- #437 Conrad BE — fusionnée ce matin à 06:50, pas encore en ligne à cause de la panne. Contrôle : 24/12 (clics `Conrad`, au moins 3 par jour).
- #408 titre « Décrivez votre besoin » — fusionnée le 16/12. Contrôle : 23/12.
- #375 / #378 premier écran « Quand acheter » — contrôle le 18/12 (pas encore).
- #395 mois favorables cliquables — contrôle le 20/12 (pas encore). `li.best` : 7 clics morts, 1 rageur sur 7 jours.
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** :
- #450 (fusionnée, correction) — 3 lignes de `france/patchs.mjs` alignées sur `ficheOuverte`. Pourquoi : erreur « robots: { index: listed(p) … } introuvable » dans l'exécution 50004521065. Vérifié : la variante France s'applique (89 correctifs) et `tsc` passe. Effet attendu : publication verte au prochain passage, et #437, #444, #446 en ligne. Contrôle : demain. Le brouillon #449 du propriétaire contient les mêmes trois lignes : pas de conflit. La branche n'a pas pu être supprimée (refus du proxy).
- Pas d'autre tâche : #444, #446 (avis de la fiche sur téléphone) et #437 arrivent en ligne seulement maintenant. On mesure avant de retoucher la fiche.
**En attente du propriétaire** : rien de neuf. Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide`, `pilote/lastrun-sans-marchand` et `pilote/france-fiche-ouverte`. Quand une PR renomme un texte du site, penser à `france/patchs.mjs` et `nl/patchs.mjs` (c'est la 3ᵉ panne de ce type en 3 jours).
**Réponses au propriétaire** : #437 et #408 acceptées sur la page pilote, fusionnées par le relais. Aucune demande, aucun nouveau commentaire.
**Usage** : sur téléphone, 33,1 % des clics des fiches produit se font dans le premier écran (26,9 % hier). Les clics morts sur le verdict (`div.pp-call`) montent à 37 en 7 jours (28 hier), plus 3 rageurs : #446 touche cette zone, à relire après sa mise en ligne.
**Recherche** : rien de notable (Search Console toujours arrêtée au 13/12). `/soldes/` en position 8,5 à 9,2 sur trois recherches « soldes … 2027 belgique » (434 affichages, 0 clic).
**Prochaine idée** : le 20/12, relire `div.pp-call` après une semaine de #446 en ligne ; s'il reste des clics morts, en faire un lien vers l'historique des prix (proposition).

## 2026-12-16 — rodage

**État** : ✅ tout tourne. Relevé du matin fait (`lastRun` 16/12 03:06), flux bol de 07:45, flux bol et Awin appliqués (07:51), publications réussies à 06:26, 06:52 et 07:52, les deux sites en 200. Une publication a échoué à 02:14 (construction de la variante France, `scripts/france.mjs`), déjà réparée par #435 du propriétaire. Le ticket de veille #436 qu'elle a ouvert se fermera de lui-même au prochain passage de la veille.
**Chiffres d'hier (15/12)** : 119 visites BE dans Web Analytics (76 FR, 43 NL) · **146 clics** (record) · 77,4 % payés (113 payés : bol 37, Amazon.fr 23, Coolblue 22, DreamLand 21, Amazon BE 10 ; Vanden Borre 6 non payés, retiré du site par #434 hier soir) · relevé ok · publication ok. Awin : 5 ventes en attente sur 7 jours (Coolblue 4, DreamLand 1). bol : 10 ventes ouvertes sur 7 jours, rapport importé hier. Daisycon : Lotana accepté, 10 en attente. **Nouveau : Conrad BE accepté chez Awin.** Objectif ×3 : 113 clics payés hier (base 56 : ×2,0 ; cible 170) ; 15 ventes sur 7 jours (base 8 : ×1,9 ; cible 24).
**Contrôle des actions passées** :
- #283 Lettre du jeudi — contrôle le 17/12 (pas encore).
- #375 / #378 premier écran « Quand acheter » — contrôle le 18/12 (pas encore).
- #395 mois favorables cliquables — contrôle le 20/12 (pas encore). `li.best` : 7 clics morts sur 7 jours (10 la veille).
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** :
- #437 (proposition) — Conrad BE branché par son flux Awin (2 fichiers, 5 lignes) : ses prix s'ajoutent aux fiches existantes par code-barres, avec un lien de suivi Awin, sans créer de fiche. Pourquoi : priorité 2, brancher un programme accepté le jour même ; le flux est déjà lu chaque nuit par le serveur. Test : 1 934 fiches reçoivent une offre Conrad (0 avant). Construction arrêtée à 25 min, à 69 785 pages sur 74 505, sans erreur. Limite : le flux ne donne que des pages en néerlandais (conrad.be refuse les robots, la version française n'a pas pu être vérifiée). Effet attendu : des clics `Conrad` dans le compteur dès le lendemain de la fusion, au moins 3 par jour après 7 jours. Contrôle : 7 jours après la fusion.
- Une seule tâche : #434 et #435 ont changé les fiches hier soir (retrait de Vanden Borre, menu mobile). On mesure d'abord.
**En attente du propriétaire** : « ok #437 » (Conrad), « ok #408 ». Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide` et `pilote/lastrun-sans-marchand`.
**Réponses au propriétaire** : rien (aucun nouveau commentaire, aucune décision, aucune demande).
**Usage** : sur les fiches produit, les clics morts sur le verdict (`div.pp-call`) passent à 28 en 7 jours (23 hier), plus 1 clic rageur. Sur téléphone, 26,9 % des clics des fiches se font dans le premier écran (25,3 % hier).
**Recherche** : « ikea belgique » à 288 affichages (position 7,5, 0 clic) : toujours rien à faire, IKEA ne paie pas. `/soldes/` en position 8,8 à 9,2 sur trois recherches « soldes … 2027 belgique » (347 affichages en tout, 0 clic).
**Prochaine idée** : demain 17/12, rendre le verdict des fiches (`div.pp-call`, 28 clics morts) utile au clic, vers l'historique des prix (proposition).

## 2026-12-15 — rodage

**État** : ✅ tout tourne. Relevé du matin fait (`lastRun` 15/12 05:51 ; fiches vues aujourd'hui : bol 20 555, Vanden Borre 5 719, Coolblue 3 587), second passage fait hier (`repasse` 14/12 16:41), flux bol et Awin appliqués (06:44), publication réussie à 05:18, une autre en cours (08:17), les deux sites en 200. Un échec de publication à 07:06 (construction NL : `nl/patchs.mjs` ne trouvait plus le lien Amazon changé par #424) a déjà été réparé par #425 : rien à faire.
**Chiffres d'hier (14/12)** : 140 visites BE dans Web Analytics ; 81 entrées belges selon notre compteur (48 FR, 33 NL) · **145 clics** (record) · 83,4 % payés (121 payés : bol 47, DreamLand 25, Amazon.fr 22, Coolblue 18, Amazon BE 8 ; Vanden Borre 11 non payés) · relevé ok · publication ok. Awin : 5 ventes en attente sur 7 jours (Coolblue 4, DreamLand 1). bol : 9 ventes ouvertes sur 7 jours, rapport importé hier. Daisycon : Lotana accepté, 10 en attente. Objectif ×3 : 121 clics payés hier (base 56 : ×2,2 ; cible 170) ; 14 ventes sur 7 jours (base 8 : ×1,75 ; cible 24).
**Contrôle des actions passées** :
- #184 Mr Bricolage — attendu : fiches hors du site vers le 14/12 — constaté : le relevé passe de nouveau, 1 373 fiches vues le 14/12, dont 585 avec un prix chez un marchand qui paie. Les fiches restent, c'est mieux que prévu (tenu, sans objet).
- #395 mois favorables cliquables — contrôle le 20/12 (pas encore). `li.best` : encore 10 clics morts sur la semaine du 8 au 14/12, qui compte surtout des jours d'avant la fusion.
- #283 Lettre du jeudi — contrôle le 17/12 (pas encore).
- #375 / #378 premier écran « Quand acheter » — contrôle le 18/12 (pas encore).
- #185 pages soldes — positions le 24/12, visites le 5/01 (pas encore).
**Fait aujourd'hui** : rien. #424 et #426 ont changé les fiches ce matin (offres, Joybuy, téléphone) : on mesure leur effet avant d'y toucher.
**En attente du propriétaire** : « ok #408 ». Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide` et `pilote/lastrun-sans-marchand`.
**Réponses au propriétaire** : rien (aucun nouveau commentaire, aucune décision, aucune demande).
**Usage** : sur les fiches produit, les clics morts sur le verdict (`div.pp-call`) passent de 13 à 23 en 7 jours (plus 1 clic rageur). Sur téléphone, 25,3 % des clics des fiches se font dans le premier écran (26,3 % hier).
**Recherche** : « ikea belgique » monte à 276 affichages (position 7,5, maintenant sur `/magasin/ikea/`, 0 clic). On n'agit toujours pas : IKEA ne paie rien. `/soldes/` stable en position 9,2 (123 affichages), titre déjà bon.
**Prochaine idée** : le 17/12, rendre le verdict des fiches (`div.pp-call`, 23 clics morts) utile au clic, par exemple vers l'historique des prix (proposition).

## 2026-12-14 — rodage

**État** : ✅ tout tourne. Relevé complet ce matin (05:50 → 06:25 UTC, `lastRun` 14/12 05:51), second passage fait hier (`repasse` 13/12 19:36), flux bol et Awin appliqués (06:44), publication réussie (07:51), les deux sites en 200.
**Chiffres d'hier (13/12)** : 114 visites BE dans Web Analytics ; 56 entrées belges selon notre compteur (32 FR, 24 NL) · **125 clics** (record) · 73,6 % payés (92 payés : bol 48, Coolblue 19, DreamLand 13, Zooplus 10, Amazon 2 ; Vanden Borre 12 non payés) · relevé ok · publication ok. Awin : 4 ventes en attente sur 7 jours (Coolblue 3, DreamLand 1). bol : 9 ventes ouvertes sur 7 jours, rapport importé hier soir. Daisycon : Lotana accepté, 10 en attente.
**Contrôle des actions passées** :
- #353 second passage — attendu : `repasse` du jour — constaté : 13/12 19:36 (tenu).
- #185 pages soldes — attendu : au moins 6 rayons FR le 14/12 — constaté : 27 rayons sur `/soldes/` et 27 sur `/solden/` (tenu). Prochain contrôle : 5/01 (visites).
- #395 mois favorables cliquables — fusionnée le 13/12 au soir ; contrôle le 20/12 (pas encore).
- #184 Mr Bricolage — contrôle le 15/12 (pas encore).
- #283 Lettre du jeudi — contrôle le 17/12 (pas encore).
- #375 / #378 premier écran « Quand acheter » — contrôle le 18/12 (pas encore).
**Fait aujourd'hui** :
- #408 (proposition) — sur le bloc « Décrivez votre besoin », un clic sur le titre place le curseur dans le champ (2 lignes, 2 fichiers). Pourquoi : `#bs-t` reçoit 9 clics morts et 1 clic rageur en 7 jours sur `/meilleur-moment-pour-acheter/*` (117 vues). Construction complète réussie (77 189 pages). Effet attendu : clics morts sur `#bs-t` proches de 0, clics `.bs-ex button` / `#bs-q` en hausse. Contrôle : 7 jours après la fusion.
- Une seule tâche : 15 PR ont été fusionnées hier (#393 à #407). Mieux vaut d'abord mesurer leur effet.
**En attente du propriétaire** : « ok #408 ». Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide` et `pilote/lastrun-sans-marchand`.
**Réponses au propriétaire** : relevé Bing / Copilot du 13/12 (0 clic, 0 impression, rien de listé) : noté. On le relira quand Bing aura des données. Extension 1.1.0 publique : noté. Aucune décision ni demande sur la page pilote.
**Usage** : sur téléphone, 26,3 % des clics des fiches produit se font dans le premier écran (20,1 % le 10/12, puis 22,5 %, 24,9 %) : la hausse continue. 51 % se font encore dans le deuxième écran.
**Recherche** : « ikea belgique » monte à 186 affichages (position 7,5, `/marque/ikea/`, 0 clic). On n'agit pas : c'est une recherche de marque, IKEA ne paie rien, et le titre est déjà bon. `/soldes/` reste en position 9,2 (117 affichages).

**Bilan de la semaine (7 au 13/12, comparé au 30/11–6/12)** :
1. Visites belges : Web Analytics n'est pas fiable (0 du 8 au 10/12). Notre compteur donne 56 à 139 entrées belges par jour depuis le 10/12, environ 80 en moyenne. Cible au 4/01 : 450.
2. Clics marchands : 600 en 7 jours (89 la semaine d'avant, quand la mesure a commencé le 4/12), soit environ 86 par jour.
3. Part payée : 67,5 % (405 clics payés). La cible du 4/01 (60 %) est atteinte. Vanden Borre reste la principale fuite (≈ 12 clics par jour).
4. Ventes : 13 en 7 jours (Awin 4, bol 9), contre environ 1 la semaine d'avant.
5. Santé : publication 7 jours sur 7. Relevé 6 jours sur 7 en état normal (le 12/12, il tournait en boucle ; réparé par #390).
Objectif ×3 (base du 10/12 : 56 clics payés par jour, 8 ventes par semaine) : 58 clics payés par jour en moyenne (×1,0 ; 92 hier, ×1,6) et 13 ventes (×1,6). C'est le nombre de ventes qui a le plus bougé.
Ce qui a marché : les réparations du relevé (#353, #390), les pages soldes (27 rayons), et le premier écran des fiches sur téléphone, qui gagne des clics chaque jour.
Ce qui coince : le trafic belge plafonne autour de 80 entrées par jour, et `/soldes/` reste à la position 9 sans clic.
Priorités de la semaine : 1) soldes avant le 20/12 (contrôle des positions le 24/12) ; 2) brancher tout programme Awin accepté le jour même ; 3) mesurer les effets des PR du 13/12 avant de retoucher les pages.
**Prochaine idée** : le verdict des fiches (`div.pp-call`, 13 clics morts) vers l'historique des prix, après une semaine de mesure (à partir du 17/12).

## 2026-12-13 — rodage

**État** : ✅ tout tourne. #390 a réparé la boucle du relevé : un seul relevé complet ce matin (03:12 → 04:27 UTC), les autres passages s'arrêtent en 20 s, `lastRun` 13/12 03:13. Flux bol et Awin appliqués (06:45). Publication réussie (06:51). Les deux sites en 200. Reste : le second passage (IKEA, Bricolage) n'a pas tourné le 12/12 (`repasse` toujours au 11/12 19:33), car le relevé en boucle occupait la journée ; il devrait repartir aujourd'hui entre 9 h et 19 h.
**Chiffres d'hier (12/12)** : 87 visites BE dans Web Analytics ; 60 entrées belges selon notre compteur (25 FR, 35 NL) · 79 clics · 68,4 % payés (54 payés : bol 28, DreamLand 12, Coolblue 8, Amazon BE 4 ; Vanden Borre 16 non payés) · relevé ok · publication ok. Awin : 5 ventes en attente sur 7 jours (Coolblue 4, DreamLand 1). bol : 9 ventes ouvertes sur 7 jours, rapport importé cette nuit. Daisycon : Lotana accepté, 10 en attente. Objectif ×3 : 54 clics payés/jour (base 56, cible 170) ; ventes 14/sem. (base 8, cible 24) : environ ×1,75 sur les ventes, ×1 sur les clics.
**Contrôle des actions passées** :
- #390 date du relevé — attendu : une seule exécution longue par jour, `lastRun` du jour, flux appliqués — constaté : oui sur les trois points (tenu).
- #353 second passage — attendu : `repasse` du jour — constaté : pas de second passage le 12/12, à cause de la panne #390 (pas encore, revoir le 14/12).
- #185 pages soldes — contrôle le 14/12 (pas encore).
- #184 Mr Bricolage — contrôle le 15/12 (pas encore).
- #283 Lettre du jeudi — contrôle le 17/12 (pas encore).
- #375 / #378 premier écran « Quand acheter » — contrôle le 18/12 (pas encore).
**Fait aujourd'hui** :
- #395 (proposition) — les mois favorables de la frise des pages « Quand acheter » deviennent des liens vers « Les moins chers en stock » de la même page (sinon vers « Prix par modèle »), en FR et en NL. Pourquoi : `li.best` est l'élément le plus cliqué sans effet de ces pages (10 clics morts, 1 rageur, 74 vues en 7 jours). Construction complète réussie (71 153 pages). Effet attendu : clics morts sur `li.best` proches de 0 et clics de zone `quand` en hausse (6 le 12/12). Contrôle : 7 jours après la fusion.
**En attente du propriétaire** : « ok #395 ». Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide` et `pilote/lastrun-sans-marchand`.
**Réponses au propriétaire** : rien (aucun nouveau commentaire, aucune décision, aucune demande).
**Usage** : sur téléphone, 24,9 % des clics des fiches produit dans le premier écran (22,5 % hier, 10 % le 10/12). Sur les fiches, 13 clics morts sur le verdict (`div.pp-call`) pour 958 vues.
**Recherche** : nouvelle requête « ikea belgique » (104 affichages, position 7,7, page `/marque/ikea/`, 0 clic) ; `/soldes/` stable en position 9,3 sur « soldes hiver 2027 belgique ».
**Prochaine idée** : rendre le verdict des fiches (`div.pp-call`) utile au clic, par exemple vers l'historique des prix (à mesurer d'abord sur une semaine).

## 2026-12-12 — rodage

**État** : ⚠️ une panne trouvée, le site tourne. Les deux sites répondent 200. Publication réussie (06:50 UTC). Flux bol du jour (07:50). Second passage revenu (`repasse` 11/12 19:33). **Panne** : `lastRun` est bloqué au 11/12 06:07. Depuis que Coolblue passe par son flux Awin (11/12), le script de relevé n'a plus aucune fiche à lire lui-même, donc il ne date plus le relevé. Les horaires croient qu'il n'a pas eu lieu et le relevé complet (37 min, 160 pages bol, 480 pages Vanden Borre) repart chaque heure : 4 fois ce matin, chaque fois « 0 prix relevés ». En plus, `flux-journee` n'applique plus les flux. Alerte #391.
**Chiffres d'hier (11/12)** : 149 visites BE dans Web Analytics (de nouveau au-dessus de 0) ; 139 entrées belges selon notre compteur (118 FR, 21 NL) · 91 clics · 73,6 % payés (67 payés : bol 41, Coolblue 13, Amazon BE 7, Zooplus 5 ; Vanden Borre 11 non payés) · relevé ok (en boucle, voir plus haut) · publication ok. Awin : 3 ventes en attente sur 7 jours (Coolblue 2, DreamLand 1). bol : 8 ventes ouvertes sur 7 jours, rapport importé cette nuit. Daisycon : Lotana accepté, 10 en attente. Objectif ×3 : 67 clics payés/jour (base 56, cible 170) ; ventes 11/sem. (base 8, cible 24).
**Contrôle des actions passées** :
- #353 second passage — attendu : `repasse` du jour et fiches IKEA relevées — constaté : `repasse` le 11/12 à 19:33 ; 540 fiches IKEA et 1 374 Mr Bricolage vues le 11/12 (tenu ; IKEA en partie seulement, à revoir le 14/12).
- #283 Lettre du jeudi — contrôle le 17/12 (pas encore).
- #185 pages soldes — contrôle le 14/12 (pas encore).
- #184 Mr Bricolage — contrôle le 15/12 (pas encore).
**Fait aujourd'hui** :
- #390 (correction, ouverte) — le relevé date aussi `lastRun` quand aucun marchand lu fiche par fiche n'a de fiche à suivre. Pourquoi : panne ci-dessus. Effet attendu : une seule exécution longue du relevé par jour, `lastRun` daté du jour, `flux-journee` qui applique de nouveau les flux. Contrôle : lendemain de la fusion. Construction lancée par l'exécutant mais arrêtée à mi-chemin (33 800 pages sur 64 080, sans erreur) : le changement ne touche que le script de relevé. Le pilote n'a pas pu fusionner (appel refusé par le contrôle automatique de la session, comme hier). Étiquette `proposition` posée.
- #391 (alerte) — pour obtenir un « ok #390 » rapide.
**En attente du propriétaire** : « ok #390 » (alerte #391). Supprimer les branches déjà fusionnées `pilote/lettre-liste-vide` et, après fusion, `pilote/lastrun-sans-marchand`.
**Réponses au propriétaire** : rien (aucun nouveau commentaire, aucune décision, aucune demande).
**Usage** : sur téléphone, 22,5 % des clics des fiches produit se font dans le premier écran (10 % le 10/12, 20 % hier), 49 % dans le deuxième. Clics morts sur `li.best` (le « meilleur mois ») des pages « Quand acheter » : 10, plus 1 clic rageur.
**Recherche** : rien de neuf : `/soldes/` reste en position 9,2 sur « soldes hiver 2027 belgique » (100 impressions, 0 clic).
**Prochaine idée** : rendre cliquable le « meilleur mois » (`li.best`) des pages « Quand acheter », vers les produits du rayon (proposition).

## 2026-12-11 — rodage

**État** : ⚠️ une panne trouvée, le reste tourne. Relevé fait (05:50 UTC, `lastRun` 06:07, Vanden Borre de nouveau relevé : 5 488 fiches à jour), publication réussie (07:31, une autre en cours ; l'échec de 06:58 a été réparé par #346), flux bol du jour (06:43 UTC), les deux sites en 200. **Panne** : le second passage du relevé (IKEA, Bricolage) ne part plus depuis le 9/12 (`repasse` bloqué au 09/12 16:29). Cause : l'horloge de secours lance le relevé chaque heure ; ces passages s'arrêtent en 20 secondes mais comptent comme « relevé récent », donc `relance.yml` ne lance jamais le second passage. IKEA : 1 695 fiches, dernier prix le 9/12 ; elles quitteraient le site vers le 19/12.
**Chiffres d'hier (10/12)** : visites BE toujours à 0 dans Web Analytics (83 en tout, dont 49 CN) ; notre propre compteur (#284) donne **46 entrées belges** sur quandacheter.com ce jour-là · 84 clics · 66,7 % payés (bol 27, Coolblue 19, Vanden Borre 12, DreamLand 8) · relevé ok · publication ok. Awin : 3 ventes en attente sur 7 jours (Coolblue 2, DreamLand 1). bol : 5 ventes ouvertes sur 7 jours, import cette nuit. Daisycon : Lotana accepté, 10 en attente. Remarque : la couverture du matin ne montrait plus Vanden Borre (fiches pas relevées les 9 et 10/12) ; relevé de nouveau ce matin, à revérifier demain.
**Contrôle des actions passées** :
- #284 entrées par pays — attendu : `entreesBE` > 0 dès le lendemain de la fusion, 40 à 60 par jour — constaté : 46 sur quandacheter.com le 10/12 (tenu).
- #283 Lettre du jeudi — contrôle le 17/12 (pas encore).
- #185 pages soldes — contrôle le 14/12 (pas encore). `/soldes/` en position 9,3 sur « soldes hiver 2027 belgique » (93 impressions, 0 clic) : comparer le 24/12.
- #184 Mr Bricolage — contrôle le 15/12 (pas encore).
**Fait aujourd'hui** :
- #353 (correction, ouverte) — `relance.yml` ne compte plus les passages éclair de l'horloge (terminés en succès en moins de 5 min). Pourquoi : panne ci-dessus, preuves dans la PR (13 passages de 0,2 à 0,6 min le 10/12, aucun second passage). Effet attendu : `repasse` daté du jour et fiches IKEA relevées dès le lendemain de la fusion. Contrôle : lendemain de la fusion. Le pilote n'a pas pu fusionner : le contrôle automatique de la session a refusé l'appel de fusion. Étiquette `proposition` posée pour un « ok » depuis la page pilote.
- #182 — réponse à « Débug ça ou alors laisser passer » : on laisse passer (pas de contournement du blocage anti-robot).
- Pas d'autre tâche : 25 PR ont été fusionnées sur le site depuis hier soir (#327 à #352), mieux vaut mesurer avant de retoucher.
**En attente du propriétaire** : « ok #353 » (correction du second passage). Supprimer la branche `pilote/lettre-liste-vide` (déjà fusionnée).
**Réponses au propriétaire** : #182 « Débug ça ou alors laisser passer » → on laisse partir les fiches Mr Bricolage (réponse dans le ticket). Relevé Amazon (journal, 10/12) : noté, 519 clics vers Amazon en 30 jours et 3 articles commandés (achats indirects) ; or notre compteur ne voit qu'environ 1 clic Amazon par jour : une bonne part des clics Amazon échappe à notre mesure.
**Usage** : sur téléphone, la part des clics des fiches produit faite dans le premier écran passe de 10 % à 20 % (349 clics), après #271 ; 50 % restent sur le deuxième écran.
**Recherche** : rien de neuf : `/soldes/` reste juste en bas de la première page (positions 9 à 10, ≈ 180 impressions, 0 clic).
**Prochaine idée** : vérifier pourquoi les clics Amazon (519 en 30 jours chez Amazon) n'apparaissent presque pas dans notre compteur de clics.

## 2026-12-10 — rodage

**État** : ✅ tout tourne. Relevé fait (05:07 UTC, `lastRun` à jour), publication réussie (07:51), flux bol du jour (06:43), les deux sites en 200. L'« horloge de secours » fait repartir les horaires. ⚠️ Deux échecs côté e-mails : la Lettre du jeudi (FR envoyée, NL en erreur « no contacts » : liste NL vide, corrigé par #283) et Alertes de baisse à 07:50 (erreur 503 passagère chez Brevo ; le prochain passage prévu refera l'envoi, pas de relance).
**Chiffres d'hier (09/12)** : 0 visite BE dans Web Analytics (32 visites en tout, dont 21 US) · 103 clics · 68,9 % payés (bol 43, Vanden Borre 18, Coolblue 16, DreamLand 8) · relevé ok · publication ok. Awin : 2 ventes en attente sur 7 jours (Coolblue, DreamLand). bol : 5 ventes ouvertes sur 7 jours, import automatique ce matin. Daisycon : Lotana accepté, déjà branché par son flux.
**Contrôle des actions passées** :
- #250 pages vues — attendu : `pagesVuesBE` > 0 — constaté : 0 (52 pages vues en tout). La mesure marche, mais Web Analytics ne voit aucun Belge alors que notre propre mesure compte 693 vues en 7 jours et qu'il y a 103 clics. Le compteur Cloudflare se charge bien (vérifié dans un navigateur : script 200, envoi 204). Conclusion : Web Analytics n'est pas fiable ici (bloqueurs de pub probables) → #284 (raté, remplacé).
- #185 pages soldes — contrôle le 14/12 (pas encore). Recherche : `/soldes/` en position 9 à 10 sur « soldes hiver 2027 belgique » et voisines (≈ 230 impressions, 0 clic), page déjà retravaillée par #268 hier : comparer le 24/12.
- #184 Mr Bricolage — contrôle le 15/12 (pas encore).
**Fait aujourd'hui** :
- #283 (fusionnée, correction) — la Lettre du jeudi saute une langue dont la liste Brevo est vide au lieu d'échouer. Pourquoi : exécution 48482595006 en échec (erreur 400 sur NL). Effet attendu : Lettre du 17/12 en vert. Contrôle : 17/12. La branche n'a pas pu être supprimée (le proxy refuse la suppression) : à effacer à la main.
- #284 (proposition) — on compte nous-mêmes les entrées par pays (code pays seul + compteur, ni IP ni identifiant), lues chaque matin dans `usage.json` (`pays.entreesBE`). Pourquoi : chiffres n°1 et n°2 aveugles depuis le 08/12. Effet attendu : `entreesBE` > 0 dès le lendemain de la fusion, de l'ordre de 40 à 60 par jour. Contrôle : lendemain de la fusion.
**En attente du propriétaire** : « ok #284 ». Supprimer la branche `pilote/lettre-liste-vide` (déjà fusionnée).
**Réponses au propriétaire** : rien (aucun nouveau commentaire, aucune décision ni demande).
**Usage** : sur téléphone, seuls 10 % des clics des fiches produit se font sur le premier écran, 53 % sur le deuxième (213 clics) ; sur ordinateur, 55 % dès le premier. Le bouton marchand est trop bas sur téléphone (priorité 4). #271 (fusionné hier) touche déjà la fiche : attendre une semaine de chiffres avant d'y retoucher.
**Recherche** : `/soldes/` presque en première page (position 9,4 sur « soldes hiver 2027 belgique », 88 impressions, 0 clic).
**Prochaine idée** : fiche produit sur téléphone, remonter le prix du jour et le bouton marchand dans le premier écran (après mesure de #271).

## 2026-12-09 — rodage

**État** : ⚠️ deux points à surveiller, rien de cassé. 1) Visites belges à **0** le 08/12 dans Web Analytics (38 visites en tout, dont 32 US), alors que les clics marchands sont à 63 : chiffre douteux. Le compteur Cloudflare est bien chargé sur les pages (vérifié avec un navigateur). 2) L'historique de `main` a été remplacé ce matin par un seul commit (« Publication du 2026-12-09 06:32 ») ; depuis, aucun horaire GitHub ne s'est déclenché (veille muette de 20:33 hier à 16:41 aujourd'hui, relancée à la main par le pilote : ✅, seul Mr Bricolage reste signalé). La chaîne `relance.yml` fait bien tourner relevé, décisions et métriques. Relevé ok (02:54, 09:43, `lastRun` 03:11), publication réussie (13:00), flux bol du jour (14:44 UTC), les deux sites en 200.
**Chiffres d'hier (08/12)** : 0 visite BE (douteux, voir plus haut) · 63 clics · 47,6 % payés (Vanden Borre 14 clics, Gomibo 6) · relevé ok · publication ok. bol : 3 ventes ouvertes sur 7 jours, rapport importé ce matin. Daisycon : 0 accepté, 5 en attente, 1 refus. Awin : DreamLand BE rejoint en plus de Coolblue.
**Contrôle des actions passées** :
- #185 pages soldes — contrôle le 14/12 (pas encore).
- #184 Mr Bricolage — le propriétaire a choisi la recommandation ; fiches attendues hors du site vers le 14/12, contrôle le 15/12 (pas encore).
**Fait aujourd'hui** :
- #184 fermé, réponse dans #182 (« corriger ce qui ne tourne pas » : le seul problème restant est le blocage Mr Bricolage, qu'on ne contourne pas).
- #250 (proposition) — les métriques du matin enregistrent aussi les pages vues (total et Belgique), à côté des visites. Un fichier, 4 lignes, relu. Pourquoi : savoir si les visites belges à 0 viennent d'un manque de trafic ou du calcul des « visites ». Effet attendu : `pagesVuesBE` > 0 dès le premier relevé après fusion. Contrôle : le lendemain de la fusion.
**En attente du propriétaire** : « ok #250 ». Savoir si le remplacement de l'historique de `main` ce matin était voulu (si oui, rien à faire).
**Réponses au propriétaire** : #184 « d'accord avec la recommandation » → ticket fermé, rien à faire. #182 « corriger ce qui ne tourne pas » → réponse dans le ticket.
**Prochaine idée** : si les horaires GitHub ne reviennent pas d'ici demain, proposer (ticket `à décider`) d'ajouter la veille à la chaîne `relance.yml`. DreamLand BE est accepté chez Awin : regarder s'il a des fiches à brancher.

## 2026-12-08 — rodage

**État** : ⚠️ Mr Bricolage refuse nos relevés depuis le 4/12 (alerte #182). Le reste tourne : relevé du jour fait (03:37 et 05:23 UTC, `lastRun` 04:13), publication réussie à 07:43 (celle de 06:42 avait échoué, « No matching export … token » dans `functions/api/bol.js`, réparée par #183), flux bol du jour (07:23 UTC), les deux sites en 200.
**Chiffres d'hier (07/12)** : 42 visites BE (171 en tout, dont 86 FR) · 55 clics · 63,6 % payés · relevé ok · publication ok. Awin : 1 vente en attente sur 7 jours (Coolblue). Daisycon : 0 accepté, 6 en attente. bol : aucun rapport déposé (`dernierImport` vide).
Remarque : `tauxClicBE` vaut 131 %, parce qu'il divise les clics de tous les pays par les seules visites belges. Le chiffre n'est pas fiable tant que les clics ne sont pas filtrés par pays.
**Contrôle des actions passées** :
- Couverture Vanden Borre (07/12) — attendu : `avecOffrePayante` de 202 à plusieurs milliers après le premier `bol-flux.json` — constaté : **3 383** fiches sur 5 914 (57 %) dès le 07/12 (tenu, en avance).
**Fait aujourd'hui** :
- #184 (à décider) — Mr Bricolage bloque GitHub et le serveur OVH : laisser partir ses fiches vers le 14/12 (recommandé), sans contourner le blocage — pourquoi : 0 prix sur 1 460 depuis 6 passages, marchand sans commission, 0 clic hier.
- #185 (proposition) — Pages « vraies remises » des soldes d'hiver par rayon, en FR et en NL (règle des 30 jours). Aujourd'hui : 3 rayons en FR, 9 en NL. Les autres passeront le seuil de 14 jours d'historique vers le 12–13/12. Construction FR + NL ok, relue. Pourquoi : priorité 3, à mettre en ligne avant le 20/12. Effet attendu : au moins 6 rayons FR le 14/12, et des visites sur `/soldes/*` dès le 2/01. Contrôles : 14/12, puis 5/01.
**En attente du propriétaire** : « ok #185 » (soldes, avant le 20/12) ; réponse à #184 ; rapport bol à déposer sur la page pilote (aucun import jusqu'ici).
**Réponses au propriétaire** : rien (aucun nouveau commentaire ni aucune décision).
**Prochaine idée** : compter les clics des seuls visiteurs belges dans les métriques, pour corriger le taux de clic.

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
