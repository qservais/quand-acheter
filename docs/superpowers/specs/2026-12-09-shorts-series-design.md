# Séries de Shorts QuandAcheter : conception

Date : 9 décembre 2026. Statut : validé par l’utilisateur le 9 décembre 2026.

## Intention

Faire venir des gens sur quandacheter.com depuis YouTube Shorts. Les vidéos sont générées automatiquement chaque jour à partir de nos vraies données de prix, en motion design (HyperFrames). Pas de tournage, pas de voix.

Le hook des premières secondes accroche. La fin donne une raison d'aller sur le site : le prix du modèle exact, l'historique ou l'alerte gratuite.

Les liens ne sont pas cliquables dans les Shorts. La vidéo affiche donc une adresse courte à l'écran, et le titre reprend ce que les gens cherchent sur YouTube.

## Objectifs

- 3 séries reconnaissables, chacune avec un format fixe : on doit la reconnaître dès la première seconde.
- Chaque vidéo se termine sur une adresse courte lisible (`quandacheter.com/ps5`) et sur une promesse que seul le site tient.
- Titres calqués sur les recherches (« Quand acheter une PS5 ? »), pour être trouvés pendant des mois.

## Hors périmètre

- La comparaison Belgique / France : on n'a pas les prix français des mêmes produits.
- Le mazout et « Plus bas jamais vu » : pas retenus pour l'instant. L'ancien reel « baisses du jour » n'est plus publié.
- La voix off et la musique sous licence : chaque source audio demande l'accord de l'utilisateur.

## À ne jamais faire

- Inventer un chiffre. Le calendrier ne mesure rien par mois : pas de « −18 % en janvier ». On montre seulement les mois favorables connus, le prix du jour et le plus bas relevé.
- Mettre un « STOP » qui ment : le verdict vient de `verdictMois()`, rien d'autre.
- Accuser un magasin nommément : les chiffres du Black Friday restent agrégés.
- Plan fixe de plus de 0,4 s, diaporama de photos sur fond blanc.

## Séries (choisies par l'utilisateur)

### 1. « N'achète pas maintenant » / « Achète maintenant » : lundi, mercredi, vendredi

- **Sujet :** un des 42 sujets `/quand-acheter/<slug>/` (ps5, switch-2, iphone, tv-oled, airfryer-philips…). Rotation en évitant les sujets déjà publiés depuis moins de 60 jours (deja.json, clé `qa:<slug>`).
- **Verdict :** `verdictMois(meilleursMois)`. S'il est négatif : « N'achète pas ta PS5 en décembre. » S'il est positif : « C'est maintenant qu'il faut acheter ta Switch 2. »
- **Déroulé (12 à 15 s) :**
  - 0 à 1 s : le produit détouré arrive, un panneau STOP rouge (ou GO vert) claque dessus avec le texte du hook.
  - 1 à 6 s : la roue des 12 mois tourne ; les mois favorables s'allument ; elle s'arrête sur le prochain bon mois.
  - 6 à 10 s : le prix du jour face au plus bas relevé (compteur qui défile, prix barré qui se trace).
  - 10 à 13 s : carte de fin avec `quandacheter.com/ps5` et « Alerte gratuite quand le prix baisse ».
- **Titre :** « Quand acheter une PS5 ? Le bon mois en Belgique #Shorts ».

### 2. « Devine le prix » : mardi et jeudi

- **Sujet :** un produit en stock, avec photo, dont on connaît un plus bas relevé différent du prix du jour.
- **Déroulé (12 à 15 s) :**
  - 0 à 1 s : « Le plus bas de l'année pour cette Switch 2 ? »
  - 1 à 5 s : trois réponses A, B et C. La bonne est le plus bas relevé ; les deux autres sont décalées de 12 à 30 %, arrondies à l'euro, et jamais égales au prix du jour.
  - 5 à 8 s : compte à rebours 3, 2, 1.
  - 8 à 11 s : la bonne réponse s'allume et la courbe des prix se dessine.
  - 11 à 14 s : « Aujourd'hui : 499 € chez Bol », puis la carte de fin.
- **Commentaire épinglé :** « Ta réponse : A, B ou C ? »
- **Titre :** « Devine le prix le plus bas de la Switch 2 #Shorts ».

### 3. « Le Black Friday t'a eu » : ponctuel

- **Calendrier :** une vidéo maintenant, puis une version mise à jour vers le 28 décembre, avant les soldes du 3 janvier.
- **Données :** `bilans()` de `src/lib/black-friday.ts`, édition 2026 : 138 produits mesurés ; 66 moins chers que leur plus bas des 3 mois précédents ; 55 au même prix ; 17 plus chers ; 23 repassés sous leur prix Black Friday depuis.
- **Déroulé (12 à 16 s) :**
  - 0 à 1 s : « 1 produit sur 2 n'était PAS moins cher au Black Friday. »
  - 1 à 7 s : une grille de 138 cases qui virent au vert, au gris ou au rouge.
  - 7 à 11 s : « 23 sont encore moins chers aujourd'hui ».
  - Fin : `quandacheter.com/black-friday` et « Vérifie le tien ».

## Commun aux trois séries

- **Langage visuel :** motion design rouge, blanc et noir, en Hanken Grotesk.
  - Typographie cinétique, masques et volets.
  - Grille de 120 BPM, poussée de caméra continue, photos en cartes détourées.
  - Format 9:16, sur une durée de 12 à 16 s.
- **Adresses courtes :** une ligne `/ps5 /quand-acheter/ps5/ 301` par sujet dans `public/_redirects`, sans jamais masquer une page existante. `/black-friday/` existe déjà.
- **Publication :**
  - `reels.mjs` choisit la série du jour selon le jour de la semaine et écrit `reel.mp4`, `titre.txt`, `legende.txt` et `choix.json` (clés de déjà-vu) ;
  - `youtube.yml` envoie la vidéo sans changement ;
  - la légende contient l'adresse courte en texte.
- **Calendrier :** génération à 6 h 30 UTC du lundi au vendredi ; rien le week-end. « Black Friday » se lance à la main (`workflow_dispatch`, entrée `serie=black-friday`).
- **Visibilité :** les vidéos restent privées tant que le projet Google n'a pas passé l'audit de l'API YouTube.

## Laissé au constructeur

- Les animations exactes, à l'intérieur du langage visuel.
- Le calcul des fausses réponses, dans les bornes ci-dessus.
- L'ordre de rotation des sujets.
- Le comportement si aucune donnée ne convient ce jour-là : on passe à la série suivante, sinon on ne publie rien.
