# Silo consoles (17 décembre 2026)

Code : `src/lib/consoles-silo.ts` (données), `src/components/ConsolesSilo.tsx` (blocs), `src/lib/facings/consoles.tsx` (bloc de la mère).
Tout est recalculé à chaque publication : aucun prix, aucune date ni année écrits dans le code.

## Schéma

```
/meilleur-moment-pour-acheter/consoles/        mère : « quand acheter une console »
 ├─ /quand-acheter/ps5/                         « quand acheter une PS5 »
 ├─ /quand-acheter/switch-2/                    « quand acheter une Switch 2 »
 ├─ /quand-acheter/nintendo-switch/             « quand acheter une Nintendo Switch » (Lite, OLED)
 └─ /quand-acheter/xbox-series/                 « quand acheter une Xbox Series » (noindex tant que les seuils ne passent pas)
Guides reliés : /guides/ps5-ou-attendre-ps6/ (angle « PS5 ou attendre la PS6 »), pack-console-ou-seule, console-edition-numerique,
switch-oled-ou-switch-2, switch-2-acheter-maintenant-ou-attendre, console-portable-pc.
```

Pas de page PS5 Pro : 2 fiches seulement (une Coolblue en rupture, une Bol). Elle reste une ligne de la page PS5.

## Cannibalisation « quand acheter une ps5 »

- La fille `/quand-acheter/ps5/` garde la requête (title, h1, FAQ « Quel est le meilleur moment pour acheter une PS5 ? »).
- La mère reste générique (title « Quand acheter une console ? », FAQ sur « une console ») et pointe vers la fille avec l’ancre « Quand acheter une PS5 » dans son tableau du haut.
- Le guide PS6 ne pose plus « Quand la PS5 devient-elle moins chère ? » (même intention que la fille) mais « Faut-il attendre la PS6 pour acheter une PS5 ? » ; ses pastilles « Par budget et par modèle » mènent aux filles indexées.

## Règles de données

- Chaque fiche du rayon est rangée : console seule, pack (jeu, abonnement ou contenu nommé dans le titre : « + » entouré d’espaces, « inclut », « Pack Mario Kart… »), pack au contenu non précisé (« Pack Nintendo », « Pack Sony… » : écarté des comparaisons) ou autre article (lecteur Portal, manette, casque, PC rangé là). Au 17 décembre : 76 fiches, 38 consoles et 14 packs différents, 3 packs flous, 17 autres articles. Les 212 fiches « Switch 2 » du site sont à 200 des jeux (rayon jeux-video) : seules les 10 du rayon consoles comptent.
- Modèles comptés une fois (lib/variantes, uniques). Prix : meilleure offre en stock, en neuf, tous magasins (lib/offers, best). Une offre plus de 1,5 fois au-dessus de la moins chère de sa version est écartée et signalée.
- Familles corrigées : `ps5` attrape maintenant « PlayStation 5, Édition… » (virgule après le 5) ; `nintendo-switch` n’attrape plus les Switch 2 ni « … + 3 mois de Nintendo Switch Online ».
- Une fille est indexée (et dans le plan du site) avec au moins 3 consoles ou packs différents en stock et une fiche relevée depuis 14 jours (`filleOk`). Xbox Series : 4 fiches Bol relevées depuis 7 jours au plus, donc noindex.

## Donnée et visuel par page

| Page | Requête | Donnée unique | Visuel | Index |
|---|---|---|---|---|
| Mère consoles | quand acheter une console | prix du jour de chaque console, seule et en pack ; inventaire du rayon ; prix relevés les 29 et 30 novembre 2026 chez Coolblue (le Black Friday lui-même n’a pas été relevé) contre dernier relevé | tableau par console, chiffres clés, tableau BF | oui |
| PS5 | quand acheter une PS5 | pack contre console seule par version (numérique, lecteur, Pro) ; PS5 Pro en rupture chez les magasins suivis : dernier prix connu, pas de comparaison sur l’offre isolée d’un vendeur tiers | tableau, courbe 60 jours de la PS5 Slim numérique chez Coolblue, jours relevés fin novembre en fond (rupture signalée) | oui |
| Switch 2 | quand acheter une Switch 2 | pack moins cher que la console seule ; trois modèles relevés au BF et aujourd’hui | tableau, tableau BF, courbe 60 jours | oui |
| Nintendo Switch | quand acheter une Nintendo Switch | Lite / OLED / Switch, seule ou en pack ; écart OLED / Lite | tableau, courbe | oui |
| Xbox Series | quand acheter une Xbox Series | Series X / S chez le même magasin | tableau, courbe | non (seuils) |

Fin novembre contre aujourd’hui : la page écrit les jours et magasins réellement relevés (calculés) ; pourcentages à partir de 20 modèles (`BF_MIN`, même seuil que lib/black-friday), des nombres en dessous. Garde-fou des prix : une offre en stock plus de 1,5 fois au-dessus du prix le plus bas de sa version (en stock ou dernier prix relevé en rupture) est écartée ; une version sans offre saine affiche « en rupture, dernier prix connu ». Les écarts entre versions ne comparent que des éditions standard et des offres fiables (fiche relevée 14 jours ou deux magasins), d’abord chez un même magasin.

## Calendrier éditorial du rayon

- Jusqu’au 31 janvier 2027 : soldes d’hiver (2-31 janvier) ; relire chaque semaine le tableau « depuis le Black Friday » de la mère, et ouvrir Xbox Series dès que `filleOk` passe.
- Février-mars 2027 : vérifier que les relevés quotidiens (débutés fin novembre 2026) couvrent 30 jours partout, ce qui remplace les « plus bas relevé depuis le … ».
- Dès 3 fiches PS5 Pro suivies : créer la fille `ps5-pro` (entrée de config/families.mjs, version déjà reconnue).
- Rumeurs PS6 et nouvelles consoles : seulement dans les guides, libellées « rumeur, non confirmé », source et date, retirées après 120 jours.
- Novembre 2027 : Black Friday le 26, Cyber Monday le 29 ; la mesure des consoles portera alors sur une édition entière de relevés quotidiens, ce qui permettra un guide « Les consoles baissent-elles vraiment au Black Friday ? » si au moins 20 modèles sont mesurés.
