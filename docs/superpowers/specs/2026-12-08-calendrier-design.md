# Calendrier des achats : grille de 12 mois avec fiches au survol

Date : 8 décembre 2026. Page : `/calendrier/` (quandacheter.com, et wanneerkopen.com par la traduction habituelle).

## Pourquoi
« Quand acheter » est le cœur du site ; la page calendrier est aujourd'hui une liste de texte. L'utilisateur veut une vitrine :
un beau calendrier, plusieurs vues, et au survol une fiche « à la 21st.dev » qui montre la répartition des bons moments.

## Objectifs
- Vue **Année** (par défaut) : 12 cases-mois. Chaque case : nom du mois, événements courts, nombre de rayons au bon moment,
  une barre empilée de la répartition par univers (High-tech, Gros électroménager, Maison et cuisine, Jouets…, groupes de `data.ts`).
- **Fiche au survol / au focus / à l'appui (mobile)** : événements du mois, répartition par univers (barres + nombres),
  3–4 rayons phares avec photo d'un produit du rayon et le plus bas prix du jour, lien vers chaque rayon, lien « tous les rayons du mois ».
  Apparition douce (fondu + léger glissement), discrète, style des fiches 21st (carte blanche, ombre, coins arrondis).
- Vue **Par rayon** : tableau rayons × 12 mois (carte de chaleur), regroupé par univers ; survol d'un rayon = fiche du rayon (mois favorables, photo, prix du jour).
- Vue **Ce mois-ci** : le mois courant en grand (sa fiche dépliée en page).
- Le mois en cours est marqué partout.

## Non-objectifs
- Pas de chiffres de baisse « mesurés » par mois : l'historique des prix n'a que quelques semaines. La répartition repose sur
  les mois favorables de chaque rayon (`bestMonths`) et les événements. Libellés honnêtes (« rayons au bon moment »).
- Pas de refonte de `/fr/calendrier/` (France) dans ce lot.

## Contraintes
- SEO : tout le contenu (mois, événements, liens vers chaque rayon) est dans le HTML servi ; le survol ne fait que révéler.
  Titre, description, h1 et URL inchangés. Pas de contenu chargé après coup.
- Pas de nouvelle bibliothèque : composants serveur + CSS ; JS minimal seulement si nécessaire (onglets accessibles, appui mobile).
  Les onglets marchent sans JS (ancres / `:target` ou radios) ; clavier : focus sur une case ouvre sa fiche, Échap la ferme.
- Accessibilité : contraste, `prefers-reduced-motion`, fiches atteignables au clavier et lisibles par lecteur d'écran.
- Mobile : pas de survol ; un appui ouvre la fiche en feuille sous la case.
- Images : celles déjà servies par le site (vignettes produits), chargement différé.
- wanneerkopen.com : chaque nouveau texte français reçoit sa traduction dans `nl/textes.json`.

## Approches envisagées
- **A. Grille de 12 mois + fiche au survol, vues en onglets (choisie)** : vitrine lisible, la fiche donne la répartition et des produits concrets.
- B. Carte de chaleur rayons × mois seule : précise mais « tableur » avec ~130 lignes ; gardée comme deuxième vue de A.
- C. Cases qui s'agrandissent au clic : spectaculaire mais demande un clic et cache du contenu à Google.

## Laissé au constructeur
Le dessin exact (couleurs par univers en accord avec l'identité du site), le choix des rayons phares par mois
(ceux qui ont le plus de produits en stock), la mise en page responsive, la façon d'implémenter les onglets sans JS.
