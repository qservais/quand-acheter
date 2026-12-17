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

## Requête cible, donnée et visuel par URL (relevés du 16 décembre 2026)

| URL | Requête cible | Donnée propre | Visuel | Indexée |
|---|---|---|---|---|
| mère | quand acheter des écouteurs / un casque | 18 gammes, 38 générations ; générations antérieures moins chères que la plus récente : 14 sur 20 ; Cyber Monday contre aujourd'hui (60 modèles, même fiche) | chiffres + frise (une gamme par fille) | oui |
| airpods | quand acheter des AirPods | AirPods 3 → 4 → 5 ; lie AirPods Pro, AirPods Max et le hub Apple | frise | oui |
| airpods-pro | quand acheter des AirPods Pro | Pro 2 contre Pro 3 (la Pro 2 coûte plus cher) | frise | oui |
| airpods-max | quand acheter des AirPods Max | Max contre Max 2 | frise | oui |
| casque-sony | quand acheter un casque Sony | WH-1000XM4/5/6, WF-1000XM5/6 | frise | oui |
| bose | quand acheter un produit Bose | Cyber Monday contre aujourd'hui (10 modèles) ; lie QuietComfort | chiffres | oui |
| bose-quietcomfort | quand acheter un Bose QuietComfort | aucune aujourd'hui (QC Ultra 1re gén. en rupture) | – | non (noindex, hors plan) |
| galaxy-buds | quand acheter des Galaxy Buds | Buds3/4, Buds3 Pro/4 Pro | frise | oui |
| ecouteurs-jbl | quand acheter des écouteurs JBL | 6 gammes Live et Endurance | frise | oui |
| casque-sennheiser | quand acheter un casque Sennheiser | Momentum 4/5, True Wireless 4/5 | frise | oui |
| soundcore | quand acheter des écouteurs Soundcore | 3 gammes + Cyber Monday (19 modèles) | chiffres + frise | oui |
| guide | la génération d'avant est-elle moins chère ? | bilan des 18 gammes, plus grand écart | chiffres + frise | oui |

Prix d'une génération : le prix en stock relevé chez le magasin de la fiche, au plus 2 jours avant le dernier relevé du rayon ; jamais l'offre d'un autre
magasin posée sur la fiche (lib/offers, own: false), jamais une fiche au titre étranger ; à prix égal, magasin partenaire d'abord. Une fiche sans génération
dans le nom la prend par son code-barres (ex. bol « QuietComfort Ultra, Casque, Violet » = EAN de la 2e génération chez Coolblue). Une génération plus
ancienne de deux crans est marquée « 2 générations avant ». Pour la plus récente, la date est son premier prix connu sur le site, jamais une date de sortie.
Chaque gamme n'apparaît que sur une page (la plus précise) ; les mères de marque (airpods, bose) lient leurs gammes.
Lignée Bose QuietComfort Headphones retirée : la 1re génération ne se prouve ni par le nom ni par le code-barres.
Pas de chiffre « modèles en stock » : les fiches bol et Coolblue d'un même modèle ne se regroupent pas de façon sûre.
Mois favorables des 7 nouvelles familles : libellés « repère habituel, pas encore mesuré par nos relevés ».

## Règles de publication

- Fille ouverte aux moteurs (`filleOk`) : une gamme de deux générations en stock, ou au moins 8 modèles comparés au Cyber Monday. Sinon noindex et hors plan du site.
- « Cyber Monday contre aujourd'hui » : même fiche, relevé frais, à partir de 8 modèles (16 sur la mère). Les relevés quotidiens du rayon commencent le 29 novembre 2026,
  après le Black Friday : son effet propre n'est pas mesuré, la page le dit.
- Article créé seulement avec au moins 4 gammes comparables, dont une où l'ancienne génération n'est pas moins chère.
- wanneerkopen.com : les 7 nouvelles familles sont ajoutées à part (`FAMILIES.push(...ECOUTEURS)`, dernière ligne de config/families.mjs) ; nl/patchs.mjs ne retouche
  que cette ligne pour retirer les slugs de FAMILLES_FR (config/langues.mjs). L'article est dans GUIDES_FR. Pas de hreflang vers une page absente.
- Variante France : seuils recalculés sans bol.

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

- Vendeurs tiers bol : aucune donnée ne les distingue dans les fiches bol (pas de champ vendeur) ; le prix d'une fiche bol est pris tel quel.
- « Casque à réduction de bruit » : pas encore de page. Le critère existe (fiche technique « Réduction de bruit » : 704 fiches sur 816, dont 456 « oui »),
  mais une famille se définit par le nom du produit : il faut un autre type de page (lib/collections ou lib/tranches) et un titre distinct du guide « casque-ou-intra ».
