# Version France complète : fiches /fr/produit/ et offres par pays de livraison

Décidé avec le propriétaire le 9 décembre 2026.

## Pourquoi

48 % des clics Search Console viennent de France. Aujourd'hui `/fr/` n'a que quelques pages (accueil, calendrier, soldes, rayons du menu, French Days, Black Friday). Dès qu'un visiteur clique sur un produit, un menu ou la recherche, il revient sur le site belge. Le propriétaire veut que tout le parcours reste en France, comme en Belgique, avec une fiche produit France pour chaque produit.

Principe : un acheteur veut le moins cher qu'il peut **se faire livrer**. Un Français peut acheter en Belgique et un Belge en France, mais seulement auprès des boutiques qui livrent chez lui. Les offres sont donc classées par prix, parmi les boutiques qui livrent le pays du visiteur. Ce n'est pas la langue qui compte.

## Buts

1. Chaque fiche belge `/produit/<slug>/` a sa jumelle `/fr/produit/<slug>/` (les quelque 24 600 fiches).
2. Sur `/fr/`, le menu, la recherche, les listes, les rayons, les marques, les baisses, les comparatifs, les guides… mènent à des pages `/fr/…`.
3. Chaque boutique déclare les pays où elle livre (`livre: ["BE", "FR", …]`), d'après sa page de livraison officielle. Une offre n'apparaît sur une fiche que si la boutique livre le pays de la fiche.
4. Fiche FR, dans l'ordre :
   - les offres avec prix des boutiques suivies qui livrent la France (par exemple Steam), classées par prix ;
   - les boutiques françaises : Amazon.fr (affilié, `quandachete0c-21`), Cdiscount, Fnac, Darty, Boulanger… en liens de recherche (EAN, sinon nom), affiliés quand le programme est actif (`config/marchands-fr.mjs`). Leurs prix s'afficheront quand un flux FR arrivera ;
   - Amazon.com.be seulement s'il livre la France.
5. Fiche BE : les boutiques françaises qui livrent la Belgique apparaissent aussi dans « Comparer aussi » (Amazon.fr par exemple).
6. Le conseil « quand acheter » et les mots « soldes » ou « promo » suivent le pays : soldes françaises (`soldesFr`) et French Days en France, soldes belges en Belgique.
7. L'historique des prix reste celui de nos relevés, marqué comme relevé en Belgique sur les fiches FR (repère de tendance).
8. Référencement :
   - Les fiches jumelles s'annoncent l'une l'autre : `hreflang` fr-BE ↔ fr-FR (et nl-BE si la page existe). Chacune a sa propre canonique.
   - Une fiche FR n'est indexable que si elle a au moins une offre avec prix livrable en France, ou au moins une boutique française affiliée active. Sinon : `noindex, follow`.
   - `/fr/sitemap.xml` liste les pages FR indexables.

## Hors du projet

- Relever des prix en France par robot (Amazon interdit, autres sites non autorisés).
- Traduire ou réécrire les textes. Le français reste le même, sauf les phrases propres à la Belgique (« en Belgique », « magasins belges »…), adaptées sur les pages FR.
- Les candidatures d'affiliation françaises : tâche séparée.

## À ne pas faire

- Ne jamais montrer comme achetable une offre d'une boutique qui ne livre pas le pays de la page.
- Ne pas casser le site belge ni le site néerlandais : leurs pages, adresses, canoniques et données structurées restent identiques, sauf l'ajout du `hreflang` fr-FR et des boutiques françaises qui livrent la Belgique.
- Ne pas faire chuter le temps de publication de façon visible : la France se construit en parallèle, comme le néerlandais.

## Approche (choix technique)

Trois approches considérées :

1. **Variante construite à part, comme le néerlandais (retenue).** Un script `scripts/france.mjs`, sur le modèle de `scripts/nl.mjs`, recopie le code dans `.france/` sans traduire les textes. Il préfixe par `/fr` toutes les adresses de pages du site (segments de `src/app/`, et « / » → « /fr/ » dans les liens), mais pas `/api`, `/pilote`, `/partage`, ni les fichiers de `public/`. Il applique des correctifs ciblés (`france/patchs.mjs`) : pays FR pour les offres, boutiques françaises, soldes françaises, `hreflang`, robots, textes propres à la Belgique.
   - Les pages actuelles de `src/app/fr/` deviennent les pages de la variante : l'accueil `/fr/`, `/fr/calendrier/`, `/fr/soldes/`, les rayons `/fr/meilleur-moment-pour-acheter/<rayon>/` (pages France actuelles, plus riches que la jumelle belge), French Days et Black Friday.
   - Construction avec `assetPrefix: "/fr"`. Le dossier `_next` est déplacé sous `out/fr/` pour que les fichiers de la variante ne se mélangent pas à ceux du site belge.
   - Publication par un troisième job parallèle dans `publier.yml`, vers un Worker Cloudflare à part (`wrangler.jsonc`, env `france`, route `quandacheter.com/fr/*`, plus précise que `quandacheter.com/*` et donc prioritaire). `/api`, `/pilote`, les images de partage et les fichiers publics restent servis par le Worker belge.
   - Les images de partage ne sont pas redessinées : les fiches FR reprennent celles des fiches belges.
2. **Routes `src/app/fr/produit/[slug]` dans la même construction.** Il faudrait doubler à la main chaque page et chaque composant qui écrit une adresse, et la construction belge passerait de ~13 à ~25 minutes. Écartée.
3. **Réécrire les liens dans le HTML après construction.** Fragile : les adresses sont aussi dans les données RSC et le JavaScript. Écartée.

## Pays de livraison

Ajouter `livre` à chaque marchand de `config/merchants.mjs`, à chaque lien de `elsewhere()` (`src/lib/market.ts`) et à chaque marchand de `config/marchands-fr.mjs`. Les valeurs viennent de la vérification des pages de livraison officielles (tableau dans `france/LISEZMOI.md`, avec la source). En cas de doute, la boutique ne compte pas comme livrant ce pays.

## Décidé par le propriétaire

- Toutes les fiches, pas seulement les plus vues.
- Offres partagées entre pays dès que la boutique livre ; Amazon.fr et les boutiques françaises sur les fiches FR ; boutiques françaises qui livrent la Belgique aussi sur les fiches BE.
- Attention à qui livre ou non en Belgique (et en France).

## Laissé au constructeur

- Le détail des correctifs dans `france/patchs.mjs` et la liste des phrases propres à la Belgique à adapter.
- La présentation des boutiques françaises sans prix sur la fiche FR (réutiliser le bloc `pp-else` ou la liste des marchands de `src/app/fr/commun.tsx`).
- Le nom exact du Worker et du dossier de sortie.
