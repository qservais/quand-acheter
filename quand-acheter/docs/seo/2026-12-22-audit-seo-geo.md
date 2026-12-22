# Audit SEO et GEO : pourquoi la recherche et le trafic ont baissé — 22 décembre 2026

Trois enquêtes menées le 22 décembre sur quandacheter.com, wanneerkopen.com et la variante France, plus un audit technique scripté. Les détails et les preuves sont dans les trois annexes du même dossier (`2026-12-22-annexe-*.md`). « Mesuré » : chiffre lu dans la Search Console, Cloudflare ou le site. « Supposé » : interprétation.

## En cinq lignes

1. **quandacheter.com n'a pas été déclassé.** Sur 7 jours, Google monte : 202 clics du 7 au 13/12, 294 du 14 au 20/12. La « baisse » est la retombée d'un pic de quatre jours (54 clics le 15/12), surtout en France et sur la page PS5.
2. **Les réponses IA de Google sont déjà le premier canal** : 38 % des clics (207 sur 544), presque tous français. Ce sont ces clics-là qui retombent, pas parce que l'IA les garde, mais parce que la page PS5 a perdu sa place.
3. **La chute du trafic total ne vient pas de Google** : les visites belges « directes » passent de 121 à 16 par jour, en grande partie des robots qui sont partis ; Google reste à 6-10 entrées belges par jour.
4. **wanneerkopen.com a été déclassé par la mise à jour anti-spam de Google des 8 et 9 décembre** (540 affichages par jour, puis 30) et n'a pas repris. Reprise réaliste : deux à quatre mois, à condition de réduire fortement les pages ouvertes.
5. **Technique : rien de cassé.** Score mesuré 85/100 sur les deux sites (technique 98, données structurées 100, pages 95). Les points faibles sont le contenu (66-69) et la préparation aux IA (62).

## Calendrier de Google (tableau de bord officiel)

| Mise à jour | Dates |
|---|---|
| December 2026 core update | 24 novembre → 18 décembre |
| December 2026 spam update | 8 décembre 8 h 29 → 9 décembre 12 h 45 (UTC) |
| January 2027 core update | depuis le 16 décembre 18 h, en cours |

Le site est né pendant une mise à jour de fond et en traverse une seconde : les positions vont encore bouger en janvier, dans un sens ou dans l'autre.

## quandacheter.com : ce qui a fait baisser les clics depuis le 15 décembre

| Cause | Part estimée des −36 clics (pic 13-16/12 contre 17-20/12) | Preuve | État |
|---|---|---|---|
| La demande de Noël retombe (PS5, Switch, iPad, « quand acheter ») | ≈ 40 % (supposé) | affichages −50 % à position égale sur ces recherches | rien à corriger ; les soldes prennent le relais le 2 janvier |
| Google sert aux Français les jumelles `/fr/quand-acheter/…`, et celle de la PS5 répond 404 depuis le 16/12 | ≈ 20 % (supposé) | page belge PS5 : 117 affichages le 15/12, 12 le 20/12 ; jumelle France : 53 affichages par jour, en 404 | **corrigé** (redirection 302 vers la page belge) |
| Clics perdus à position égale (iPad, tablettes) | ≈ 25 % (confiance faible) | iPad 9 → 1 clic, tablettes 5 → 0 | prix remis en tête des descriptions |
| Classement | < 10 % | position moyenne 11,5 → 9,7 : elle s'améliore | — |
| Indexation | 0 à 5 % | 32 pages d'entrée sur 34 indexées, canoniques justes | — |

Ce qui pèse à part : les recherches « soldes janvier 2027 belgique » gonflent les affichages (1 220 → 1 916) pour 1 ou 2 clics, ce qui fait baisser le taux de clic global sans rien retirer.

