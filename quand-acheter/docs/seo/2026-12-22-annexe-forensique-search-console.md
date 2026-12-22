# Enquête : pourquoi les clics Google de quandacheter.com baissent depuis le 15 décembre

22 décembre 2026. Lecture seule : aucun fichier du dépôt modifié, aucun commit.

**Sources.** Search Console (propriété `sc-domain:quandacheter.com`, interrogée ce matin, jours pleins jusqu'au 20/12 ; 21 et 22/12 ignorés) ; inspection d'URL de Google sur 60 adresses ; site en ligne lu ce matin (≈ 60 requêtes, agent « Mozilla/5.0 audit ») ; PR et commits du dépôt `qservais/quand-acheter` ; `pilote/metriques/*.json` et `*.usage.json` ; `pilote/JOURNAL.md`.

**« Mesuré »** = lu dans ces sources. **« Supposé »** = déduction.

Fenêtres : **A** = 10–14/12, **B** = 16–20/12 (5 jours) ; **C** = 13–16/12 (le pic), **D** = 17–20/12 (4 jours).

---

## (a) Verdict

1. **Sur une semaine, Google ne baisse pas.** Mesuré : 202 clics du 7 au 13/12, 294 du 14 au 20/12 (+46 %) ; A → B : 175 → 197. Ce qui baisse, c'est l'écart entre un pic de quatre jours (C : 186 clics, 46,5 par jour, record de 54 le 15/12) et les quatre jours suivants (D : 150, 37,5 par jour). À jours de semaine égaux (jeudi–dimanche), 132 clics du 10 au 13/12 et 150 du 17 au 20/12. L'écart C → D (−36 clics) vaut environ deux fois le bruit normal de ces volumes.
2. **La perte est concentrée** (mesuré) : France −38 clics (Belgique +6) ; ordinateur −26 (téléphone −11) ; pages `/quand-acheter/` belges −28 sur −36 ; résultats IA de Google (AI Overviews, AI Mode) −24, résultats classiques −12.
3. **Causes, en part estimée de ces −36 clics (supposé)** : demande de Noël qui retombe sur les consoles et les cadeaux ≈ 40 % (confiance moyenne) ; Google sert désormais aux Français les jumelles `/fr/quand-acheter/…`, qui cliquent deux fois moins, et celle de la PS5 est en 404 ≈ 20 % (confiance moyenne) ; perte de CTR à position égale sur iPad et tablettes ≈ 25 % (confiance faible, petits nombres) ; classement < 10 % ; indexation ≈ 0 à 5 %.
4. **Le CTR global (1,91 % → 1,45 %) est tiré vers le bas pour un quart par la dilution** : les recherches « soldes … 2027 belgique » passent de 1 220 à 1 916 affichages pour 1 ou 2 clics. Les trois quarts restants sont de vrais clics en moins (points 2 et 3).
5. **La chute du trafic total n'est pas Google** (mesuré) : visites belges 140 le 14/12 → 24 le 20/12, dont accès « direct » 121 → 16 et ChatGPT 9 → 0 ; Google reste à 6–10 entrées belges par jour. Le pilote attribue le pic « direct » à des robots (#456, brouillon).

---

## (b) Les chiffres

### 1. Où part le clic

**Par jour (mesuré)**

| Jour | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Clics | 36 | 28 | 26 | 42 | 43 | 54 | 47 | 30 | 44 | 40 | 36 |
| Affichages | 1 901 | 2 041 | 2 426 | 2 363 | 2 576 | 2 438 | 2 374 | 2 335 | 2 635 | 2 650 | 2 760 |
| dont clics IA | 17 | 11 | 14 | 16 | 18 | 24 | 14 | 8 | 14 | 14 | 12 |
| France, clics | 26 | 19 | 19 | 33 | 32 | 41 | 31 | 17 | 31 | 25 | 26 |
| France sur ordinateur, clics | 11 | 5 | 5 | 7 | 10 | 16 | 13 | 1 | 6 | 6 | 5 |
| Belgique, clics | 7 | 2 | 6 | 2 | 6 | 7 | 6 | 6 | 7 | 8 | 6 |

**Par gabarit (mesuré ; clics / affichages)**

| Gabarit | A 10–14 | B 16–20 | C 13–16 | D 17–20 | Écart C → D | Lecture |
|---|---|---|---|---|---|---|
| `/quand-acheter/` (Belgique) | 47 / 1 497 | 34 / 968 | 55 / 1 264 | 27 / 743 | **−28** | affichages −41 %, position 6,9 → 7,5, CTR 4,4 % → 3,6 % |
| `/meilleur-moment-pour-acheter/` (Belgique) | 39 / 1 399 | 41 / 1 798 | 38 / 1 515 | 29 / 1 332 | −9 | tablettes −5, machines à café −3 |
| `/produit/` | 35 / 2 635 | 61 / 4 211 | 50 / 3 081 | 44 / 3 399 | −6 | dans le bruit ; en hausse de A à B |
| `/soldes/` | 8 / 1 324 | 9 / 3 238 | 10 / 1 263 | 6 / 2 969 | −4 | affichages ×2,4, CTR 0,8 % → 0,2 % |
| `/fr/` (tout) | 26 / 1 828 | 28 / 1 491 | 23 / 1 267 | 22 / 1 179 | −1 | stable |
| `/guides/` | 4 / 304 | 15 / 599 | 3 / 281 | 15 / 493 | **+12** | guide TV du CES : 12 clics |
| `/comparer/` | 3 / 481 | 3 / 465 | 3 / 570 | 2 / 330 | −1 | |
| `/meilleur/` | 7 / 1 099 | 0 / 240 | 3 / 377 | 0 / 180 | −3 | affichages −78 % de A à B |
| `/magasin/` | 1 / 504 | 0 / 8 | 0 / 80 | 0 / 8 | 0 | affichages tombés à zéro le 15/12 |
| `/marque/` | 0 / 220 | 0 / 125 | 0 / 134 | 0 / 98 | 0 | |
| `/selection/` | 1 / 54 | 0 / 8 | 0 / 1 | 0 / 8 | 0 | |
| Accueil | 2 / 11 | 6 / 24 | 2 / 19 | 4 / 13 | +2 | |
| Somme | 173 (sur 175) | 197 | 187 (sur 186) | 149 (sur 150) | | |

Les affichages par page ne s'additionnent pas exactement au total de la propriété (Google compte une fois par recherche).

**Par pays (mesuré ; clics / affichages / CTR)**

| Pays | A | B | C | D |
|---|---|---|---|---|
| France | 129 / 6 323 / 2,0 % | 130 / 6 857 / 1,9 % | 137 / 5 711 / 2,4 % | 99 / 5 465 / 1,8 % |
| Belgique | 23 / 3 200 / 0,7 % | 33 / 4 081 / 0,8 % | 21 / 2 376 / 0,9 % | 27 / 3 483 / 0,8 % |
| Canada | 6 | 12 | 6 / 207 | 8 / 237 |
| Suisse | 5 | 3 | 7 / 141 | 2 / 84 |

Position France : 10,4 – 10,6 – 9,7 – 8,8 (C) puis 11,2 – 12,8 – 11,2 – 9,5 (D). France sur ordinateur : 46 clics pour 2 116 affichages (C), 18 pour 2 112 (D), position ≈ 12,7 → ≈ 17,6.

**Par appareil (mesuré ; clics / affichages)**

| Appareil | A | B | C | D |
|---|---|---|---|---|
| Téléphone | 107 / 7 089 | 131 / 8 155 | 114 / 6 041 | 103 / 6 732 |
| Ordinateur | 63 / 4 005 | 55 / 4 340 | 64 / 3 496 | 38 / 3 432 |
| Tablette | 5 | 11 | 8 / 214 | 9 / 216 |

Le pic C contient lundi, mardi et mercredi ; D contient samedi et dimanche. Une partie de l'écart sur ordinateur peut venir de là (supposé : trois semaines de données ne suffisent pas à mesurer un rythme de semaine).

**Par type de résultat (mesuré).** Seul type renvoyé : « extraits de produits ». C : 58 clics / 2 626 affichages (2,2 %, position 12,3). D : 30 / 2 727 (1,1 %, position 13,9). Par jour : 13, 12, 16, 17 puis 6, 10, 9, 5. Dans C, 11 de ces clics venaient de pages `/quand-acheter/` (Switch 2 : 6, PS5 : 3, Roborock : 2) ; dans D, 1. Les fiches avec extrait passent d'environ 44 à 29 clics alors que le gabarit `/produit/` entier passe de 50 à 44.

**Les 15 pages qui perdent le plus, de C à D (mesuré ; clics / affichages / position)**

| Page | C | D | Nature de la perte |
|---|---|---|---|
| `/quand-acheter/ps5/` | 17 / 358 / ≈ 5,0 | 7 / 82 / ≈ 7,1 | **affichages −77 %** ; CTR 4,7 % → 8,5 %. Le 15/12 seul : 12 clics. Dès le 16/12, Google montre `/fr/quand-acheter/ps5/` aux Français (voir 5) |
| `/quand-acheter/ipad/` | 9 / 135 / ≈ 5,8 | 1 / 92 / ≈ 6,0 | **CTR à position égale** : 6,7 % → 1,1 % |
| `/meilleur-moment-pour-acheter/tablettes/` | 5 / 83 / 5,3 | 0 / 82 / 3,8 | **CTR à meilleure position** ; clics IA 4 → 0 |
| `/quand-acheter/switch-2/` | 7 / 113 / ≈ 4,8 | 4 / 61 / ≈ 4,1 | demande : affichages −46 %, CTR inchangé (6,2 % → 6,6 %) |
| `/quand-acheter/iphone/` | 4 / 157 / ≈ 7,4 | 1 / 73 / ≈ 7,1 | demande : affichages −54 % |
| `/meilleur-moment-pour-acheter/machines-a-cafe/` | 3 / 26 / 3,2 | moins de 20 affichages | demande |
| `/quand-acheter/tv-lg/` | 3 / ≥ 46 | 0 / ≥ 16 | affichages ; jumelle `/fr/` : 22 affichages, 2 clics |
| `/quand-acheter/tv-sony/` | 3 / ≥ 32 | 0 / ≥ 8 | affichages |
| `/quand-acheter/samsung-galaxy-s25/` | 4 / 63 / ≈ 4,2 | 2 / 45 / ≈ 5,1 | affichages −29 % |
| `/meilleur-moment-pour-acheter/refrigerateurs/` | 2 / 53 / 5,5 | 0 / 60 / 8,8 | **position** |
| `/soldes/televiseurs/` | 3 / 79 / 14,2 | 1 / 77 / 18,9 | **position** |
| `/soldes/consoles/` | 2 / 20 / 5,5 | moins de 20 affichages | demande |
| `/meilleur-moment-pour-acheter/televiseurs/` | 2 / 279 / 21,2 | 0 / 193 / 20,8 | affichages −31 % |
| `/quand-acheter/tv-samsung/` | 2 / ≥ 20 | 0 | affichages |
| `/quand-acheter/xbox-series/` | 1 / 56 / ≈ 5,7 | sous 8 affichages par jour | passée en `noindex` le 17/12 (#449) |

Pour mémoire, `/soldes/` : 3 / 1 056 / 9,0 → 2 / 739 / 9,4, pendant que `/soldes/dates/` (créée le 16/12, #442) apparaît avec 3 / 1 908 / 9,2.

Pages qui gagnent : `/guides/tv-attendre-ces-nouveaux-modeles/` 0 → 12 clics (142 affichages, position 6,8) ; `/fr/meilleur-moment-pour-acheter/televiseurs/` 3 → 6 ; parfums 0 → 3 ; `/guides/ipad-air-11-ou-13-pouces/` 1 → 3 ; consoles, smartphones, stockage 0 → 2 chacun.

Les mêmes pages « Quand acheter » de A à B : PS5 8 / 432 → 8 / 129 ; iPad 11 / 156 → 3 / 118 ; iPhone 3 / 185 → 2 / 104 ; Switch 2 3 / 105 → 5 / 84 ; Galaxy S25 4 / 73 → 2 / 55.

**Requêtes (mesuré).** Google ne nomme la requête que pour 25 clics sur 186 (C) et 24 sur 150 (D). Le reste est anonymisé ou vient des résultats IA, sans requête. Un classement de 20 requêtes perdantes n'a donc pas de sens statistique : toutes sont à 1 clic. Celles qui avaient un clic en C et n'en ont plus en D :

| Requête | C (clics / affichages / position) | D |
|---|---|---|
| quand acheter une ps5 | 1 / 8 / 2,8 | absente |
| quand acheter la ps5 | 1 / 8 / 4,9 | 0 / 2 / 3,5 |
| playstation 5 | 1 / 6 / 3,8 | 0 / 3 / 4,3 |
| la ps5 va t elle baisser pour noel | 1 / 1 / 2 | absente |
| nouvelle playstation ; prix xbox et ps5 ; ps5 carrefour ; ps5 reconditionné pas cher ; ps5 restock date | 1 clic chacune | absentes |
| ipad 2027 prix | 1 / 10 / 5,5 | 0 / 12 / 6,5 |
| chicfurn | 1 / 12 / 9,3 | 0 / 9 / 10,4 |
| soldes d'hiver 2027 belgique | 1 / 6 / 9,0 | 0 / 14 / 8,4 |
| tv sony bravia 2027 ; lg 2027 ; gps 2027 ; les solde de janvier ; jbl sb 595 mk2 ; greenwoods litiere | 1 clic chacune | absentes |
| codes-barres 8720389051920, 8721103144973, 6942600438880, 5702018060407 | 1 clic chacun | absents |

Stables : « quand acheter » 2 clics dans chaque fenêtre (position 2,2 puis 2,3) ; « quand acheter la switch 2 » 1 et 1. Neuf des 25 clics nommés de C portaient sur la PS5 ; 2 sur 24 en D.

**Limite de mesure.** Dès qu'on croise la page avec le pays ou l'appareil, la Search Console ne rend plus que 16 des 137 clics français et 11 des 64 clics sur ordinateur. Je n'ai donc pas de tableau « page × France » fiable ; le lien entre France, ordinateur et pages « Quand acheter » est une déduction des totaux.

### 2. Saisonnalité : la demande ou la part de clic ?

**Mesuré, requêtes nommées (affichages par jour)**

| Requêtes contenant | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | C → D | Position | Clics C → D |
|---|---|---|---|---|---|---|---|---|---|---|---|
| « ps5 » | 35 | 26 | 35 | 27 | 12 | 28 | 14 | 13 | 123 → 67 (−46 %) | 3,3–7,0 puis 5,6–10,1 | 7 → 2 |
| « quand acheter » | 23 | 31 | 11 | 40 | 22 | 15 | 9 | 7 | 105 → 53 (−50 %) | 4,3–6,0 puis 4,1–8,3 | 5 → 4 |
| « meilleur moment » | 19 | 19 | 5 | 14 | 12 | 19 | 6 | 2 | 57 → 39 | 6,4–8,1 puis 3,7–7,5 | 0 → 0 |
| « black friday » | 28 | 86 | 51 | 41 | 45 | 59 | 69 | 32 | 206 → 205 | 23–31 | 0 → 0 |
| « solde » | 333 | 392 | 263 | 232 | 319 | 414 | 474 | 709 | 1 220 → 1 916 (+57 %) | 12,8–19,3 puis 11,2–16,5 | 2 → 1 |

- La demande « quand acheter » et « ps5 » est divisée par deux en quatre jours, à position à peu près tenue. La part de clic ne baisse pas (« quand acheter » : 4,8 % → 7,5 %). C'est une perte de demande.
- Affichages IA de la page PS5, version belge plus version France : 228 (C) → 96 (D), −58 %, alors que les affichages IA du site entier ne baissent que de 8 %.
- « black friday » ne pèse rien en clics (0) : aucun effet.

**Supposé.** La chute correspond à la fin des achats de Noël (dernières livraisons autour du 18–20/12). Elle touche les consoles, les tablettes, les téléphones et les machines à café. Les recherches datées « 2027 » sur les téléviseurs (CES) prennent le relais : le guide TV fait 12 clics en D.

### 3. Dilution du CTR

**Mesuré.**
- CTR global : 186 / 9 751 = 1,91 % (C) → 150 / 10 380 = 1,45 % (D).
- Affichages en plus venant de requêtes sans clic : « solde… » +696 ; requêtes parasites du type « 216767 euros » +176 (119 → 295, 1 clic en tout). Total +872, alors que les affichages totaux ne montent que de 629.
- Hors ces deux familles : 184 clics / 8 412 affichages = 2,19 % (C) → 148 / 8 169 = 1,81 % (D).
- Si D avait eu autant d'affichages « soldes » et parasites que C, son CTR serait de 150 / 9 508 = 1,58 %. La dilution explique donc 0,13 point sur 0,46, soit 28 % de la baisse du CTR.
- Périmètre constant, requêtes nommées présentes dans les deux fenêtres avec au moins 9 affichages : 21 requêtes, 765 affichages et 2 clics (C) → 1 000 affichages et 0 clic (D). Ce périmètre ne porte presque aucun clic et ne permet pas de conclure.
- Périmètre constant par page : c'est le tableau des 15 pages ci-dessus. Les pages présentes dans les deux fenêtres perdent des clics soit par les affichages (PS5, iPhone, Switch 2), soit par le CTR (iPad, tablettes).
- À l'inverse, des affichages de faible intention ont disparu : `/magasin/` passe de 184 affichages le 11/12 à 2 le 15/12 (« ikea belgique » : `/magasin/ikea/` avait 232 affichages du 8 au 12/12) ; `/meilleur/` de 282 le 12/12 à 31 le 20/12. La position moyenne du site s'améliore surtout par ce changement de mélange, pas par un gain de rang.

**Supposé.** Google a cessé de classer le site sur des noms de magasins et sur des recherches « meilleur + rayon » où il était en page 3 ou 4. C'est une perte de classement, mais sur des affichages qui ne rapportaient presque rien (8 clics en 5 jours en A, 0 en B).

### 4. Résultats IA de Google (AI Overviews, AI Mode)

**Mesuré** (`scope: generativeAi`, sans position ni requête).

| Jour | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Clics IA | 7 | 6 | 14 | 13 | 17 | 11 | 14 | 16 | 18 | 24 | 14 | 8 | 14 | 14 | 12 |
| Affichages IA | 144 | 167 | 206 | 268 | 268 | 327 | 382 | 438 | 448 | 510 | 510 | 456 | 461 | 407 | 426 |

- Du 29/11 au 20/12 : 207 clics IA sur 544, soit **38 % des clics Google du site**.
- C → D : clics IA 72 → 48 (−24) ; affichages 1 906 → 1 750 (−8 %) ; CTR 3,8 % → 2,7 %. Clics hors IA : 114 → 102 (−12).
- Par pays : France 59 → 35 clics (1 456 → 1 213 affichages) ; Belgique 6 → 6 (242 → 324) ; Canada 3 → 5.
- Par appareil : ordinateur 22 → 8 ; téléphone 46 → 37.
- Par page (clics / affichages) : PS5 11 / 210 → 2 / 49 ; tablettes 4 / 40 → 0 / 65 ; iPhone 4 / 28 → 1 / 20 ; Switch 2 4 / 56 → 3 / 35 ; machines à café 2 / 13 → sous 10 affichages ; `/fr/quand-acheter/ps5/` 1 / 18 → 0 / 47 ; `/soldes/` 1 / 136 → 1 / 83 ; `/soldes/dates/` 0 → 2 / 139.

**Lecture.** Les affichages IA n'augmentent pas pendant la baisse : ils plafonnent depuis le 15/12. Rien ne montre que les réponses IA « prennent » des clics au site. C'est l'inverse : elles en fournissent plus du tiers, presque tous français, et ce sont ces clics-là qui retombent, d'abord sur la PS5.

### 5. Chronologie du site et pages touchées

**Mesuré (heures UTC, dates de fusion des PR).**

| Date | Changement | Effet lisible dans la Search Console |
|---|---|---|
| 10/12 22:56–23:30 | Titres des rayons « Quand acheter … ? Meilleur moment en 2027 » ; rayons France « pas cher : bons plans… » ; fiches avec « soldes » dans le titre (`<nom> : <prix> chez <magasin>, soldes et historique`) | aucun effet négatif : `/produit/` monte de 35 à 61 clics de A à B |
| 11/12 12:56–17:15 | #361 titres ; #364 hreflang ; #371 « Soldes <rayon> <année> » et « <Marque> : prix, promos et soldes en Belgique » | — |
| 11/12 21:09 | hreflang réciproques entre les trois sites (`fr-BE` ↔ `fr-FR`) | prépare la bascule du 16/12 |
| 9 → 15/12 | Ouverture des fiches : 8 623 fiches vues pour la première fois le 7/12, 11 977 les 11 et 12/12 ; avec la règle des 3 relevés, le nombre de fiches indexables passe d'environ 8 000 à environ 35 000 (supposé, d'après `firstSeen`) | `/produit/` : 387 affichages le 10/12, 982 le 18/12 |
| 12/12 23:50 | #393 hreflang `nl` au lieu de `nl-BE` | Pays-Bas : 2 clics (C), 5 (D) ; sans effet |
| 13/12 14:28 et 17:19 | #397 « <Marque> Belgique : prix, promos et soldes », « Meilleur … entre a et b € (Belgique) : prix du jour » ; #398 titre de `/soldes/` | Google n'a pas revu ces pages depuis (dernière exploration : `/meilleur/aspirateurs-balais-pas-cher/` 10/12, `/marque/ikea/` 7/12, `/magasin/ikea/` 8/12). La chute de leurs affichages (dès le 12–13/12) ne vient donc pas de ces titres |
| 15/12 21:34 | #434 retrait de Vanden Borre ; 22:45 le Worker traite lui-même les adresses sans fichier ; 16/12 06:26 #435 redirections | aucune fiche Vanden Borre parmi les fiches cliquées des deux fenêtres ; `/magasin/vanden-borre/` : 84 affichages du 8 au 12/12, 0 clic |
| 15 → 16/12 | Google indexe `/fr/quand-acheter/ps5/` (exploration du 15/12 09:19) et la sert aux Français | PS5 belge : 117 affichages le 15/12, 47 le 16, 21 le 17. PS5 France : 6, puis 53, 58, 44, 49, 53 |
| 16/12 18:33 | #442 silo soldes : `/soldes/dates/`, `/soldes/periode-d-attente/`… | `/soldes/dates/` prend 1 908 affichages en D ; `/soldes/` en perd 317 |
| 16/12 22:21 → 17/12 08:40 | Panne de publication (#444 puis #450) ; site en ligne, ancienne version | 17/12 : 30 clics, 1 seul clic français sur ordinateur pour 551 affichages. Coïncidence non expliquée |
| 17/12 12:46 | **#449 silos « Quand acheter »** : seuils d'indexation (`src/lib/indexee.ts`), prix d'accroche « fiable » (`src/lib/prix-fiable.ts`), description qui commence par « Mois habituellement favorables … (repère habituel, pas encore mesuré par nos relevés) » | `/quand-acheter/xbox-series/` en `noindex` ; `/fr/quand-acheter/ps5/` et `/fr/quand-acheter/xbox-series/` en 404 ; iPad : 9 clics (C) → 1 (D) |
| 21/12 14:07 | #464 retour de Vanden Borre (2 665 fiches au plan du site ce matin) | trop tôt |
| 22/12 08:25 | #467 : titre de `/soldes/` avec « (2-31 janvier) », descriptions « Quand acheter » avec le prix en tête | trop tôt |

Bascule Cloudflare Pages → Workers : `worker/index.js` existe au moins depuis le 11/12 ; je n'ai pas trouvé la date exacte de la bascule. Les 60 adresses inspectées ont toutes un état de récupération « réussi » : pas de trace d'erreur d'hébergement côté Google.

**La bascule vers les jumelles France (mesuré).**
- `/fr/quand-acheter/…` : ≈ 76 affichages et 2 clics en C, ≈ 335 affichages et 6 clics en D (PS5 204, iPad 32, TV LG 22, Galaxy S25 18, TV Samsung 17…).
- Les deux variantes ensemble : 1 340 affichages et 57 clics (C) → 1 078 et 33 (D). CTR 4,25 % → 3,06 %.
- CTR en D : pages belges 27 / 743 = 3,6 % ; jumelles France 6 / 335 = 1,8 %.
- `/fr/quand-acheter/ps5/` répond **404** ce matin. L'index de Google la donne encore « Envoyée et indexée », dernière exploration le 15/12. Elle a reçu 204 affichages en position ≈ 6 du 17 au 20/12 et 3 clics le 18/12. La page belge ne déclare plus de `hreflang fr-FR` pour la PS5, ce qui est cohérent, mais Google ne l'a pas encore pris en compte.
- Le correctif existe dans le dossier local (`worker/index.js`, lignes 46-47 : renvoi 301 de `/fr/quand-acheter/<famille>/` sans fichier vers la page belge). Il n'est ni sur `main` ni en ligne (vérifié sur `main` par `gh api` et par `curl`).
- Titres comparés ce matin :

| Page | Titre | Description |
|---|---|---|
| `/quand-acheter/ipad/` | Quand acheter un iPad en 2027 ? Meilleur moment, **dès 539 €** | Prix du 22 déc. dès 539 €, 4 au plus bas après une baisse. Mois habituellement favorables… |
| `/fr/quand-acheter/ipad/` | Quand acheter un iPad en 2027 ? Meilleur moment pour acheter | Mois habituellement favorables pour acheter un iPad : juillet, août et novembre (repère habituel, pas encore mesuré par nos relevés). Courbe de prix de chaque modèle. |
| `/quand-acheter/switch-2/` | … Meilleur moment, **dès 469 €** | Prix du 22 déc. dès 469 €, 3 au plus bas… |
| `/fr/quand-acheter/switch-2/` | … Meilleur moment pour acheter | même phrase sans prix |
| `/quand-acheter/tv-lg/` | … Meilleur moment, **dès 234,50 €** | Prix du 22 déc. dès 234,50 €… |
| `/fr/quand-acheter/tv-lg/` | … Meilleur moment pour acheter | même phrase sans prix |
| `/quand-acheter/ps5/` | Quand acheter une PS5 en 2027 ? Meilleur moment pour acheter | Mois habituellement favorables pour acheter une PS5 : novembre et décembre (repère habituel, pas encore mesuré par nos relevés). Courbe de prix de chaque modèle. |

  Les trois jumelles France lues n'ont de prix ni dans le titre ni dans la description. La page PS5 belge non plus.

**Titre et description des pages perdantes : ont-ils changé du 10 au 21/12 ?**

| Page | Changement | Source |
|---|---|---|
| `/quand-acheter/ps5/` | Oui, le 17/12 (#449). Avant : description « Meilleur moment pour acheter une PS5 : novembre et décembre. Prix du <jour> dès <prix>… » et titre « … Meilleur moment, dès <prix> » dès qu'une offre neuve était en stock. Depuis : le prix doit être « fiable » (en stock, vu dans les 2 jours, 3 relevés). Aujourd'hui aucun prix. La fiche Coolblue « PlayStation 5 Slim Disc Edition » n'est plus relevée depuis le 11/12 et est en `noindex` | diff #449, `page.tsx` ligne 76 et 81 ; lecture en ligne. Le prix exact d'avant n'est pas vérifié (supposé) |
| `/quand-acheter/ipad/`, `switch-2`, `iphone`, `tv-lg`, `tv-sony`, `roborock` | Description : oui, le 17/12 (la parenthèse « repère habituel… » passe devant le prix), puis le 22/12 (#467, le prix repasse devant). Titre : même forme, « dès <prix> » toujours présent | diff #449 ; lecture en ligne |
| `/quand-acheter/samsung-galaxy-s25/`, `samsung-galaxy` | Oui, le 17/12 : plus de mois, plus de prix. « Prix des Samsung Galaxy S25 relevés chaque jour. Courbe de prix de chaque modèle. » | diff #449 (`sansMois`) ; lecture en ligne |
| `/quand-acheter/xbox-series/` | `noindex` depuis le 17/12 | lecture en ligne ; Google : encore indexée, exploration du 16/12 |
| `/meilleur-moment-pour-acheter/tablettes/`, `machines-a-cafe`, `refrigerateurs`, `televiseurs` | Titre : le 10/12 (« Quand acheter une tablette ? Meilleur moment en 2027 »). Description : le 17/12 (#449, calcul du premier prix et du « au plus bas ») ; elle commence par « Mois habituellement favorables … (repère habituel, pas encore mesuré) » et le prix arrive après 160 signes | commit du 10/12 ; diff #449 ; lecture en ligne. Google a revu tablettes le 13/12 seulement : il n'a pas encore la description du 17/12 |
| `/soldes/` | Oui : 11/12 (#361), 13/12 (#397, #398), 16/12 (#442), 22/12 (#467) | diffs |
| `/soldes/televiseurs/`, `/soldes/consoles/` | Oui, le 11/12 (#371 : « Soldes téléviseurs 2027 : les prix à viser en Belgique »). Google a exploré `/soldes/televiseurs/` le 10/12 : il affiche encore l'ancien titre | diff #371 ; inspection |
| `/quand-acheter/tv-samsung/` | Comme les autres familles TV | diff #449 |

### 6. Indexation (60 adresses inspectées)

**Mesuré.**

| Groupe | Inspectées | Indexées | Détail |
|---|---|---|---|
| Pages hors fiches (accueil, « Quand acheter », rayons, soldes, guides, magasins, marques, `/fr/`) | 34 | 32 | 2 inconnues de Google : `/fr/quand-acheter/switch-2/` (en ligne, 200, liée par hreflang) et `/fr/quand-acheter/xbox-series/` (404) |
| Fiches tirées au hasard du plan du site | 14 | 7 (50 %) | 4 inconnues de Google, 2 « Détectée, actuellement non indexée », 1 « Exclue par noindex » sur une exploration du 13/12 (la fiche est indexable aujourd'hui) |
| Fiches Vanden Borre (magasin de la fiche aujourd'hui) | 9 | **0** | 3 inconnues, 4 « Détectée, actuellement non indexée », 2 « Exclue par noindex » sur une exploration du 1/12 |
| Anciennes fiches Vanden Borre passées à bol, même adresse (dont `krups-f4720057-2117674`) | 4 | 1 | 2 inconnues, 1 détectée |
| Fiches cliquées (PS5 Slim, ASUS ROG Rapture, iPad 2025) | 3 | 3 | la fiche PS5 Slim est en `noindex` en ligne (plus relevée depuis le 11/12) ; Google l'a encore, exploration du 14/12 |

Deux fiches Vanden Borre et deux anciennes fiches Vanden Borre faisaient partie du tirage au hasard : l'échantillon de fiches compte 23 adresses distinctes, **7 indexées (30 %)**, 13 jamais explorées.

- Aucun cas « Explorée, actuellement non indexée ». Aucun doublon. Canonique choisi par Google identique au canonique déclaré sur toutes les adresses explorées.
- Dernière exploration des 32 pages hors fiches indexées : 12 entre le 19 et le 22/12 (PS5, iPad, iPhone, `/soldes/`, accueil…) ; 10 entre le 15 et le 18/12 ; 10 le 13/12 ou avant (`/quand-acheter/switch-2/` 11/12, tablettes 13/12, téléviseurs 8/12, consoles 9/12, `/soldes/televiseurs/` 10/12, `/magasin/ikea/` 8/12, `/marque/ikea/` 7/12).
- Plan du site ce matin : 40 466 adresses, dont 39 123 fiches ; 10 279 fiches portent une date de modification du 21 ou du 22/12.

**Lecture.** Google passe tous les jours ou tous les deux jours sur une douzaine de pages fortes, mais un tiers des pages hors fiches n'a pas été revu depuis 9 à 15 jours, et plus de la moitié des fiches échantillonnées n'a jamais été explorée. L'inspection est une photo : elle ne dit pas si l'exploration ralentit (supposé : elle est simplement insuffisante pour 40 000 adresses sur un domaine de trois semaines). Les fiches Vanden Borre n'étaient pour ainsi dire pas indexées : leur retrait du 15/12 et leur retour du 21/12 n'ont pas pu peser sur les clics.

### 7. Trafic hors Google (`pilote/metriques`)

**Mesuré** (Cloudflare Web Analytics, les trois sites ensemble).

| Jour | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21 |
|---|---|---|---|---|---|---|---|---|---|
| Visites, total | 675 | 560 | 3 769 | 489 | 232 | 291 | 140 | 907 | 103 |
| États-Unis | 97 | 184 | 3 435 | 124 | 7 | 148 | 29 | 824 | 52 |
| France | 206 | 181 | 174 | 169 | 71 | 66 | 57 | 44 | 18 |
| Belgique | 114 | 140 | 119 | 107 | 113 | 63 | 42 | 24 | 12 |
| Belgique, accès direct | 104 | 121 | 96 | 85 | 91 | 53 | 24 | 16 | 10 |
| Belgique, Google | 1 | 6 | 6 | 8 | 6 | 7 | 10 | 7 | 0 |
| Belgique, ChatGPT | 6 | 9 | 13 | 12 | 12 | 2 | 3 | 0 | 1 |
| Clics vers les marchands | 125 | 145 | 146 | 140 | 73 | 32 | 26 | 26 | 8 |
| Clics Google France (Search Console) | 33 | 32 | 41 | 31 | 17 | 31 | 25 | 26 | — |

- Belgique : −116 visites par jour du 14 au 20/12, dont −105 en accès direct et −9 depuis ChatGPT. Google : +1.
- France : 169 visites le 16/12, 71 le 17/12. Google n'apportait que 31 à 41 clics français par jour : les trois quarts des visites françaises du 13 au 16/12 ne venaient pas de Google. Leur source n'est pas connue : le compteur du site range toutes les entrées en « directe » depuis son premier relevé (8/12).
- États-Unis : pics de 3 435 (15/12) et 824 (20/12) visites, que le pilote attribue à des robots (#456).
- Le masquage d'Amazon le 21/12 (#462) explique la chute des clics marchands ce jour-là (12 clics Amazon sur 26 la veille), pas celle des visites.
- ChatGPT : 12 entrées belges par jour du 15 au 17/12, 0 à 3 depuis le 18/12. Ce matin, la page PS5 et `robots.txt` répondent 200 aux agents `ChatGPT-User`, `OAI-SearchBot` et `Googlebot` (depuis mon poste).

**Lecture.** La baisse du trafic total vient de l'accès direct (robots pour une part que seule #456 pourra chiffrer) et, en second, de ChatGPT. Google n'y est pour presque rien en Belgique. En France, Google baisse de 38 clics sur quatre jours, quand les visites françaises non-Google passent d'environ 150 à environ 35 par jour.

---

## (c) Actions, par gain attendu

### 1. Mettre en ligne le renvoi des jumelles France fermées vers la page belge
- **Visé** : `/fr/quand-acheter/ps5/` et `/fr/quand-acheter/xbox-series/` (404 aujourd'hui).
- **Preuve** : 204 affichages en position ≈ 6 du 17 au 20/12 sur la PS5 France, 3 clics arrivés sur une page introuvable ; Google la croit encore indexée (exploration du 15/12). La page PS5 belge faisait 17 clics en quatre jours avec 358 affichages.
- **Changement** : fusionner et publier le correctif déjà écrit dans le dossier local, `worker/index.js` lignes 46-47 (301 de `/fr/quand-acheter/<famille>/` sans fichier vers `/quand-acheter/<famille>/`).
- **Gain supposé** : 2 à 4 clics par jour tant que Google garde l'adresse, puis retour des affichages français sur la page belge.
- **À surveiller** : `curl -I` rend 301 ; dans la Search Console, affichages de `/fr/quand-acheter/ps5/` vers 0 et affichages de `/quand-acheter/ps5/` au-dessus de 60 par jour sous dix jours.

### 2. Décider quelle page répond aux recherches « soldes janvier 2027 belgique »
- **Visé** : `/soldes/` et `/soldes/dates/`.
- **Preuve** : 2 969 affichages en quatre jours sur `/soldes/…`, 6 clics, position 9 à 10 ; 1 155 affichages le seul 20/12, en hausse chaque jour. Depuis le 16/12 les deux pages se partagent les mêmes recherches (`/soldes/dates/` 1 908 affichages, `/soldes/` 739). C'est le seul gisement belge, et la Belgique est le trafic qui paie.
- **Changement** : `src/app/soldes/dates/page.tsx`, titre aujourd'hui « Calendrier des soldes 2027 et 2028 en Belgique : début et fin » (ni « janvier » ni « hiver », alors que « solde janvier 2027 belgique » fait 183 affichages). Lui donner les mots des recherches de dates (« Soldes d'hiver 2027 en Belgique : du 2 au 31 janvier ») et laisser à `/soldes/` les baisses du jour (titre déjà revu ce matin par #467) ; lien visible de l'une à l'autre en tête de page.
- **Gain supposé** : à position 9, passer de 0,2 % à 1 % de CTR donnerait 5 à 6 clics belges par jour au volume du 20/12 ; davantage si une des deux pages gagne des rangs une fois la concurrence interne levée.
- **À surveiller** : le 24/12 (contrôle déjà prévu) et le 2/01, clics et position par page sur les requêtes contenant « solde ».

### 3. Rendre un prix au titre de la page PS5
- **Visé** : `/quand-acheter/ps5/`, première page du site (17 clics en C).
- **Preuve** : titre et description sans aucun prix ce matin, alors que l'audit de ce matin lit sur la même page « PlayStation 5, Édition Digital 499,99 € DreamLand ».
- **Changement** : `src/app/quand-acheter/[slug]/page.tsx` ligne 76 (`accroche`) et `src/lib/prix-fiable.ts` ligne 21 (`offreFiable`, `releves`) : vérifier pourquoi l'offre DreamLand du flux n'est pas « fiable », et appliquer le correctif du constat 2 de l'audit (une offre DreamLand, Coolblue ou LG en direct n'est pas une annonce isolée). Vérifier `france/patchs.mjs` ligne 117, qui patche cette même ligne.
- **Gain supposé** : faible en volume ces jours-ci (la demande PS5 est retombée), mais la page redevient cohérente avant les soldes.
- **À surveiller** : titre en ligne avec « dès … » ; CTR de la page au-dessus de 5 %.

### 4. Donner un contenu chiffré aux titres des jumelles France sans prix
- **Visé** : `/fr/quand-acheter/<famille>/` (335 affichages en quatre jours, en hausse).
- **Preuve** : CTR 1,8 % contre 3,6 % pour les pages belges sur la même période ; les trois jumelles lues ont le titre générique « … Meilleur moment pour acheter » et une description sans prix.
- **Changement** : dans `generateMetadata` (`src/app/quand-acheter/[slug]/page.tsx` lignes 76 à 87, variante produite par `france/patchs.mjs` lignes 115 à 127), quand `min` vaut 0, remplacer la fin générique du titre par un fait que la page montre (nombre de modèles suivis, mois favorables), et mettre ce fait en tête de description. Ne pas afficher un prix belge sur la variante France.
- **Gain supposé** : 1 à 2 clics par jour au volume actuel ; plus si Google continue de basculer les Français vers `/fr/`.
- **À surveiller** : CTR du groupe `/fr/quand-acheter/` (filtre de page) sur 7 jours, avant et après.

### 5. Remettre le prix en tête des descriptions de rayon
- **Visé** : `/meilleur-moment-pour-acheter/<rayon>/` (29 clics en D, deuxième gabarit).
- **Preuve** : tablettes 5 clics (C) → 0 (D) en position 5,3 puis 3,8 ; les quatre descriptions lues commencent par « Mois habituellement favorables … (repère habituel, pas encore mesuré) » et le prix arrive après 160 signes. #467 a fait ce changement ce matin pour « Quand acheter », pas pour les rayons.
- **Changement** : `src/app/meilleur-moment-pour-acheter/[cat]/page.tsx`, fonction de description : nombre de modèles en stock et premier prix d'abord, mois ensuite.
- **Gain supposé** : incertain (petits nombres) ; sans risque.
- **À surveiller** : CTR de tablettes, machines à café, réfrigérateurs sur 14 jours. Google n'ayant revu tablettes que le 13/12, l'effet ne se lira qu'après sa prochaine exploration.

### 6. Juger la recherche sur 7 jours glissants, avec la part IA et la série par gabarit
- **Visé** : `pilote/metriques.mjs` et le journal.
- **Preuve** : l'alerte vient d'un pic de quatre jours ; sur 7 jours le site monte de 46 %. 38 % des clics viennent des résultats IA et 70 % de France : ce sont les deux séries qui bougent, et le pilote ne les relève pas. L'export actuel garde 60 pages et 250 requêtes sur 28 jours, ce qui ne permet aucune comparaison de fenêtres.
- **Changement** : ajouter au relevé quotidien les clics et affichages par jour pour : total, `scope: generativeAi`, France, Belgique, et un filtre de page par gabarit (`/quand-acheter/`, `/meilleur-moment-pour-acheter/`, `/produit/`, `/soldes/`, `/fr/`). Comparer 7 jours à 7 jours.
- **Gain** : pas de clic, mais plus de fausse alerte ni de vraie baisse cachée par les affichages « soldes ».
- **À surveiller** : le bilan du lundi cite ces séries.

### 7. Alléger ce que Google doit explorer
- **Visé** : `src/app/sitemap.ts` et les fiches.
- **Preuve** : 13 fiches sur 23 jamais explorées, 0 fiche Vanden Borre indexée sur 9, 10 pages fortes sur 32 non revues depuis 9 à 15 jours, 10 279 fiches marquées modifiées en deux jours.
- **Changement** : sortir les fiches dans un second plan du site (l'audit de ce matin le propose déjà pour une autre raison) afin que les ≈ 1 300 pages qui font 70 % des clics aient le leur ; ne pas ouvrir de nouvelles fiches minces avant le contrôle du 8/01.
- **Gain supposé** : modeste et lent ; les fiches font environ 30 % des clics.
- **À surveiller** : réinspecter les 23 mêmes fiches le 5/01 (part indexée, dates d'exploration) ; dernière exploration de `/quand-acheter/switch-2/` et de tablettes.

### 8. Trouver la source des visites françaises et belges « directes », et la chute de ChatGPT
- **Visé** : compteur d'usage (provenance) et #456.
- **Preuve** : visites belges directes 121 → 16 ; visites françaises non-Google ≈ 150 → ≈ 35 par jour ; ChatGPT 12 → 0–3 depuis le 18/12 ; toutes les entrées du compteur sont rangées en « directe ».
- **Changement** : fusionner #456 (robots) puis corriger la lecture du référent dans le compteur, pour séparer Google, ChatGPT, direct et robots.
- **Gain** : savoir si la chute « directe » est un artefact (robots) ou des visiteurs perdus.
- **À surveiller** : au premier relevé après #456, la part de robots dans les visites du 13 au 16/12.

---

## (d) Ce que je n'ai pas pu vérifier

- **Croisements page × pays et page × appareil** : la Search Console ne rend que 12 à 17 % des clics dans ces croisements. La localisation « France, ordinateur, pages Quand acheter » vient du rapprochement de trois totaux, pas d'une ligne de données.
- **Requêtes** : 85 % des clics n'ont pas de requête (anonymisées ou IA). Impossible de dire sur quelles recherches françaises les clics IA sont partis.
- **Les jours après le 20/12** : données incomplètes. Lundi 21 à mercredi 23/12 diront si le creux de D tient au week-end.
- **Le titre exact de la page PS5 avant le 17/12** : reconstitué d'après le code, pas vu en ligne.
- **La date de fermeture de `/fr/quand-acheter/ps5/`** : déduite de #449 (17/12 12:46) ; je ne l'ai vue en 404 que ce matin.
- **La date de la bascule Pages → Workers** et son éventuel effet : non datée ; aucune erreur de récupération dans les 60 inspections.
- **Le creux du 17/12** (1 clic français sur ordinateur pour 551 affichages, pendant la panne de publication) : coïncidence constatée, cause non établie.
- **La baisse du CTR des « extraits de produits »** (2,2 % → 1,1 %, affichages stables) : constatée, non expliquée. Les données structurées des fiches lues sont valides selon l'inspection.
- **Le rapport « Pages » de la Search Console** (totaux indexés, raisons d'exclusion à l'échelle du site) : non accessible par l'outil. Les 30 à 50 % de fiches indexées sont un échantillon de 14 à 23 adresses, pas une mesure du site.
- **La nature des visites « directes »** françaises et américaines : robots ou visiteurs, seule #456 le dira.
- **Positions réelles dans Google ce matin** et présence dans les AI Overviews requête par requête : aucun outil payant utilisé.
- **wanneerkopen.com** : hors périmètre.

Fichiers de travail : `(dossier de travail)/` (`fetch.py`, `live/`, `sitemap.xml`, `pr449.diff`, `commits-src.txt`).
