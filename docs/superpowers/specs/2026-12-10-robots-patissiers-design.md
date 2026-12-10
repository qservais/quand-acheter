# Robots pâtissiers : rayon, gammes, guide et duels

Statut : validée par l’utilisateur le 10 décembre 2026.

## Intention

Des commissions commencent à arriver sur des Kenwood. Les Kenwood que le site suit sont surtout des robots pâtissiers. L'utilisateur veut un dispositif dédié à la cuisine, en deux temps :

1. les robots pâtissiers, tout de suite ;
2. un univers Cuisine autour, plus tard. Il aura sa propre conception.

Ce document couvre la première étape seulement.

Pourquoi les robots pâtissiers :
- ce sont des achats chers (300 à 900 €), réfléchis, qui se comparent beaucoup ;
- ils se vendent surtout au Black Friday et en fin d'année ;
- ce sont exactement les achats où l'historique des prix et « quand acheter » aident.

## Ce qui existe aujourd'hui

- **Un seul rayon « Robots de cuisine »** (`robots-cuisine`, 184 fiches) mélange tout : robots pâtissiers, robots chauffants (type Monsieur Cuisine) et robots multifonctions. Kenwood (37 fiches) et KitchenAid (38) y dominent, devant Bosch, Magimix, Smeg et Moulinex.
- **Sources** :
  - Vanden Borre, par trois listes dans `config/listes.mjs` ; l'une d'elles est déjà `robot-patissier` ;
  - bol, par la catégorie 10815 dans `config/bol-rayons/maison.mjs`.
- **Pages qui existent déjà** :
  - les pages marque (`/marque/kenwood/`, `/marque/kitchenaid/`) ;
  - les pages par gamme (`config/families.mjs`, une page « quand acheter » par gamme) ;
  - les guides (`src/lib/guides.ts` et `guides-data`) ;
  - les duels (`src/lib/versus.ts`). Ils ne se créent aujourd'hui qu'entre générations d'une même marque (Pro, Max, n et n-1).

## Objectifs

- **Un rayon à part** : « Robots pâtissiers », avec son icône, son conseil « quand acheter » et ses meilleurs mois. Il est présent dans le menu Maison et cuisine, et sur wanneerkopen.com.
- **Une page par gamme**, avec historique, prix du jour par marchand et meilleur moment :
  - Kenwood Chef (Chef, Chef XL, Titanium) ;
  - Kenwood Cooking Chef ;
  - KitchenAid Artisan ;
  - KitchenAid Classic ;
  - Bosch MUM ;
  - Smeg ;
  - Moulinex.

  Le découpage exact se règle sur les noms réellement suivis.
- **Un guide « Quel robot pâtissier choisir ? »** :
  - les critères : bol, puissance, mouvement planétaire, accessoires, bruit, garantie ;
  - quand acheter ;
  - un tableau des gammes avec leur prix du jour, tiré des fiches et jamais écrit à la main.
- **Des duels entre marques** :
  - Kenwood Chef XL ou KitchenAid Artisan ;
  - Kenwood Chef ou Bosch MUM ;
  - KitchenAid Artisan ou Smeg ;
  - Kenwood Cooking Chef ou KitchenAid Artisan.

  Chaque duel s'appuie sur les prix et l'historique réels.
- **Des liens dans les deux sens** : le rayon et les gammes renvoient au guide et aux duels. Les pages marque Kenwood et KitchenAid renvoient au rayon.

## Non-objectifs

- L'univers Cuisine complet (page Cuisine, présentation propre, usages). C'est la deuxième étape, avec sa propre conception.
- Les Shorts dédiés, proposés plus tard à la session cloud des Shorts.
- Le sélecteur à questions (budget, taille du bol, usage). Il n'a pas été retenu pour l'instant.

## Anti-objectifs