**La page PS5 se contredisait** : « mois favorable : décembre », puis « le moins cher en stock : 1 089 € chez bol », alors que DreamLand la vend 599,99 €. Corrigé le 22/12 (#467) : une offre de flux à prix stable n'était jamais jugée fiable.

**Rapport Pages de Google, lu le 22/12** : quandacheter.com 10 100 pages dans l'index, 21 716 « détectées, actuellement non indexées », 10 756 exclues par noindex ; wanneerkopen.com 7 720 dans l'index, 26 079 détectées non indexées, 3 045 en noindex. Sur les deux sites, Google met plus de 20 000 fiches en attente sans les lire.

**Exploration** (mesuré, 60 adresses inspectées) : Google repasse chaque jour sur une douzaine de pages fortes, mais 13 fiches sur 23 tirées au sort n'ont jamais été explorées, et aucune fiche Vanden Borre n'est indexée (0 sur 9). 40 000 adresses, c'est trop pour un domaine de trois semaines : seules 30 % des fiches échantillonnées sont dans l'index.

## Trafic total : où sont passées les visites

| Par jour | 14/12 | 17/12 | 20/12 |
|---|---|---|---|
| Visites belges | 140 | 113 | 24 |
| dont accès « direct » | 121 | 91 | 16 |
| dont Google | 6 | 6 | 7 |
| dont ChatGPT | 9 | 12 | 0 |
| Visites françaises | 181 | 71 | 44 |
| Clics vers les marchands | 145 | 73 | 26 |

- L'accès direct belge et les pics américains (3 435 visites le 15/12) sont en grande partie des robots (faux iPhone iOS 15.0). La PR #456, qui les retire du compteur, est toujours en brouillon : tant qu'elle n'est pas fusionnée, ni les visites ni les clics marchands ne se lisent.
- ChatGPT envoyait 9 à 13 visiteurs belges par jour jusqu'au 17/12, puis 0 à 3. Cause non trouvée : à vérifier dans Cloudflare (voir plus bas).
- Les adresses courtes des Shorts (`/iphone`, `/ps5`…) répondaient 404 ; corrigé le 22/12 (#471).
- Amazon masqué le 21/12 : −12 clics marchands par jour ; Amazon.fr est revenu le 22/12 (#469).

## wanneerkopen.com : déclassé le 9 décembre

- **Mesuré.** Chute dans la fenêtre exacte de la mise à jour anti-spam. Tous les gabarits le même jour. Les pages restent indexées mais reculent de 20 à 60 rangs. Google ne lit presque plus les fiches (1 sur 29 lue depuis le 15/12).
- **Écarté.** Doublon avec le site belge (0 canonique vers quandacheter.com sur 55 pages) ; action manuelle (onglet Actions manuelles lu le 22/12 : « Aucun problème détecté »).
- **Retenu (inférence).** Contenu traduit à grande échelle sans apport propre : 86 % des nombres d'une page néerlandaise sont ceux de sa jumelle française, et 9 fiches sur 10 n'ont qu'un prix plat chez un seul magasin.
- **Aggravant, corrigé depuis.** Du 9 au 20 décembre, les deux sites répondaient en `http://` sans redirection ; du français restait dans les pages (corrigé par #457) ; aucun lien Awin ne sortait (corrigé le 22/12, #466).
- **Le risque des jours qui viennent.** 13 812 fiches de plus passaient le seuil d'indexation entre le 23 et le 29 décembre, dont 54 % à prix jamais bougé.

**Plan de reprise**

1. N'ouvrir aux moteurs que les fiches utiles : prix qui a bougé et deux magasins en stock (environ 2 300 fiches au lieu de 11 300, et 25 000 prévues le 29/12). Branche `claude/nl-fiches-utiles`, décision du propriétaire.
2. Demander l'indexation de l'accueil et des 15 pages d'entrée dans la Search Console.
3. Fermer côté néerlandais les gabarits minces hors fiches : `/solden/<rayon>/` (103 à 225 mots) et `/selectie/`.
4. Faire relire par un néerlandophone les 20 pages d'entrée qui faisaient les clics, puis y ajouter un contenu que le site français n'a pas.
5. Redirection 301 à chaque changement d'adresse (9 des 569 adresses d'avant la chute sont en 404).
6. Ne plus rien ouvrir, mesurer chaque lundi. Signe de reprise : `/wanneer-kopen/` et `/gidsen/` sous la position 30 plusieurs jours de suite.

## GEO : être cité par les IA

| Point | Mesuré | État |
|---|---|---|
| Accès des robots d'IA | 24 agents × 5 gabarits : 200 partout ; tableau de bord Cloudflare lu le 22/12 : recherche, entraînement et agents sur « Allow » pour les deux domaines, AI Labyrinth et Bot fight mode éteints sur quandacheter.com | **vérifié** : aucun blocage |
| Contenu lisible sans JavaScript | oui, réponse dans les 1 000 premiers caractères | — |
| Poids des pages | 64 % de JSON de React, texte utile 2 à 7 % | à alléger |
| Données structurées | 100/100 sur 12 pages, FAQ visible = FAQ balisée | — |
| llms.txt | 100/100, mais servi sans jeu de caractères (accents cassés) | **corrigé** |
| Entité | éditeur anonyme, aucun profil lié, aucune mention du site ailleurs sur le web | `sameAs` et nom alternatif ajoutés ; identité de l'éditeur à décider |
| Bing (dont dépendent ChatGPT et Copilot) | IndexNow tourne chaque jour mais oubliait les guides | **corrigé** |
| Citations réelles | 0 sur 6 questions testées ; Test-Achats cité 5 fois | deux créneaux libres : « historique de prix Coolblue », « site pour suivre les prix en Belgique » |

## Corrigé le 22 décembre

| PR | Effet |
|---|---|
| #466 | wanneerkopen.com : les liens Awin et Daisycon reviennent |
| #467 | prix d'accroche justes (PS5 à 599,99 €), boutons magasin sur baisses, soldes et duels, `/soldes/` avec « janvier » et ses plus fortes baisses, fiche réordonnée |
| #468, #470, #471 | guides : chemin d'achat en haut, contenu fiabilisé, 14 fusions en 301, guide de décembre ouvert ; adresses courtes des Shorts réparées |
| #469 | Amazon.fr de retour |
| #472 | Vanden Borre : une fiche par produit (3 775 doublons), photos, plan du site sans doublon |
| cette PR | jumelles France fermées en 302 vers la page belge, entité, llms en UTF-8, guides dans IndexNow, version Markdown des guides annoncée, prix en tête des descriptions de rayon |

## Reste à faire, par gain attendu

1. **Décider la règle néerlandaise** (plan de reprise, point 1) avant la prochaine vague de fiches.
2. ~~Vérifier Cloudflare~~ : fait le 22/12, les robots d'IA sont autorisés sur les deux domaines. La disparition des visites venant de ChatGPT le 18/12 ne vient donc pas d'un blocage ; cause toujours inconnue.
3. ~~Actions manuelles~~ : vérifié le 22/12, « Aucun problème détecté » sur wanneerkopen.com. Reste à demander l'indexation de l'accueil et des pages d'entrée, à la main, dans la Search Console.
4. ~~Fusionner #456~~ : fait le 22/12 (robots hors du compteur de clics).
5. ~~Phrase-réponse en tête des pages « Quand acheter » et des rayons~~ : fait le 22/12 (date, prix le plus bas en stock et magasin, plus bas relevé ou connu, source ; précaution dite une seule fois par page).
6. **Identité de l'éditeur** : le propriétaire a choisi le 22/12 de ne rien changer aux mentions. Restent possibles sans nommer personne : la date de début des relevés dans la méthode, la chaîne YouTube en `sameAs`, la validation des deux domaines dans Bing Webmaster Tools.
7. **Moins de fiches à explorer côté français** : 41 % des fiches indexées ont un prix plat et un seul magasin, et la moitié n'a jamais été explorée. Ne rien fermer pendant la mise à jour de janvier ; ne pas en ouvrir de nouvelles ; plan du site des fiches à part pour lire leur couverture.
8. **Alléger les pages** (JSON de React) et découper `llms-full.txt` (10,6 Mo) par rayon.
9. **Deux pages à créer**, parce que personne ne les occupe : « historique de prix Coolblue » et « suivre les prix en Belgique ».
10. **Suivre chaque lundi** : clics sur 7 jours glissants, part des réponses IA, France contre Belgique, par gabarit.

## Mesurer l'effet sur les ventes

Base, clics vers les marchands du 15 au 21 décembre (robots compris) : 451 dont 410 payés. Zones : `liste` 212, `amazon` 117, `barre` 86, `quand` 14. Par site : quandacheter.com 350, wanneerkopen.com 101, tous vers bol.

**Premier contrôle, 22 décembre à 15 h 15** (base des clics, lecture seule) : 5 clics vers les marchands dans la journée (quandacheter.com : bol 2, Coolblue 1, Vanden Borre 1, tous depuis la liste des magasins d'une fiche ; wanneerkopen.com : bol 1, barre d'achat), contre 8 le 21 décembre. Aucun clic encore sur les nouvelles zones. À ce volume, rien ne se conclut en un jour : une fois les robots écartés, le site fait 5 à 10 clics marchands par jour. Le frein principal est le nombre de visites, pas le taux de clic.

Contrôles prévus le 29 décembre et le 5 janvier (inscrits dans `pilote/OBJECTIFS.md`) : nouvelles zones `baisses`, `soldes`, `comparer`, `guide` ; clics Awin depuis wanneerkopen.com (0 avant) ; clics Amazon.fr et Vanden Borre ; page PS5 en France ; `/soldes/` ; part des réponses IA.

Depuis le 22 décembre, le compteur écarte les robots (faux iPhone iOS 15.0, robots déclarés ; reprise de la PR #456). Les chiffres d'avant cette date les contiennent : la base ci-dessus est donc un maximum.

## Non vérifié

- Ce que Cloudflare fait aux vraies adresses des robots d'IA, et la cause de la chute de ChatGPT.
- Actions manuelles, statistiques d'exploration et rapport Pages (interface Search Console seulement).
- Présence dans Bing ; test de citations dans ChatGPT et Perplexity (l'outil demandait une formule payante).
- Vitesse de terrain (Core Web Vitals) : non mesurée par le script ; l'audit du matin donnait un LCP de 0,4 à 0,75 s en laboratoire.
