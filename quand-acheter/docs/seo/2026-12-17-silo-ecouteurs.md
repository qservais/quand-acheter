# Silo « écouteurs et casques » (17 décembre 2026)

Code : `src/lib/ecouteurs-silo.ts` (données), `src/components/EcouteursSilo.tsx` (blocs), filles dans `config/families.mjs`.
Tout est recalculé à chaque publication ; aucune date ni aucun prix écrit en dur.

## Schéma

```
/meilleur-moment-pour-acheter/ecouteurs-casques/   (mère : « quand acheter des écouteurs / un casque »)
├── /quand-acheter/airpods/            ─┐
│   ├── /quand-acheter/airpods-pro/     │ lien vers /quand-acheter/apple/ (autre silo) s'il est publié
│   └── /quand-acheter/airpods-max/    ─┘
├── /quand-acheter/casque-sony/
├── /quand-acheter/bose/  (couvre aussi les enceintes Bose)
│   └── /quand-acheter/bose-quietcomfort/
├── /quand-acheter/galaxy-buds/
├── /quand-acheter/ecouteurs-jbl/   (≠ /quand-acheter/jbl/, enceintes)
├── /quand-acheter/casque-sennheiser/
├── /quand-acheter/soundcore/
└── /guides/ecouteurs-generation-precedente/  (article)
```

Fil d'Ariane des filles : Accueil / Quand acheter / Écouteurs & casques. Sœurs liées par « Voir aussi » (même rayon) ; la mère les liste sous « Par modèle ».

## Requête cible, donnée et visuel par URL

| URL | Requête cible | Donnée propre | Visuel |
|---|---|---|---|
| mère | quand acheter des écouteurs / un casque | modèles uniques en stock ; génération d'avant moins chère (n cas sur N) ; prix du Cyber Monday contre aujourd'hui, même fiche | chiffres clés + frise des générations (une lignée par fille) |
| airpods | quand acheter des AirPods | AirPods 3 → 4 → 5, Pro 2 → 3, Max → Max 2 au prix du jour | frise |
| airpods-pro | quand acheter des AirPods Pro | Pro 2 contre Pro 3 (aujourd'hui, la Pro 2 coûte plus cher) | frise |
| airpods-max | quand acheter des AirPods Max | Max contre Max 2 | frise |
| casque-sony | quand acheter un casque Sony | WH-1000XM4 → XM5 → XM6, WF-1000XM5 → XM6 | frise |
| bose | quand acheter un produit Bose | QC Ultra Headphones 1re → 2e gén., QC Headphones 1re → 2e gén. | frise |
| bose-quietcomfort | quand acheter un Bose QuietComfort | mêmes lignées, gamme QuietComfort seule | frise |
| galaxy-buds | quand acheter des Galaxy Buds | Buds3 → Buds4, Buds3 Pro → Buds4 Pro | frise |
| ecouteurs-jbl | quand acheter des écouteurs JBL | 6 lignées Live et Endurance | frise |
| casque-sennheiser | quand acheter un casque Sennheiser | Momentum 4 → 5, Momentum True Wireless 4 → 5 | frise |
| soundcore | quand acheter des écouteurs Soundcore | 3 lignées + Cyber Monday contre aujourd'hui (19 modèles) | chiffres + frise |
| guide | la génération d'avant est-elle moins chère ? | bilan de toutes les lignées, plus grand écart | chiffres + frise complète |

Chaque génération : l'offre en stock la moins chère (tous magasins), son plus bas connu et sa date ; pour la plus récente, son premier prix connu sur le site
(relevé ou archive), jamais une date de sortie. Aucune rumeur publiée.

## Règles de publication

- Fille ouverte aux moteurs (`filleOk`) : au moins 3 modèles uniques en stock, ou une lignée de deux générations en stock. Sinon noindex et hors plan du site.
- « Cyber Monday contre aujourd'hui » : seulement à partir de 8 modèles (16 sur la mère). Les relevés quotidiens du rayon commencent le 29 novembre 2026,
  après le Black Friday : l'effet du Black Friday lui-même n'est pas mesuré, la page le dit.
- Article créé seulement avec au moins 4 lignées comparables, dont une où l'ancienne génération n'est pas moins chère (sa réponse « pas toujours » doit rester vraie).
- wanneerkopen.com : les 7 nouvelles familles et l'article sont absents (FAMILLES_FR, GUIDES_FR, nl/patchs.mjs), sans hreflang. Variante France : seuils recalculés sans bol.

## Calendrier éditorial du rayon

| Quand | Quoi |
|---|---|
| Janvier 2027 (soldes) | relire la mère : « Cyber Monday contre aujourd'hui » devient « avant / pendant les soldes » si l'écart se creuse |
| Fin février 2027 | les relevés quotidiens dépassent 90 jours : ajouter « plus bas des 30 jours » (fenêtre ≥ 25 jours) sur les filles |
| Juillet 2027 (Prime Day, soldes d'été) | mesurer la baisse de juillet par fille, ajouter le chiffre si au moins 8 modèles comparés |
| Septembre 2027 (nouveaux AirPods possibles) | vérifier qu'une nouvelle génération apparue dans les relevés entre dans DEFS (regex) |
| Black Friday 2027 | premier vrai bilan Black Friday du rayon (prix d'avant relevés chaque jour) : bloc sur la mère et, si ≥ 8 modèles, sur les filles |
| À tout moment | une nouvelle gamme numérotée suivie (Sony XM7, Buds5…) : une ligne dans DEFS |

## Points ouverts

- AirPods Pro et AirPods Max : 4 « modèles » comptés par lib/variantes alors qu'il n'y a que 2 générations (fiches bol nommées autrement).
- « Casque à réduction de bruit » : pas encore de page. Le critère existe (fiche technique « Réduction de bruit » : 704 fiches sur 816, dont 456 « oui »),
  mais une famille se définit par le nom du produit : il faut un autre type de page (lib/collections ou lib/tranches) et un titre distinct du guide « casque-ou-intra ».