- Classer par commission. L'ordre reste celui du site : prix, baisse, popularité.
- Écrire un prix, une puissance ou une caractéristique qui ne vient pas des fiches ou d'une source citée.
- Désigner un « meilleur robot » sans raison mesurable. Le guide aide à choisir selon l'usage.
- Perdre des pages déjà publiées : les fiches qui changent de rayon gardent leur adresse produit, et l'ancien rayon reste en ligne.

## Contraintes

- La France (`/fr/`) suit les mêmes règles que les autres rayons : les marchands belges seulement là où la variante les montre.
- Les textes visibles sont traduits dans `nl/textes.json`. Le rayon a son adresse néerlandaise dans `config/adresses-nl.mjs`.
- Pas de construction complète sur le Mac. La vérification se fait en ligne, après publication.
- Les fiches sont créées tout de suite, par un passage manuel (`bol-rayons.yml`), sans attendre le relevé du jour.

## Approches considérées

1. **Rayon, gammes, guide et duels**, sur la mécanique existante. **Retenue** par l'utilisateur : beaucoup de pages utiles et trouvables, peu de code neuf.
2. Une page unique avec sélecteur à questions. Plus marquante, mais une seule page pour Google. Écartée pour l'instant.
3. Les deux. Écartée pour aller vite : le sélecteur pourra venir en tête du guide plus tard.

## Décidé

- Par l'utilisateur :
  - robots pâtissiers d'abord, univers Cuisine ensuite ;
  - construction en rayon, gammes, guide et duels.
- Mes choix :
  - adresse `robots-patissiers`. `robots-cuisine` garde les robots chauffants et multifonctions ;
  - les sources du nouveau rayon :
    - la liste Vanden Borre `robot-patissier`, retirée de `robots-cuisine` ;
    - la catégorie bol des robots pâtissiers, à trouver (bol.com/be/fr/l/…) ;
    - les marchands des flux (Coolblue…) par le classement par mots-clés ;
  - meilleurs mois : novembre et décembre, comme les robots de cuisine aujourd'hui ;
  - les duels entre marques passent par une petite liste écrite dans `versus.ts`, à côté des duels automatiques.

## Précisions (relecture)

Mes choix :

- **Duels entre gammes, pas entre références.** On cherche « Kenwood Chef ou KitchenAid Artisan », pas deux codes produit. Un duel compare deux gammes de `config/families.mjs` :
  - le prix le plus bas du jour de chaque gamme, avec son marchand ;
  - l'historique de ce plus bas ;
  - les mois les plus favorables.

  C'est un nouveau type de duel, à côté des duels automatiques entre références.
  - Adresse : `/comparer/<gamme-a>-ou-<gamme-b>/`.
  - « Kenwood Chef XL » n'est pas une gamme à part : il reste dans « Kenwood Chef ». Le premier duel devient donc « Kenwood Chef ou KitchenAid Artisan ».
- **Les robots pâtissiers chauffants vont dans `robots-patissiers`**, Cooking Chef compris : ce sont des robots sur socle avec un bol. `robots-cuisine` garde les robots chauffants multifonctions à cuve (type Monsieur Cuisine, Thermomix) et les robots multifonctions.
- **Les duels ne comparent que les prix**, comme aujourd'hui. Les caractéristiques n'apparaissent que dans le guide :
  - une courte ligne par gamme (capacité du bol, puissance) ;
  - chaque chiffre est tiré de la page du fabricant et cité en source ;
  - pas de tableau tenu référence par référence.

## Laissé au constructeur

- Le numéro de la catégorie bol, les exclusions d'accessoires, l'expression de classement et le prix plancher.
- Le découpage des gammes et leurs expressions.
- Le texte du guide, avec ses sources (pages des fabricants pour les caractéristiques).
- L'icône du rayon, dans le style de `config/icons.mjs`.
- La façon de déplacer les fiches déjà suivies, de `robots-cuisine` vers `robots-patissiers`, sans casser d'adresse.
