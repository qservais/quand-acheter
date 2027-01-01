# Section France (quandacheter.com/fr/)

Décidée le 8 décembre 2026 : d'après la Search Console, 48 % des clics viennent de France, 42 % de Belgique et 9 % du Canada.

## Forme

- Une section du domaine actuel, `quandacheter.com/fr/`, qui profite de son autorité. Aucun nouveau domaine, aucun DNS.
- Depuis le 9 décembre 2026 (conception : `docs/superpowers/specs/2026-12-09-france-fiches-design.md`), **tout le site a sa jumelle sous `/fr/`** : chaque fiche `/produit/<slug>/` a sa fiche `/fr/produit/<slug>/`, et le menu, la recherche, les rayons, les listes, les marques, les comparatifs et les guides restent sous `/fr/`.
- Construction à part, comme le néerlandais : `npm run construire:france` (`scripts/france.mjs`, correctifs dans `france/patchs.mjs`) recopie le code dans `.france/`, range les dossiers de `src/app/` sous `src/app/fr/` et ajoute `/fr` devant les adresses du site (« / » devient « /fr/ »), sauf `/api`, `/pilote`, `/partage`, `/icones` et les fichiers de `public/`, servis par le Worker belge. Les pages de `src/app/fr/` sont les pages propres de la variante et gagnent sur leur jumelle belge.
- `assetPrefix: "/fr"` : les fichiers de Next sont rangés dans `out/fr/_next` (`node scripts/france.mjs apres`).
- Publication : job `france` de `.github/workflows/publier.yml`, en parallèle de `fr` et `nl`, vers le Worker `quand-acheter-france` (`worker/wrangler.jsonc`, env `france`, route `quandacheter.com/fr/*`, plus précise que `quandacheter.com/*` donc prioritaire).
- Images de partage : celles du site belge (`/partage/…`), pas redessinées.
- Vérification locale : jamais de construction complète (des dizaines de Go). `QA_LIMITE=300` (et `QA_RAYONS`, par défaut `smartphones,consoles,jeux-video`) ne construit qu'un échantillon (`src/lib/data.ts`).

## Pays de livraison

Principe : un acheteur veut le moins cher qu'il peut **se faire livrer**. Chaque magasin déclare `livre: [...]` (`config/merchants.mjs`, `config/sellers.mjs`, `elsewhere()` dans `src/lib/market.ts`, `config/marchands-fr.mjs`). Une offre n'apparaît sur une fiche que si le magasin livre le pays de la fiche (`src/lib/pays.ts`, `src/lib/fiche-pays.ts`). **En cas de doute, la boutique ne compte pas pour ce pays.** Pays vérifiés par le propriétaire le 9 décembre 2026. Les sources marquées « relue » ont été relues le même jour ; les autres sont la page d'aide officielle où revérifier (plusieurs sites refusent les robots). À revérifier si une boutique change ses conditions.

### Magasins suivis (prix relevés)

