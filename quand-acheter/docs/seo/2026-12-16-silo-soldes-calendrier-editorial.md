# Silo « soldes » et calendrier éditorial — 16 décembre 2026

But : que /soldes/ (et /fr/soldes/) gagnent en visibilité à chaque édition, sans rien réécrire. Les URL ne portent jamais d'année ; titres, textes et FAQ prennent l'année et les dates de la prochaine édition (`nextSales()`, `prochainsSoldesFr()`). Hiver 2027, été 2027 et hiver 2028 se génèrent seuls.

## Point de départ

- GSC, 3 derniers mois : /soldes/ 1 504 impressions, 5 clics, position 9,1. Objectif : top 3, puis le CTR (titre et extrait).
- Belgique : « soldes belgique » 3 600 recherches/mois, « soldes krëfel » 390, « soldes mediamarkt » 170.
- France : « soldes d’hiver {année} » monte dès septembre (1 900 en août, 5 400 en octobre, 9 900 en novembre) ; pic en janvier (~90 500 pour « soldes d’hiver »). « fin des soldes » pique en janvier-février et en juillet.

## Schéma du silo

| Page | Rôle | Mot-clé cible | Indexée si |
|---|---|---|---|
| /soldes/ | Mère BE | soldes belgique, soldes d’hiver {année} (titre « Soldes d’hiver {année} Belgique » en hiver) | toujours |
| /soldes/dates/ | Fille | calendrier des soldes {année} et {année+1}, fin des soldes, prochaines soldes, soldes {année+1}, règle de calcul (la mère garde « soldes d’hiver {année} ») | toujours |
| /soldes/periode-d-attente/ | Fille | période d’attente soldes, présoldes {année} | toujours |
| /soldes/vraies-promos/ | Fille | soldes vraie ou fausse promo, prix de référence 30 jours | ≥ 8 vraies promos (`VP_MIN`) |
| /soldes/magasins/{magasin}/ | Fille | soldes {magasin} {année} | magasin `ok` et ≥ 20 fiches suivies (`MAG_MIN`) |
| /soldes/{rayon}/ | Fille (existante) | soldes {rayon} {année} | ≥ 8 produits suivis (`rayonsSoldes`) |
| /fr/soldes/ | Mère FR | soldes d’hiver {année} | toujours |
| /fr/soldes/dates/ | Fille FR | calendrier des soldes {année} et {année+1}, fin des soldes, règle de calcul, soldes {département} | toujours |

**Règle : un visuel + une donnée unique par page.** Pas de paragraphe générique : chaque bloc porte un fait vérifiable, un chiffre des relevés, une règle sourcée ou un conseil actionnable. Une page sans donnée propre reste hors index (ou n’est pas créée).

| Page | Visuel | Donnée unique |
|---|---|---|
| /soldes/dates/ | frise attente → soldes, « Aujourd’hui », compte à rebours (`Frise`) | 4 éditions calculées + dates France en regard |
| /soldes/periode-d-attente/ | frise attente → soldes | chiffres du jour sur tout le site (au plus bas 30 j, sous ce plus bas) + produits qui baissent pendant l’attente |
| /soldes/vraies-promos/ | courbe d’un vrai produit + ligne du plus bas 30 j (`Courbe30`) | nombre de produits qui passent le test, chiffres du jour |
| /soldes/magasins/{m}/ | chiffres clés (`Facts`) + cartes produit | suivis, au plus bas 30 j, baisse médiane, meilleure baisse chez ce magasin |
| /soldes/{rayon}/ | chiffres clés + cartes produit | idem pour le rayon |
| /fr/soldes/dates/ | frise France + repères des débuts décalés, tableau des territoires (écart en jours) | dates calculées + dates à part de l’édition (`exceptions.ts`) |

## Articles reliés (système de guides, `src/lib/guides.ts`, chiffres dans `src/components/BlocSoldes.tsx`)

| Article | Angle (sans viser les mots-clés des filles) | Donnée et visuel |
|---|---|---|
| /guides/acheter-decembre-ou-attendre-soldes/ | acheter en décembre ou attendre (hors index et hors plan du site tant que la comparaison n’est pas chiffrée) | décembre précédent contre soldes de janvier (s’affiche dès 20 produits mesurés dans les deux périodes ; sinon la page le dit), tableau par rayon : part au plus bas des 30 j |
| /guides/soldes-ou-black-friday/ | Black Friday contre soldes | bilan du dernier Black Friday et produits repassés sous ce prix jusqu’à la fin des soldes d’hiver (`lib/black-friday`) |
| /guides/quoi-acheter-soldes-hiver/ (annuel, {hiver} = année des prochaines soldes d’hiver) | quoi acheter en janvier, quoi attendre | tableau des rayons : meilleurs mois (`config/categories.mjs`) |
| /guides/vraie-promo/ (existant, enrichi) | reconnaître une vraie promo, toute l’année | courbe d’un vrai produit + chiffres du jour |

Pas de nouvel article « fausse promo pendant les soldes » : il aurait doublé le guide existant /guides/vraie-promo/ et la fille /soldes/vraies-promos/ ; le guide existant reçoit la courbe et les chiffres.

