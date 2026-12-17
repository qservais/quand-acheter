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
    ├── /guides/galaxy-s26-ou-attendre-s27/         guide existant, angle inchangé (rumeurs S27 sourcées et datées)
    └── /quand-acheter/samsung-galaxy/              sœur : Galaxy Z Fold et Z Flip (lien)
```

Fil d'Ariane des filles : Accueil / Quand acheter / Smartphones / Samsung Galaxy S (visible et JSON-LD). Le bloc « Tout sur les Galaxy S » relie la mère, les filles indexées, la sœur Z Fold / Z Flip, le guide et la page du rayon. Le guide reçoit `familles` (S26, S26 Ultra, S25) : son tableau « Les gammes au prix d’aujourd’hui » renvoie vers les filles.

## Requête cible, donnée et visuel par URL

Chiffres au 17 décembre 2026 après la relecture (fiches fiables seulement), recalculés chaque jour.

| URL | Requête cible (title, h1) | Donnée unique | Visuel | Index |
|---|---|---|---|---|
| /quand-acheter/samsung-galaxy-s/ | « quand acheter un Samsung Galaxy S » | plus bas relevé de chaque version, toutes générations ; premier prix connu par génération (relevés et archives) | frise de toutes les lignées, écart S26 / S26+ / Ultra au même stockage | oui si ≥ 2 générations en stock |
| /quand-acheter/samsung-galaxy-s26/ | « quand acheter le Galaxy S26 », « prix Galaxy S26 » (lignes S et S+) | S26 et S26+ depuis leurs premiers mois (hausse médiane de 4 % sur 3 versions) ; écart S26 / S26+ en 256 Go ; S25 et S26 en 256 Go à 8 € près | frise S25-S26, tableaux | oui si ≥ 2 versions en stock |
| /quand-acheter/samsung-galaxy-s26-ultra/ | « quand acheter le Galaxy S26 Ultra », « prix Galaxy S26 Ultra » | plus bas relevé par capacité (256 Go, 512 Go, 1 To) ; baisse médiane de 4 % depuis ses premiers mois | tableaux (pas de frise : aucun S25 Ultra fiable) | oui si ≥ 2 versions en stock |
| /quand-acheter/samsung-galaxy-s25/ | « quand acheter le Galaxy S25 », « prix Galaxy S25 » (page existante, 10 clics ; S, S+, Edge et Ultra, FE exclu) | par version, plus bas connu dans les 120 jours avant le premier prix du S26 (7 mars 2026, archive) contre le prix du jour : 128 Go −21 %, 256 Go −17 % (2 versions : pas de médiane) | frise S25-S26, tableaux | oui si ≥ 2 versions en stock |
| /quand-acheter/samsung-galaxy/ (sœur, URL inchangée) | « quand acheter un Galaxy Z Fold ou Z Flip » | tableau de la page famille (44 fiches Z Fold / Z Flip) | courbes et tableau du gabarit | oui |

Aucun title, h1 ou question de FAQ en double sur le site ni avec les guides (contrôle scripté).

## Règles appliquées

- Fiches fiables seulement : une fiche relevée moins de 7 jours (offre isolée, souvent un vendeur tiers de bol) ne produit ni prix, ni plus bas, ni écart, ni pourcentage. Le prix est celui de la fiche elle-même, jamais une offre d'un autre magasin posée sur la fiche (offers.ts, own: false). Le prix d'accroche du title est plus strict : fiches suivies depuis au moins 14 jours (known). Ainsi le S10 à 399,99 €, le S22 à 244 €, le S25 Ultra à 729 € et le S26 Ultra 512 Go à 1 188 € (offre bol posée sur une fiche Coolblue) sont écartés.
- « Plus bas relevé » est toujours suivi de sa date et de « depuis le {premier prix connu} » ; les prix d'archive sont signalés « archive ». Jamais « plus bas des 30 jours ».
- Baisse : seulement S, S+ et Ultra (FE et Edge exclus) ; la référence est le plus bas connu de la fenêtre, pas son dernier point ; médiane seulement avec 3 versions, écrite « Hausse » quand les prix ont monté.
- État du prix du jour : « Suivi récent » sous 14 jours, « Prix stable » s'il n'a jamais bougé, « Au plus bas » seulement après un prix plus haut.
- Mois : aucun mois favorable affiché sur le silo ni sur la sœur (liste des mois, verdict, rappel, question « Faut-il acheter en … ? » et phrase de la description masqués). Les relevés et archives ne montrent aucun mois régulièrement moins cher : pour le S25 256 Go, 699 € en janvier, 850 € en février, 889 € en mars, 749 € en avril, et rien en novembre. Le champ `months` vaut [11] pour les rappels et les fiches produit (à revoir).
- Dates : seules les dates de premier prix connu (relevés et archives) sont montrées, avec « Ce n’est pas une date de sortie ». Aucun rythme Samsung affirmé ; aucune rumeur sur ces pages (le S27 reste dans le guide).
- Chaque fille montre sa propre frise (ses lignes, sa génération et ses voisines) ; la mère montre l'ensemble.
- Variante NL : familles traduites (`nl/textes-galaxy-s.json`) ; le bloc de données est réservé au français. Variante FR : bol absent, les chiffres se recalculent sur les fiches visibles en France.

## Calendrier éditorial du rayon

- Chaque jour : chiffres recalculés à la publication (aucune action).
- Dès qu'une génération S27 apparaît dans les relevés : elle entre dans la frise ; créer la fille `samsung-galaxy-s27` (config/families.mjs + nl/textes-galaxy-s.json). La fille S26 bascule seule sur « Le Galaxy S26 depuis l’arrivée du S27 ».
- Janvier-mars 2027 : surveiller la baisse du S26 après l'arrivée du S27 dans les données ; mettre à jour le guide « Galaxy S26 ou S27 » (rumeurs datées, masquées après 120 jours).
- Quand une génération n'a plus de version en stock (S22, S10) : elle sort seule de la frise.
- Novembre (Black Friday) : comparer le plus bas de novembre au plus bas relevé ; un article ne se justifiera qu'avec un an de relevés quotidiens.

## Points à trancher

- La famille `samsung-galaxy` ne contenait aucun Galaxy S (ses 44 fiches sont des Z Fold / Z Flip) : recadrée sur les Z Fold et Z Flip, URL inchangée, liée comme sœur depuis le silo.
- Une seule règle de prix par page : le bloc et le prix d'accroche utilisent les mêmes fiches (au moins 7 jours de relevés et 14 jours entre premier et dernier prix connu). Si le gabarit montre en stock un prix plus bas (fiche récente, offre d'un autre magasin), le title et la description ne donnent pas de « dès … » : c'est le cas des 5 pages au 17 décembre 2026.
- FE (19 fiches) : pas de fille ; il reste dans la mère.
- Nouvel article : aucun, les relevés quotidiens ne couvrent pas encore une arrivée de génération.