| Magasin | `livre` | Source (page de livraison ou CGV officielle) |
|---|---|---|
| Coolblue | BE | https://www.coolblue.be/fr/service-client/livraison |
| Gomibo | BE, FR | https://www.gomibo.fr/en/customer-service/shipping (France dans la liste des pays livrés), relue |
| Alternate | BE | https://fr.alternate.be/aide/livraison |
| Zooplus (.be et .nl) | BE | https://www.zooplus.be/info/legal/termsandconditions |
| Maxi Zoo | BE | https://www.maxizoo.be/fr/service/livraison/ |
| Mr Bricolage | BE | https://www.mr-bricolage.be/fr/livraison |
| IKEA (Belgique) | BE | https://www.ikea.com/be/fr/customer-service/services/delivery/ |
| Bol | BE | https://www.bol.com/be/fr/klantenservice/bezorgen/ |
| DreamLand | BE | https://www.dreamland.be/fr/service-clients/livraison |
| tink (Belgique) | BE | https://www.tink.be/l/info-shipping |
| Brickworld (Belgique) | BE, FR | https://brickworld.be/fr/policies/shipping-policy (« uniquement au sein de l'Europe », relevé le 26/12/2026) |
| Lotana | BE, FR | https://www.lotana.be/fr/livraison |
| Valhalla | BE, FR | https://www.valhallaboardgames.nl/nl/service/shipping-returns/ |
| LEGO.com (flux Daisycon, lien vers lego.com/fr-be) | BE | boutique belge lego.com/fr-be ; page de livraison non lue (lego.com refuse les robots) |
| Steam | BE, FR | https://store.steampowered.com/subscriber_agreement/ (produit dématérialisé) |
| MediaMarkt (Belgique) | BE | https://www.mediamarkt.be/fr/content/service/livraison |
| Electro Dépôt (Belgique) | BE | https://www.electrodepot.be/fr/livraison |
| Art & Craft | BE | https://www.artandcraft.com/be-fr/ (doute : Belgique seulement) |
| Krëfel (lien Sovrn, page /magasin/) | BE | https://www.krefel.be/fr/livraison |
| Amazon.com.be (lien « Comparer aussi ») | BE | https://www.amazon.com.be/gp/help/customer/display.html?nodeId=GZXW7X6AKTHNUP6H — ne livre **pas** la France |
| Costway (flux produits Effinity, fiches France seulement) | FR | https://www.costway.fr (programme Effinity « Costway - Standard & Network » : France ; ne livre pas la Belgique) |

### Boutiques françaises (liens de recherche, `config/marchands-fr.mjs`)

| Boutique | `livre` | Source |
|---|---|---|
| Amazon.fr (Partenaires, `quandachete0c-21`) | FR, BE | https://www.amazon.fr/gp/help/customer/display.html?nodeId=GTBQ8DT8D86G97YA (livraison internationale) |
| Cdiscount | FR, BE | https://www.cdiscount.com/livraison-garantie.html (Belgique parmi les pays livrés), relue |
| Fnac | FR | https://www.fnac.com/help/livraison |
| Darty | FR | https://www.darty.com/achat/services/livraison.html |
| Boulanger | FR | https://www.boulanger.com/info/livraison |
| LDLC | FR, BE | https://www.ldlc.com/aide/7-chronopost-chronopost-express/ (France, Belgique, Suisse), relue ; CGV belges : https://media.ldlc.com/pdf/ldlc/be/fr/cgv.pdf |
| ManoMano | FR | https://www.manomano.fr/aide/livraison |
| Back Market | FR | https://www.backmarket.fr/fr-fr/help |
| Electro Dépôt (France) | FR | https://www.electrodepot.fr/livraison |
| Decathlon | FR | https://www.decathlon.fr/landing/livraison/_/R-a-livraison |
| Rue du Commerce | FR | https://www.rueducommerce.fr/aide/livraison |
| Ubaldi | FR | https://www.ubaldi.com/livraison |
| Leroy Merlin | FR | https://www.leroymerlin.fr/aide/livraison |
| Conforama | FR | https://www.conforama.fr/aide/livraison |

Adresses de recherche de Decathlon, Ubaldi, Leroy Merlin et Conforama : non vérifiables par robot (réponse 403, aucun contournement) ; à contrôler à la main une fois.

### Ce que montre chaque fiche

