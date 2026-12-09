# crypto.quandacheter.com : frais réels et historique des cours

Statut : en pause (décision de l’utilisateur, 9 décembre 2026). Rien n’est construit.

## Intention

Tester deux choses avec un petit produit isolé :
1. **un site à un seul sujet, sur son propre sous-domaine et avec sa propre interface**, pour voir s'il attire une audience à part de quandacheter.com ;
2. **un autre type d'affiliation** : des liens d'inscription vers des plateformes d'achat de crypto, et non plus des produits en magasin.

L'utilisateur a choisi la crypto en connaissant les réserves (conseil en investissement, règles de la FSMA, pas de saison prévisible).
Il a fixé le cadre : **pas de prévision ni de « bon moment pour acheter »**, avec les avertissements FSMA bien visibles.

## Le cœur (choisi par l'utilisateur : « Frais + historique »)

Sur quandacheter, on aide à acheter moins cher. Pour la crypto, le seul « moins cher » qu'on peut affirmer sans prédire le cours, ce sont **les frais**.

**1. Comparateur de frais (page d'accueil)**
- Entrée : un montant (50, 100, 500 ou 1 000 €, ou montant libre), une crypto (bitcoin par défaut) et un moyen de paiement (virement SEPA, Bancontact, carte).
- Sortie, plateforme par plateforme :
  - ce qu'on reçoit réellement (par exemple « 0,00104 BTC ») ;
  - le coût total en euros et en %, détaillé en frais affichés, frais de paiement et écart de prix (le « spread », mesuré) ;
  - le lien vers la plateforme.
- Tri par coût réel croissant. **Jamais par commission.**

**2. Historique des cours**
- Une page par crypto suivie : graphique en euros sur 1 mois, 1 an, 5 ans et depuis le début.
- Repères neutres : plus haut et plus bas sur la période, variation sur 1 an, volatilité décrite simplement (« a varié de plus de 10 % en une journée N fois cette année »).
- Aucune phrase qui suggère d'acheter ou d'attendre.

**3. Guides** (pédagogie, en français, pour la Belgique)
- Acheter son premier bitcoin en Belgique, pas à pas.
- Comprendre les frais et le spread.
- MiCA : comment vérifier qu'une plateforme est autorisée (registre de l'ESMA).
- Garder ses cryptos : plateforme ou portefeuille personnel.
- Fiscalité belge des cryptos, avec sources officielles (SPF Finances) et date de mise à jour.
- Arnaques courantes, avec renvoi vers la liste noire de la FSMA.

## Objectifs mesurables du test (3 mois)

- Visites et clics vers les plateformes, mesurés par le même système que quandacheter : D1 « clics » avec un emplacement `crypto-*`, et Cloudflare Web Analytics.
- Inscriptions et commissions lues dans les tableaux de bord des programmes d'affiliation acceptés.
- Positionnement Google sur « acheter bitcoin belgique », « frais bitvavo », « bitvavo ou kraken », etc.

## Ce qu'on ne fait pas

- Prévisions, signaux, « bon moment », « bas historique, c'est le moment », alertes de baisse de cours.
- Conseils personnalisés, portefeuilles types, rendement promis, staking ou « gains passifs » mis en avant.
- Produits dérivés, effet de levier, memecoins, nouvelles cryptos, ICO.
- Version néerlandaise (plus tard, si le test marche).
- Toute mention de crypto sur quandacheter.com, au-delà d'un éventuel lien en pied de page, à décider après le test.

## Ce qui ferait échouer le projet, même s'il fonctionne

- Un classement influencé par la commission ou une plateforme mise en avant sans être la moins chère.
- Une plateforme sans agrément MiCA valable pour la Belgique, ou figurant sur une liste d'avertissement de la FSMA.
- Une publicité non conforme au règlement FSMA sur la publicité pour les monnaies virtuelles : avertissement obligatoire absent ou mal placé, message qui minimise le risque, sentiment d'urgence.
- Des chiffres inventés ou périmés : frais non datés, spread non mesuré, cours sans source.

## Contraintes