Maillage : chaque fille a le fil d’Ariane vers la mère et le bloc « Tout sur les soldes » (`src/components/SoldesSilo.tsx`) vers ses sœurs indexables et les articles ; les articles ont le même bloc. /soldes/dates/ et /fr/soldes/dates/ sont jumelles hreflang (fr-BE / fr-FR). Le reste est belge : absent de la variante France et du site néerlandais.

Données : dates (`src/lib/events.ts`, `src/lib/soldes-fr.ts`), dates à part en France par édition (`src/app/fr/soldes/exceptions.ts`, à compléter à chaque annonce), vraies promos (`src/lib/soldes.ts`, `promo`), magasins (`src/lib/soldes-silo.ts`).

Krëfel, MediaMarkt, Fnac et Vanden Borre ne sont pas relevés (MediaMarkt est désactivé dans `config/merchants.mjs`) : pas de page « soldes {magasin} » pour eux tant que leurs prix ne sont pas suivis.

## Calendrier récurrent, par édition (J = premier jour des soldes belges)

| Quand | Action |
|---|---|
| J-120 (fin août / début mars ; F-120 environ pour la France) | France : rafraîchir /fr/soldes/ et /fr/soldes/dates/ (la demande « soldes d’hiver {année} » démarre en septembre). Vérifier les titres de l’édition suivante. |
| J-90 à J-60 | Belgique : relire /soldes/ et /soldes/dates/ ; vérifier dans GSC les requêtes « soldes {année} », ajuster l’extrait. |
| J-31 / J-30 | Début de la période d’attente (hiver : 2 ou 3 décembre ; été : 1er juin). Pousser /soldes/periode-d-attente/ (réseaux, lettre). |
| J-10 | Bandeau et bande du site passent aux soldes (automatique). Lettre « prix à viser ». |
| J | Ouverture BE. Bandeau : « Vraie ou fausse promo ? » (seulement si au moins 8 vraies promos). Partage de /soldes/vraies-promos/ et des pages magasin. |
| J+28 à J+30 | Fin BE : 31 janvier ou 31 juillet (J+29 en hiver 2027, qui ouvre le 2 ; J+28 en hiver 2028, qui ouvre le 3 ; J+30 en été). Relance /soldes/dates/ (« fin des soldes ») la dernière semaine. |
| J+35 | Bilan chiffré de l’édition (future page fille) ; relire les articles (leurs blocs se mettent à jour seuls) ; noter dans GSC positions et CTR de chaque fille. |

Jalons France, ancrés sur F = premier jour des soldes français (mercredi, 8 h), pas sur la date belge : l’écart varie (hiver 2027 : F = J+4 ; hiver 2028 : F = J+9 ; été : F tombe avant J, fin juin).

| Quand | Action |
|---|---|
| F-25 environ | Saisir les dates à part de l’édition dans `exceptions.ts` dès leur publication (service-public.gouv.fr). |
| F | Ouverture France : relance /fr/soldes/ et /fr/soldes/dates/. |
| F+7 à F+14 | « 2e démarque » ; relance /fr/soldes/. |
| F+21 à F+27 | « fin des soldes » : relance /fr/soldes/dates/ ; fin le mardi F+27. |

## Jalons datés

**Hiver 2027**
- 16 décembre 2026 : période d’attente en cours (2 décembre 2026 - 1er janvier 2027). Silo en ligne.
- Samedi 2 janvier 2027 : ouverture BE (le 3 est un dimanche). Guadeloupe aussi.
- Lundi 4 janvier : Meurthe-et-Moselle, Meuse, Moselle, Vosges.
- Mercredi 6 janvier, 8 h : ouverture France.
- Mi-janvier : 2e démarque en France.
- Dimanche 31 janvier : fin BE. Mardi 2 février : fin France.
- Février : bilan de l’édition.

**Été 2027**
- 1er au 30 juin : période d’attente BE.
- Mercredi 23 juin : ouverture France (jusqu’au 20 juillet).
- 1er au 31 juillet : soldes BE.

**Hiver 2028** (déduit de la règle, à confirmer)
- BE : lundi 3 au lundi 31 janvier 2028 (attente du 3 décembre 2027 au 2 janvier 2028).
- France : mercredi 12 janvier au mardi 8 février 2028.

## Filles à créer plus tard

- Article « décembre ou janvier » : il devient chiffré tout seul après les soldes d’hiver 2027 (relevés quotidiens commencés en novembre-décembre 2026).
- Bilan d’édition (« soldes d’hiver {année} : ce qui a vraiment baissé ») : à publier en février / août, à partir des relevés (modèle : bilans du Black Friday, `src/lib/black-friday.ts`).
- « Soldes + produit phare » (iPhone, PS5, TV OLED, Dyson…) : les fiches et familles qui ont des recherches « soldes {produit} » dans GSC.
- « Soldes {magasin} » pour Krëfel, MediaMarkt, Fnac, Vanden Borre, dès que leurs prix sont relevés.
- Version néerlandaise des filles (wanneerkopen.com /solden/…) : textes à traduire (`nl/textes-soldes.json`), puis retirer `PAS_NL` dans `scripts/nl.mjs`.
