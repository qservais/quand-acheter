# Silo Galaxy S (17 décembre 2026)

Données : 104 fiches Galaxy S neuves suivies (smartphones, hors Z Fold/Flip et hors reconditionné), 11 modèles uniques (génération + ligne), générations S10, S22, S24, S25 et S26.
Tout est calculé à chaque publication par `src/lib/galaxy-s.ts` et affiché par `src/components/GalaxySilo.tsx`, sous le tableau « Prix par modèle » des pages famille.

## Schéma

```
/meilleur-moment-pour-acheter/smartphones/          (mère du rayon, autre silo : lien seulement)
└── /quand-acheter/samsung-galaxy-s/                mère du silo
    ├── /quand-acheter/samsung-galaxy-s26/          fille : génération S26 (S26 et S26+)
    │   └── /quand-acheter/samsung-galaxy-s26-ultra/  fille : S26 Ultra (même niveau dans le fil d'Ariane)
    ├── /quand-acheter/samsung-galaxy-s25/          fille : génération S25 (S25, Ultra, Edge ; FE exclu du tableau des fiches)
    └── /guides/galaxy-s26-ou-attendre-s27/         guide existant, angle inchangé (rumeurs S27 sourcées et datées)
```

Fil d'Ariane des filles : Accueil / Quand acheter / Smartphones / Samsung Galaxy S (visible et JSON-LD). Le bloc « Tout sur les Galaxy S » relie la mère, les filles indexées, le guide et la page du rayon. Le guide reçoit `familles` (S26, S26 Ultra, S25) : son tableau « Les gammes au prix d’aujourd’hui » renvoie vers les filles.

## Requête cible, donnée et visuel par URL

| URL | Requête cible (title, h1) | Donnée unique | Visuel | Index |
|---|---|---|---|---|
| /quand-acheter/samsung-galaxy-s/ | « quand acheter un Samsung Galaxy S » | Plus bas relevé de chaque version, toutes générations (18 lignes) ; baisse médiane du S25 depuis le premier prix du S26 dans nos données (−18 % sur 3 versions) ; premier prix connu par génération | Frise des générations par ligne (S, Ultra, FE) au même stockage ; écart S26 / S26+ / Ultra | oui si ≥ 2 générations en stock |
| /quand-acheter/samsung-galaxy-s26/ | « quand acheter le Galaxy S26 », « prix Galaxy S26 » | Baisse depuis le premier prix connu par version (médiane −19 % sur 7) ; écart S26 / S26+ / Ultra en 256 Go (+280 €, +350 €) ; S25 et S26 en 256 Go au même prix (701 / 699 €) | Frise, écart, tableaux baisse et plus bas | oui si ≥ 2 modèles |
| /quand-acheter/samsung-galaxy-s26-ultra/ | « quand acheter le Galaxy S26 Ultra », « prix Galaxy S26 Ultra » | Plus bas relevé par capacité (256 Go, 512 Go, 1 To) ; baisse depuis le premier prix connu ; S25 Ultra 256 Go 320 € moins cher | Frise Ultra, tableaux | oui si ≥ 2 capacités en stock |
| /quand-acheter/samsung-galaxy-s25/ | « quand acheter le Galaxy S25 », « prix Galaxy S25 » (page existante, 10 clics) | Baisse de chaque version entre son dernier prix connu avant le premier prix du S26 (7 mars 2026) et aujourd’hui (−27 %, −18 %, −3 %) ; écart S25 / Ultra ; S25 contre S26 au même stockage | Frise, tableaux | oui si ≥ 2 modèles |

Chiffres au 17 décembre 2026, recalculés chaque jour. Aucun title, h1 ou question de FAQ en double dans le silo ni avec les guides (contrôle scripté).

## Règles appliquées

- « Plus bas relevé » est toujours suivi de sa date et de « depuis le {premier prix connu} » ; les prix d'archive sont signalés « archive ». Jamais « plus bas des 30 jours ».
- État du prix du jour : « Suivi récent » sous 14 jours de relevés, « Prix stable » s'il n'a jamais bougé, « Au plus bas » seulement après un prix plus haut.
- Modèles uniques comptés par génération + ligne ; une ligne de tableau par génération, ligne et stockage (couleurs et magasins regroupés).
- Dates : seules les dates de premier prix connu (relevé ou archive) sont montrées, avec la mention « Ce n’est pas une date de sortie ». Aucun rythme Samsung affirmé : les premiers prix connus (S25 avril 2025, S26 mars 2026) dépendent des archives disponibles. Aucune rumeur sur ces pages ; le S27 reste traité par le guide.
- Tri : prix et génération, jamais la commission.
- Variante NL : familles traduites (`nl/textes-galaxy-s.json`) ; le bloc de données est réservé au français (pas encore traduit). Variante FR : bol absent, les chiffres se recalculent sur les fiches visibles en France (live()).

## Calendrier éditorial du rayon

- Chaque jour : chiffres recalculés à la publication (aucune action).
- Dès qu'une génération S27 apparaît dans les relevés : elle entre dans la frise ; créer la fille `samsung-galaxy-s27` (config/families.mjs + nl/textes-galaxy-s.json). La fille S26 bascule seule sur « Le Galaxy S26 depuis l’arrivée du S27 ».
- Janvier-mars 2027 : surveiller la baisse du S26 après l'arrivée du S27 dans les données ; mettre à jour le guide « Galaxy S26 ou S27 » (rumeurs datées, masquées après 120 jours).
- Quand une génération n'a plus de version en stock (S22, S10) : elle sort seule de la frise.
- Novembre (Black Friday) : comparer le plus bas de novembre au plus bas relevé ; un article ne se justifiera qu'avec un an de relevés quotidiens.

## Points à trancher

- La famille `samsung-galaxy` (Galaxy S, A et Z, regex `\bgalaxy (s|a|z)\b`) recoupe la mère ; laissée telle quelle (silo smartphones).
- Mois favorables du silo : mars (premier prix du S26 dans nos données) et novembre ; l'ancienne fiche S25 avait février, mars et novembre.
- Z Fold / Z Flip (44 fiches) et FE (19 fiches) : pas de fille, à décider (hors requête « Galaxy S » pour les Z).
- Nouvel article : aucun, les relevés quotidiens ne couvrent pas encore une arrivée de génération.
