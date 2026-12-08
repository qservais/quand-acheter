# Partenaires en contexte : la carte « Bon à savoir »

Date : 8 décembre 2026 · Sites : quandacheter.com (FR) et wanneerkopen.com (NL, via `scripts/nl.mjs`)

## Pourquoi

QuandAcheter reste un site de prix et d'achat. On veut rentabiliser des partenaires qu'on ne peut pas mettre sur une fiche produit
(énergie, mazout, crédit/placement), sans que le site ressemble à une page de pub. Le visiteur doit lire un conseil utile qui
se trouve avoir un lien partenaire, à l'endroit où il est pertinent.

## Objectifs

- Afficher un partenaire seulement là où il a un sens (contexte), avec un chiffre utile quand c'est possible.
- Ajouter ou retirer un partenaire en quelques lignes de configuration.
- Mesurer les clics dans le pilote comme les autres liens marchands.

## Non-objectifs

- Pas de régie (AdSense…), pas de pop-up, pas de bannière animée pour ces partenaires.
- Pas de changement du carrousel de bannières existant (il garde Simbye et les baisses).
- Alternate et LEGO (Daisycon) : magasins classiques, ils entrent dans les comparaisons de prix, pas dans ce dispositif.

## Anti-objectifs (échec même si ça marche)

- Une carte au-dessus du prix ou du verdict, ou plus d'une carte partenaire par page.
- Un chiffre inventé ou présenté comme mesuré alors que c'est une moyenne.
- Une publicité de crédit ou de placement sans les mentions légales belges.
- Pousser à s'endetter pour un achat courant (pas de crédit sur les fiches produit).

## Choix retenu (approches)

1. **Carte « Bon à savoir » pilotée par un fichier de règles** — retenu par l'utilisateur. Un seul composant, un seul fichier
   de configuration, des emplacements fixes par type de page, mobile et ordinateur.
2. Ajouter les partenaires au carrousel existant — écarté : ordinateur seulement, aspect publicitaire, ne peut pas porter les
   mentions obligatoires.
3. Blocs écrits à la main dans chaque guide — écarté : manuel, absent des fiches et rayons, mélange rédaction et publicité.

## Ce que l'utilisateur a décidé

- Placement par contexte (option A du brainstorming).
- Mozzeno inclus, avec les mentions obligatoires.
- Au plus un bloc partenaire par page, jamais au-dessus du prix et du verdict.
- Étiquette « Partenaire » visible ; lien `rel="sponsored nofollow noopener"`, `data-m` / `data-z` pour le comptage des clics.
- Rien ne s'affiche tant que l'annonceur n'a pas accepté (offre absente ou commentée = aucune carte).

## Conception

### Configuration : `config/partenaires.mjs`

Une liste d'offres. Chaque offre :

- `marchand` (nom, sert au comptage), `lien` (lien Daisycon/Awin), `du` / `au` (dates incluses) ;
- `contextes` : où elle peut paraître — `rayons: [slugs]`, `guides: [slugs]`, `pages: ["mazout"]` ;
- `etiquette` (ex. « Partenaire · Énergie »), `titre`, `texte` (peut contenir `{kwh}`, `{euros}`, `{prix}`), `bouton` ;
- `mentions` : texte légal affiché en petit sous la carte (obligatoire pour `type: "credit"` ou `"placement"`, la carte n'est pas
  rendue s'il manque) ;
- `priorite` : si deux offres visent le même endroit, la plus haute gagne ; à égalité, rotation par jour.

Les liens affiliés restent vides (offre commentée) jusqu'à l'acceptation : Octa+, Mega, Frank Energie, Mozzeno sont « en attente »
chez Daisycon au 8 décembre 2026.

### Chiffres affichés

- **Énergie** : consommation annuelle moyenne par type d'appareil (lave-linge, sèche-linge, lave-vaisselle, réfrigérateur,
  congélateur, lave-linge séchant…) dans un petit tableau sourcé (`config/consommations.mjs`, source et date en commentaire, ex.
  étiquette énergie UE / EPREL / organisme belge). Coût annuel = kWh × prix moyen du kWh en Belgique (sourcé, daté).
  Libellé toujours « en moyenne ». Pas de chiffre par produit tant qu'on n'a pas la donnée réelle.
- **Mazout** : le prix officiel du jour déjà relevé par la page mazout (PR #164).
- **Crédit/placement** : aucun chiffre calculé ; l'exemple représentatif vient du partenaire (TAEG, montant, durée, coût total).

### Emplacements

| Page | Ordinateur | Téléphone |
|---|---|---|
| Guide | marge de droite (≈ 270 px libres), carte collante pendant la lecture | dans le texte, en fin d'article |
| Fiche produit (rayons concernés) | colonne des prix, sous les offres | sous les offres |
| Page rayon (rayons concernés) | entre la liste des produits et la FAQ | idem |
| Page mazout | emplacement déjà réservé (remplacé par la carte) | idem |

### Contextes de départ

- **Mega, Frank Energie** : rayons gros électroménager (lave-linge, sèche-linge, lave-linge séchants, lave-vaisselle,
  réfrigérateurs, congélateurs) et chauffage électrique ; guide « Combien consomme votre électroménager ? » (nouveau).
- **Octa+** : page mazout, rayons chauffage (poêles, radiateurs si existants), guide mazout.
- **Mozzeno** : uniquement dans un nouveau guide « Payer en plusieurs fois ou attendre le bon mois ? », qui compare honnêtement
  le coût d'un crédit au gain d'attendre le meilleur mois (fidèle à « J'achète ou j'attends ? »). Jamais sur une fiche produit.

### Mentions obligatoires (Mozzeno)

- Crédit à la consommation (Code de droit économique, livre VII) : la phrase « Attention, emprunter de l'argent coûte aussi de
  l'argent. » et un exemple représentatif (montant, durée, taux débiteur fixe, TAEG, montant total dû), repris du matériel officiel
  du partenaire. Côté NL : « Let op, geld lenen kost ook geld. »
- Placement (prêts entre particuliers) : avertissement de risque de perte en capital, tel que fourni par le partenaire.
- Si l'exemple n'est pas disponible, la carte Mozzeno n'est pas publiée.

### Mesure

Clics via `data-m` (marchand) et `data-z` (`partenaire-<page>`), visibles dans le pilote et la carte de chaleur (PR #161).

## Contraintes

- Images hébergées dans `public/bannieres/` (la politique de sécurité bloque les autres domaines).
- Traductions NL dans `nl/textes.json`, vérifiées par `CLES=… node scripts/nl.mjs` (0 manquant).
- Référencement : aucun contenu existant retiré ; liens partenaires en `sponsored`.
- Accessibilité : carte = `aside` avec titre, contraste AA, cible de clic ≥ 44 px.

## Laissé au constructeur

- Le dessin exact de la carte (dans le style existant : fond `--sand`, coins 22–26 px, étiquette discrète).
- Le choix des sources de consommation et du prix du kWh (à citer).
- La rédaction des deux nouveaux guides (FR + NL), dans le ton des guides existants.