- **Avertissement FSMA** : le texte exact imposé par le règlement de la FSMA sur la publicité pour les monnaies virtuelles, repris mot pour mot de la source officielle. Il apparaît sur chaque page et à côté de chaque lien vers une plateforme. À vérifier sur fsma.be avant publication.
- **Plateformes listées** : seulement celles qui ont un agrément MiCA (CASP) valable en Belgique, vérifié dans le registre de l'ESMA. L'entité et le pays d'agrément sont affichés sur la fiche. La FSMA n'a agréé aucune plateforme elle-même : elles le sont ailleurs dans l'EEE. Candidates : Bitvavo, Kraken, Bitpanda, Coinbase, Bitstamp. Binance est exclue tant qu'elle n'a pas d'agrément MiCA.
- **Frais** : grille publiée par chaque plateforme, relevée à la main avec la date et le lien de la page source. Revue chaque mois par le pilote.
- **Spread** : mesuré automatiquement sur les interfaces publiques de chaque plateforme (meilleur prix à l'achat comparé au prix médian du marché), relevé plusieurs fois par jour, moyenne affichée avec la date.
- **Cours** : source publique gratuite (API publique d'une plateforme ou agrégateur), citée sur chaque graphique.
- Pas de contournement de blocage anti-robot. Pas de collecte de données personnelles. Mêmes règles de vie privée que quandacheter (pas de cookie publicitaire, pas de bandeau nécessaire).
- Pas de construction complète sur le Mac de l'utilisateur. Tout se construit et se publie dans GitHub Actions.

## Les façons de construire (manière choisie : la 1)

1. **Petit site à part dans le même dépôt (choisi).**
   - Dossier `crypto/` : Next.js en export statique, interface et graphiques propres, sans les styles de quandacheter.
   - Tâche GitHub quotidienne pour les cours, plus une toutes les 3 heures pour le spread.
   - Publication sur Cloudflare à `crypto.quandacheter.com`.
   - On réutilise la publication, le suivi des clics et le pilote, tout en gardant le produit isolé.
2. **Variante de quandacheter** sur le modèle de la version néerlandaise et de la version France : rapide, mais même interface. Écartée, l'utilisateur veut une interface différente.
3. **Dépôt et hébergement séparés** : isolement total, mais il faudrait tout refaire en double (publication, mesures, secrets) pour un test. Écartée.

## Décidé

- Sujet : crypto, choisi par l'utilisateur malgré les réserves.
- Cœur : comparateur de frais réels, historique des cours et guides, choisi par l'utilisateur.
- Pas de prévision, avertissements FSMA, choisi par l'utilisateur.
- Construction : façon 1. C'est mon choix, l'utilisateur m'a laissé décider de la technique.
- Langue : français, public belge. C'est mon choix.
- Cryptos suivies au départ : bitcoin, ether, solana, XRP, USDC. C'est mon choix : les plus achetées par les débutants, et une stablecoin pour expliquer.

## Précisions (après relecture, mes choix)

- **Achat simple ou mode avancé** : le chiffre principal est le coût du parcours qu'un débutant suit vraiment (achat simple, avec le moyen de paiement choisi). Une seconde ligne montre le coût en mode avancé (carnet d'ordres) quand la plateforme en a un, avec un lien vers le guide qui l'explique.
- **Tranche de frais** : celle d'un nouveau client, au plus petit volume.
- **Spread non mesurable** : si une plateforme n'a pas d'interface publique de prix pour le parcours concerné, on affiche « écart non mesuré » et, si elle le publie, l'écart qu'elle annonce, avec la source. Ces plateformes passent après celles dont le coût est mesuré. On ne contourne jamais un blocage.
- **Plateformes** : on publie avec celles qui passent la vérification ESMA, au moins trois, sinon on attend. La vérification est refaite à chaque construction, via la liste des plateformes avec leur numéro d'agrément, et chaque mois par le pilote.
- **Avertissement FSMA** : je le relève sur fsma.be. Si le site bloque la lecture, je demande le texte à l'utilisateur. Une source secondaire ne suffit pas.
- **Liens** : le site part avec des liens simples. Ils deviennent des liens affiliés au fur et à mesure des acceptations, comme pour les magasins. La mention « lien partenaire » n'apparaît que sur les liens affiliés. Le classement ne change pas.
- **Technique** : un second projet Cloudflare et un emplacement `crypto-*` dans la table de clics existante. À confirmer en lisant le worker actuel.

## Ce que l'utilisateur doit faire lui-même

- S'inscrire aux programmes d'affiliation et accepter leurs conditions. C'est la création de compte en son nom : je prépare tout, il valide. Bitvavo verse 15 % des frais des personnes parrainées, Kraken et Bitpanda acceptent sur dossier.
- Ce qui touche aux paiements et à la fiscalité de ces revenus.

## Laissé au constructeur

- La direction visuelle : distincte de quandacheter, sobre, lisible, des graphiques qui inspirent confiance et non le casino.
- La bibliothèque de graphiques : légère, rendue côté client à partir de JSON statiques.
- La méthode exacte de mesure du spread et sa fréquence (dans la limite des conditions des interfaces publiques).
- La structure des adresses et le contenu des guides, en respectant les contraintes ci-dessus.
- L'enregistrement DNS de `crypto.quandacheter.com` et la configuration Cloudflare.