- **Fiche France** `/fr/produit/<slug>/` : d'abord les offres chiffrées des magasins suivis qui livrent la France (aujourd'hui Gomibo, Lotana, Steam), classées par prix ; puis les boutiques françaises du rayon (`PAR_UNIVERS`), en liens de recherche (code-barres, sinon nom), affiliés quand le programme est actif. L'historique des prix et l'avis viennent de nos relevés et sont marqués « relevés en Belgique ». Sans offre livrable : aucun prix de magasin belge (ni Bol, ni Coolblue…) dans la barre d'achat, « Autres versions », « Modèle précédent » ou « Dans le même budget » (« Voir les boutiques » à la place), et le bouton mène à la première boutique française. Pas de données structurées `Product` sans offre livrable.
- **Cartes produit** (listes, rayons, recherche par filtre) dans la variante : prix de la meilleure offre livrable en France ; sans elle, « Voir les boutiques » et pas de prix (`ProductCard`, correctifs de `france/patchs.mjs`).
- **Fiches France seulement** (`SEULS_FR`, `config/merchants.mjs` : magasin dont `livre` ne contient pas BE, aujourd'hui Costway) : construites seulement sous `/fr/`. Le chargeur `allProducts()` de `src/lib/data.ts` les écarte quand `PAYS` (`src/lib/pays-site.ts`) vaut BE, et leurs prix posés sur la fiche d'un autre magasin aussi (`surCeSite`) : ni fiche, ni rayon, ni plan du site, ni recherche, ni bonnes affaires, ni assistant, ni extension sur quandacheter.com et wanneerkopen.com. Sous `/fr/` : historique et avis de prix relevés en France, sans la mention « en Belgique » (`releveFr`) ; pas de jumelle belge ni de `hreflang` fr-BE (`versBe`) ; ouvertes aux moteurs dès le troisième jour de relevé si l'offre est en stock (`ouverteFr`, `indexableFr`). Dans un rayon France, les fiches achetables en France passent devant.
- **Costway** : prix et nouvelles fiches par son flux produits Effinity (`scripts/effinity.mjs`, chaque matin dans `collect-prices.yml`, repris par `flux-journee.yml` s'il a échoué ; clé `EFFINITY_API_KEY`). Rayons par règles (`config/effinity.mjs`) : 300 fiches au plus, 25 par rayon, en stock, avec photo, un seul coloris par modèle. Un programme Effinity accepté plus tard apparaît dans le journal (« flux sans marchand ») : ajouter son marchand (`effinity` = annonceur) et ses règles.
- **Lien Gomibo** : les prix Gomibo sont relevés sur gomibo.be (plan du site `Sitemap_be.xml`, pages `/fr/`, `config/sellers.mjs`). Le lien reste donc gomibo.be, qui livre la France : le prix affiché est celui de la page ouverte.
- **Fiche belge** : inchangée, sauf le `hreflang` fr-FR et, dans « Comparer aussi », les boutiques françaises qui livrent la Belgique (Amazon.fr, Cdiscount, LDLC pour le high-tech). Le site néerlandais n'en montre pas (`AVEC_BOUTIQUES_FR`, `nl/patchs.mjs`).

## Référencement

- Fiche France indexable si elle est « listed » (3 dates de prix ou 2 magasins en stock) **et** qu'il y a au moins une offre chiffrée livrable en France, en stock ou en magasin (`indexableFr`, `src/lib/fiche-pays.ts`). Une boutique française affiliée (lien de recherche sans prix) ne suffit pas. Les autres fiches : `noindex, follow`, hors `/fr/sitemap.xml`, et la fiche belge n'annonce pas de `hreflang` fr-FR vers elles.
- Les jumelles des pages sur les magasins ou les prix belges restent `noindex, follow` : magasins, Black Friday par magasin, mazout, baromètre, moins cher ailleurs, baisses, soldes par rayon, lettre, mes produits (`BELGES`, `src/lib/france.ts`).
- `hreflang` : une page belge annonce sa jumelle `fr-FR` si elle est ouverte aux moteurs ; une page France annonce `fr-FR` et `fr-BE` (pas `nl-BE` : le site néerlandais ne renvoie pas vers `/fr/`, le lien ne serait pas réciproque). Chacune a sa canonique. Une fiche belge fermée et sa jumelle France ouverte ne se citent pas. `PLAN_FR` (publier.yml) : plan `/fr/` en ligne, pour ne citer que des pages France qui existent et sont ouvertes.
- `/fr/sitemap.xml` : le plan du site belge sous `/fr`, réduit aux pages France ouvertes aux moteurs, plus les pages propres à la France.

## Mise en ligne : `FRANCE_EN_LIGNE`

Le site belge ne doit jamais renvoyer (`hreflang` fr-FR, bandeau « Vous êtes en France ? » de `public/france.js`) vers une page `/fr/` qui n'existe pas. Or les deux sites se construisent en parallèle et la route `quandacheter.com/fr/*` n'existe qu'une fois le Worker France déployé.

- `france.mjs apres` écrit le fichier témoin `out/fr/france-en-ligne.txt` (contenu `quand-acheter-france`), servi par le Worker France.
- Le job `neuf` de `publier.yml` le lit sur `https://quandacheter.com/fr/france-en-ligne.txt` et passe `FRANCE_EN_LIGNE=1` à la construction belge (job `fr`) seulement s'il répond 200 avec ce contenu. La valeur est gardée dans `publication.json` (`france`) : un changement d'état suffit à relancer la publication programmée, même sans commit.
- Sans `FRANCE_EN_LIGNE=1`, `versFr` (`src/lib/france.ts`) garde l'ancien comportement : seulement les pages `/fr/` que le build belge construit lui-même (`src/app/fr` : accueil, soldes, calendrier, Black Friday, rayons du menu). Avec, toutes les jumelles (fiches indexables, rayons, pages générales). La variante force `true` (`france/patchs.mjs`).
- Déroulé : 1er passage, la France se déploie, le site belge reste comme avant ; passage suivant, le témoin répond et le site belge annonce les jumelles. Si la France tombe, le témoin ne répond plus et le passage suivant retire ces liens.
- Le secours Cloudflare Pages (jusqu'au 14 décembre 2026) reprend l'archive du job `fr`, donc le même réglage.

## Retour arrière

- Supprimer la route `quandacheter.com/fr/*` du Worker `quand-acheter-france` (tableau de bord Cloudflare ou `wrangler delete --env france`) suffit : `/fr/` est de nouveau servi par le Worker belge, avec l'ancienne section construite depuis `src/app/fr` (gardée côté belge pour ça ; ses pages ne montrent que la section d'avant tant que `PAYS` vaut `"BE"`).
- Le fichier témoin disparaît avec la route : au passage suivant de `publier.yml`, `FRANCE_EN_LIGNE` retombe à 0 et le site belge ne renvoie plus que vers ces pages-là.
- Pour arrêter la construction : retirer le job `france` de `publier.yml` (et `france` de `needs` du job `publier`).

## Textes propres à la Belgique adaptés sur /fr/ (`france/patchs.mjs`)

Soldes françaises (`soldesFr`) au lieu des belges pour les mots « soldes »/« promo » et le conseil « quand acheter » ; pas de période d'attente ; « prochains soldes en France » ; fêtes des mères et des pères ; titre, description, langue (`fr-FR`) et locale `fr_FR` ; bannières et offres de partenaires belges retirées ; lien Krëfel retiré ; « Évolution du prix en Belgique » et « Notre avis, d'après les prix relevés en Belgique » sur les fiches. Les autres mentions de la Belgique décrivent où les prix sont relevés et restent telles quelles.

## Pages

| Page France | Page belge jumelle (hreflang) |
|---|---|
| `/fr/` | `/` |
| `/fr/calendrier/` | `/calendrier/` |
| `/fr/soldes/` | `/soldes/` |
| `/fr/meilleur-moment-pour-acheter/<rayon>/` (tous les rayons, avec leurs produits) | `/meilleur-moment-pour-acheter/<rayon>/` |
| toute autre page `/fr/<page>/`, dont `/fr/produit/<slug>/` | `/<page>/` |
| `/fr/french-days/`, `/fr/black-friday/` | aucune |

- hreflang : une page belge jumelle annonce `fr-BE`, `nl` (si la page néerlandaise existe) et `fr-FR`. Une page France annonce `fr-FR` et `fr-BE`. Le site néerlandais ne change pas.
- Plan du site : `/fr/sitemap.xml`, annoncé dans `robots.txt` à côté de `/sitemap.xml`.
- Les canoniques pointent chacune sur leur propre page.

## Visiteurs en France sur les pages belges

`public/france.js`, chargé sur le site francophone. Le pays vient de Cloudflare (`/cdn-cgi/trace`), gardé en mémoire de session.

- Le bandeau rouge du haut devient « Vous êtes en France ? » et mène à la page France jumelle (lien `hreflang="fr-FR"` de la page), sinon à `/fr/`. Même hauteur : la page ne bouge pas.
- Les liens Amazon.com.be deviennent des liens Amazon.fr avec `quandachete0c-21` ; MediaMarkt et Alternate (Belgique) sont masqués sur les fiches.
- Pas de redirection automatique : les robots (qui ne visitent pas depuis la France) doivent voir la même page que tout le monde. Le bandeau mène à la jumelle `/fr/` annoncée en `hreflang` fr-FR.
- Sur une fiche qui propose déjà Amazon.fr, le lien Amazon.com.be est masqué au lieu d'être recopié.

## Dates

- Soldes : arrêté du 27 mai 2019, calculées pour chaque année (`soldesFr`). Quatre départements de l'Est, la Corse et l'outre-mer ont leurs propres dates (texte de la page soldes).
- French Days : éditions connues dans `FRENCH_DAYS` (src/lib/france.ts). Sinon l'année est estimée (fin avril), affichée « estimation ». Ajouter chaque édition dès qu'elle est annoncée.
- Fête des mères : dernier dimanche de mai, le premier dimanche de juin si c'est la Pentecôte. Fête des pères : 3e dimanche de juin.

## Affiliation

Un marchand devient affilié en remplissant `awin` (identifiant du programme) ou `tag` (Partenaires Amazon.fr) et `actif: true` dans `config/marchands-fr.mjs`. Avant cela, les liens sont de simples liens `nofollow`, comptés dans D1 « clics » (zones `fr-rayon`, `fr-black-friday`, `fr-french-days`).

## Candidatures (8 décembre 2026)

Awin, espace publicitaire « https://quandacheter.com/fr/ » (promo 3658973), éditeur 3171293. Envoyées, en attente :

| Programme | Identifiant Awin | Dans `marchands-fr.mjs` |
|---|---|---|
| Cdiscount FR | 6948 | `cdiscount` |
| Fnac FR | 12665 | `fnac` |
| Darty FR | 7735 | `darty` |
| ManoMano FR | 17547 | `manomano` |
| Back Market FR | 25197 | `backmarket` |
| alternate FR | 11424 | pas encore de marchand |
| Sony FR | 55801 | pas encore de marchand |

Envoyées le 9 décembre 2026 : Samsung FR, Zooplus FR, LIDL - FR, reBuy FR.

Refusée le 10 décembre 2026 : Cultura FR (113876), « l'annonceur ne travaille pas avec ce type d'éditeurs ». Cultura est retiré des liens.

Une fois accepté : `actif: true` sur la ligne du marchand.

Partenaires Amazon.fr : inscrit le 8 décembre 2026, identifiant de suivi `quandachete0c-21`, liens actifs. API Creators reçue le 28 décembre 2026 : elle sert seulement à trouver la page exacte des produits (`scripts/amazon.mjs`, `data/amazon.json`). Aucun prix Amazon affiché ni gardé : les règles du programme refusent le suivi et les alertes de prix sans leur accord. Compte provisoire : Amazon vérifie le site après trois ventes (dans les 180 jours). Informations fiscales et de paiement à remplir par le propriétaire du compte.

Boulanger et LDLC ne sont pas sur Awin. Effiliation, Kwanko, Rakuten Advertising, CJ et TradeDoubler : pas de compte ouvert pour l'instant.
