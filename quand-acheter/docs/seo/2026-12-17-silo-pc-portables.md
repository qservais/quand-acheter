# Silo « PC portables » : mère, filles et calendrier éditorial (17/12/2026)

Code : `src/lib/pc-silo.ts` (données), `src/components/SiloPcPortables.tsx` (blocs `MerePc` et `FillePc`), familles dans `config/families.mjs`,
traductions néerlandaises dans `nl/textes-pc-portables.json`, adresses néerlandaises dans `config/adresses-nl.mjs`.
Tous les chiffres sont calculés à chaque publication ; aucune date ni année n’est écrite dans le code.

## Schéma

```
/meilleur-moment-pour-acheter/ordinateurs-portables/   (mère, « quand acheter un ordinateur portable / un pc portable »)
├── /quand-acheter/pc-portable-gamer/     usage
├── /quand-acheter/ultrabook/             usage (gammes fines et légères, liste dans le texte de la page)
├── /quand-acheter/chromebook/            usage (existante, reçoit le bloc fille)
├── /quand-acheter/pc-portable-lenovo/    marque
├── /quand-acheter/pc-portable-hp/        marque
├── /quand-acheter/pc-portable-asus/      marque
├── /quand-acheter/pc-portable-acer/      marque
├── /quand-acheter/pc-portable-msi/       marque
├── /quand-acheter/macbook/               silo Apple : lien seulement (chips « Par modèle »), aucun bloc ni changement
├── budget : /meilleur/ordinateurs-portables-entre-a-et-b-euros/ et /selection/ordinateurs-portables-moins-de-N-euros/ (existants, liés)
└── guide : /guides/ordinateur-portable-black-friday-ou-rentree/ (angle inchangé, lié depuis la mère et chaque fille)
```

Fil d’Ariane des filles : Accueil / Quand acheter / Ordinateurs portables (la mère). Liens entre sœurs : « Voir aussi » des pages familles
et le tableau « Par usage et par marque » de la mère.

## Requête cible et contenu par URL

| URL | Requête cible | Donnée unique | Visuel |
|---|---|---|---|
| mère | quand acheter un ordinateur portable / un pc portable | Prix du jour contre le plus bas relevé pendant le dernier mois favorable (même magasin, modèles uniques ; aujourd’hui : relevés des 29-30 novembre 2026, titre « Depuis nos relevés du 29-30 novembre 2026 », Black Friday du 27 non relevé) ; rentrée contre novembre (bloc masqué sous 20 modèles relevés dans les deux périodes) ; tableau des familles (stock, prix médian, sous leur référence, revenus à leur plus bas) | Tableau des familles, barres de prix par budget reliées aux pages `/meilleur/…`, chiffres clés 30 jours |
| pc-portable-gamer | quand acheter un pc portable gamer | Prix médian face au rayon, répartition par budget face au rayon, mois favorable contre aujourd’hui | Barres par budget (famille contre rayon) |
| ultrabook | quand acheter un ultrabook | idem, sur les gammes fines et légères | idem |
| chromebook | quand acheter un chromebook | idem | idem |
| pc-portable-{lenovo,hp,asus,acer,msi} | quand acheter un pc portable {marque} | idem, par marque | idem |

Titres, h1 et questions de FAQ vérifiés sans doublon dans le silo ni avec les 6 guides du rayon (script de contrôle hors dépôt).
Les familles se recoupent (un Chromebook Lenovo est aussi un PC portable Lenovo) : la page mère le dit sous le tableau.

## Seuils (honnêteté des chiffres)

- Familles : ordinateurs tout-en-un exclus (AIO, Modern AM) ; ultrabook inclut OmniBook Ultra (y compris « UltraNGAI ») et ThinkPad X9.
- Mois favorables des familles : libellés « repère habituel, pas encore mesuré par nos relevés » tant que les relevés quotidiens ne couvrent pas ces mois.

- Modèles comptés une fois (`uniques`), prix d’un modèle = sa version en stock la moins chère tous magasins confondus.
- Chiffres des 30 jours (`stats30`) : dès 8 modèles suivis depuis 14 jours ; « plus bas relevé depuis le … » tant que la fenêtre fait moins de 25 jours.
- Mois favorable contre aujourd’hui : relevés propres au magasin, en stock ; dès 20 modèles (mère) ou 10 (fille), sinon bloc masqué (gamer 8, MSI 3 au 17/12/2026).
- Rentrée contre novembre : dès 20 modèles relevés dans les deux périodes. Au 17/12/2026 : 0 (pas de relevé quotidien en juillet-août 2026) ;
  le bloc reste masqué jusqu’à ce que le seuil soit atteint.
- Courbe d’une vraie baisse (Courbe30) : seulement si un modèle est au moins 3 % sous sa référence. Aucun cas au 17/12/2026.

## Non fait, et pourquoi

- Écart de prix par génération de processeur ou de carte graphique : les noms ne le permettent pas (12 fiches sur 715 nomment une RTX, dont 6 « RTX Spark » de portables créateurs, exclues du motif gamer ; les 6 autres sont toutes série 50 ;
  la génération de processeur apparaît sur une vingtaine de fiches bol suivies depuis moins de 10 jours).
- PC portable étudiant : aucun critère fiable dans les noms ; le budget est couvert par les pages `/meilleur/` et `/selection/` existantes.
- Dell (8 fiches, toutes bol, absentes de la variante France) et Galaxy Book (2 fiches hors bol) : trop peu.
- Budget « moins de 700 € » : pas ajouté, il doublonnerait la tranche 400-700 € et la sélection « moins de 800 € ».
- Pas de nouveau guide : les données de rentrée n’existent pas encore ; le guide Black Friday ou rentrée garde son angle.

## Calendrier éditorial du rayon

| Quand | Quoi |
|---|---|
| Janvier (CES) | Rien à écrire avant de voir les nouvelles références arriver dans les relevés (première apparition = fait). |
| Mars-avril | Vérifier que les blocs « mois favorable » des filles passent le seuil de 10 modèles (relevés quotidiens depuis fin novembre 2026). |
| Juillet | Soldes d’été et Prime Day : le bloc « depuis juillet » se remplit seul en août pour gamer et MSI. |
| Fin août | Rentrée : vérifier les relevés de juillet-août (base de la comparaison rentrée contre novembre). |
| Décembre 2027 | La comparaison rentrée 2027 contre novembre 2027 s’affiche si 20 modèles ou plus ; mettre à jour le guide Black Friday ou rentrée avec ces chiffres, si et seulement s’ils existent. |
