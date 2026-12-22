# Audit GEO de quandacheter.com (et wanneerkopen.com en bref) — 22 décembre 2026

Lecture seule : aucun fichier du dépôt modifié, aucun commit. Pages relevées en ligne le 22/12/2026 entre 10 h 27 et 10 h 45 (agent « Mozilla/5.0 audit », 1 requête / 300 ms). Sorties brutes des scripts : `(dossier de travail)/out/`, pages HTML : `(dossier de travail)/html/`.

## 1. L'essentiel

1. **Les réponses IA de Google sont déjà le premier canal du site.** Search Console, du 28/11 au 21/12 : 208 clics et 5 632 affichages dans AI Overviews / AI Mode, soit 38 % des 546 clics du site pour 16 % de ses affichages (taux de clic 3,7 % contre 1,15 % hors IA). 80 % de ces clics viennent de France (167), 9 % de Belgique (18).
2. **La baisse vient surtout de la page PS5.** `/quand-acheter/ps5/` passe de 274 affichages IA (11–15 déc.) à 86 (16–20 déc.), et de 12 clics le 15/12 à 1 à 3 par jour ensuite. Depuis le 16/12, Google sert à la France la jumelle `/fr/quand-acheter/ps5/` (53 affichages le 20/12), qui renvoie aujourd'hui une **erreur 404**. Les affichages IA du site, eux, ne baissent pas (2 136 → 2 306) ; ce sont les clics qui baissent (83 → 62).
3. **Le chiffre que la page PS5 donne à citer est faux pour un lecteur.** Elle annonce « décembre, mois favorable » et « le moins cher en stock : 1 089 € chez Bol », alors que ses propres tableaux montrent une rupture (PS5 numérique : dernier prix 849 € chez Coolblue le 19/12) et que le guide du site rappelle un prix conseillé de 649,99 €. Une IA qui cite cette page donne un mauvais conseil.
4. **Aucun blocage technique trouvé** : 24 agents de robots d'IA reçoivent 200 sur 5 gabarits (plus 2 pages néerlandaises), pas d'en-tête `cf-mitigated`, pas de `noindex`/`nosnippet`, contenu présent dans le HTML sans JavaScript, FAQ visible identique au JSON-LD. Ce test ne dit rien de ce que Cloudflare fait aux vraies adresses des robots (§ 3.1).
5. **Hors de Google, le site n'existe pas encore comme entité.** 12 recherches web : aucune page du site, aucune mention du nom. JSON-LD Organization sans `sameAs`, éditeur anonyme, mentions légales de 39 mots. Le créneau est libre : à la question « site pour suivre les prix en Belgique, acheter ou attendre », la réponse obtenue dit n'en trouver aucun.
6. **Le test de citations payant n'a pas pu être fait** : l'outil `explore_prompt` exige une formule payante que le compte n'a pas (0 crédit dépensé). Remplacé par 6 recherches web ordinaires, qui ne sont qu'un substitut.

## 2. Scores mesurés par les scripts

| Dimension | Script | Résultat |
|---|---|---|
| robots.txt | `robots_checker.py` | 200 ; `User-Agent: *`, `Allow: /`, `Disallow: /api/bol` ; aucun des 24 robots d'IA n'a de règle propre (ils héritent de `*`, donc autorisés) |
| Accès des robots d'IA | `ai_bot_access.py` (search, user, training) | 24/24 « allowed » sur l'accueil, `/quand-acheter/ps5/`, `/meilleur-moment-pour-acheter/televiseurs/`, `/guides/vraie-promo/`, une fiche produit ; idem sur 2 pages de wanneerkopen.com |
| llms.txt | `llms_txt_checker.py --check-sitemap` | 100/100 ; 1 037 liens, 0 mort parmi ceux que le script contrôle. Contrôle manuel : 14 liens `.md` en 404 (§ 3.6) |
| Entité | `entity_checker.py` | 1 entité (Organization), 0 `sameAs`, pas de Wikidata ni de Wikipedia |
| Schéma | `validate_schema.py` | 100 sur les 12 pages, 0 erreur critique |
| Parité FAQ | `faq_parity.py` | 0 réponse du JSON-LD absente du texte visible (PS5 5 questions, iPhone 6, TV 8, soldes 3, guide PS6 1, fiche 5) |
| Extraits | `snippet_controls.py` | aucun `nosnippet`, `max-snippet`, `noarchive` ; aucun en-tête `X-Robots-Tag` sur les pages HTML |
| Lisibilité pour un agent | `agent_readability.py` | 0 bouton, 0 champ, 0 lien sans nom sur les 12 pages |
| IndexNow | `indexnow_checker.py` | clé en ligne (200, 32 octets) sur les deux domaines |
| Multimodal, autorité, score GEO global | — | non mesuré |

Citabilité (`citability_checker.py`, structure seulement ; le script ne juge pas si le passage répond à la question) :

| Page | Score | Mots | Titres en question | Note de l'auditeur (réponse citable ?) |
|---|---|---|---|---|
| Accueil | 89 | 1 837 | 11/23 | Faible : aucune phrase ne dit ce qu'est le site |
| /quand-acheter/ps5/ | 96 | 840 | 0/8 | Faible : réponse contredite par les données de la page |
| /quand-acheter/iphone/ | 98 | 1 913 | 1/14 | Moyen : prix datés, mais réponse = généralité + précaution |
| /meilleur-moment-pour-acheter/televiseurs/ | 93 | 6 656 | 1/24 | Bon : paragraphe « Mesuré au 22 décembre 2026 » chiffré |
| /soldes/ | non applicable (page liste) | 12 247 | 1/11 | Très bon : date complète en première phrase |
| /guides/ps5-ou-attendre-ps6/ | 98 | 586 | 3/11 | Bon : réponse, date, sources liées |
| /guides/vraie-promo/ | 96 | 767 | 0/11 | Moyen : chiffres propres en liste, sans phrase ; pas de FAQ |
| /methodologie/ | 100 | 514 | 1/9 | Bon : règles chiffrées ; manque la date de début des relevés |
| /a-propos/ | non applicable | 315 | 1/6 | Moyen : éditeur anonyme |
| Fiche produit (PS5 slim) | 100 | 855 | 0/8 | Bon : phrase datée et chiffrée ; « plus bas relevé » vient d'une archive |
| /baisses/ | 98 | 5 399 | 0/68 | Faible : liste, aucun passage à citer |

## 3. Constats, classés par gain attendu

### 3.1 La page PS5 a perdu sa place au profit d'une jumelle France qui est maintenant en 404

- **Constat.** `https://quandacheter.com/fr/quand-acheter/ps5/` répond 404, n'est pas dans `/fr/sitemap.xml`, et la page belge ne déclare plus de `hreflang="fr-FR"`. Search Console la montre pourtant affichée chaque jour du 15 au 20/12.
- **Preuve.** Search Console, toutes recherches, par jour :

| Jour | `/quand-acheter/ps5/` affichages (clics) | `/fr/quand-acheter/ps5/` affichages (clics) |
|---|---|---|
| 12/12 | 101 (2) | — |
| 13/12 | 102 (4) | — |
| 14/12 | 92 (0) | — |
| 15/12 | 117 (12) | 6 (1) |
| 16/12 | 47 (1) | 53 (1) |
| 17/12 | 21 (1) | 58 (0) |
| 18/12 | 31 (1) | 44 (3) |
| 19/12 | 18 (2) | 49 (0) |
| 20/12 | 12 (3) | 53 (0) |

  Côté IA seulement : page belge 274 affichages et 10 clics du 11 au 15/12, 86 et 3 du 16 au 20/12 ; jumelle France 1 puis 64 affichages. `curl` du 22/12 : 404, `<html lang="fr-FR">`, « Page introuvable ». Le dossier `out/fr/quand-acheter/ps5` n'existe pas dans l'export local du 22/12.
- **Cause dans le code.** `src/lib/france.ts`, fonction `versFr` : une page « Quand acheter » n'a de jumelle France que si la famille compte au moins 3 fiches livrables en France. Quand elle repasse sous le seuil, la page disparaît sans redirection.
- **Impact.** La page la plus citée du site (519 affichages IA et 19 clics IA depuis le lancement) a été remplacée pour le public français par une adresse qui renvoie une erreur. C'est la perte la plus nette trouvée dans cet audit.
- **Correctif.** Changement n° 1 du § 7.
- **Confiance.** 404 et chronologie : confirmé. Lien de cause à effet avec la baisse des clics : probable (la rupture de stock PS5 joue aussi).
- **Indicateur.** Affichages et clics des deux adresses dans Search Console ; nombre d'adresses `/fr/` en 404 parmi celles qui ont des affichages sur 28 jours (doit être 0).

### 3.2 La réponse de la page PS5 contredit ses propres données

- **Constat.** Les 100 premiers mots disent : « Mois habituellement favorable : décembre, ce mois-ci (repère habituel, pas encore mesuré par nos relevés). Les meilleures offres arrivent autour du Black Friday et avant Noël […] ». Suit « Les moins chers en stock » : pack PS5 Slim 1 089 € chez Bol, PlayStation 5 1 199 € chez Bol, PS5 Pro 1 959 € chez Bol.
- **Preuve, sur la même page.** Tableau « PS5 seule ou en pack » : PS5 numérique « en rupture, dernier prix connu 849 € le 19 décembre 2026, chez Coolblue » ; « 7 offres en stock à plus de 1,5 fois le prix de la moins chère de sa version (prix anormalement hauts) sont écartées ». Tableau « Prix par modèle » : 499,99 €, 549,99 €, 599,99 € et 649,99 € chez DreamLand, sans mention de stock. La fiche de la PS5 Édition Digital écrit « Le moins cher en stock aujourd'hui : DreamLand, à 499,99 € » avec un relevé du 16 décembre. Le guide `/guides/ps5-ou-attendre-ps6/` donne le prix conseillé : 649,99 € avec lecteur, 599,99 € en numérique depuis le 2 avril 2026. La FAQ balisée répète « le moins cher en stock est Pack Sony Playstation 5 Slim, Noir, Blanc, 16384 Mo, GDDR6, 448 Go/s, AMD, à 1 089,00 € chez Bol ».
- **Ce que citent les autres.** Recherche « quand acheter une PS5 en Belgique » : la réponse s'appuie sur un petit site belge (blog.iambeezy.app) qui écrit que la PS5 est en rupture en Belgique depuis la sortie de GTA VI le 19 novembre 2026 (non vérifié ici). Le site a la donnée pour le dire, mais sa phrase de tête dit l'inverse.
- **Impact.** Sur la page la plus exposée aux réponses IA, le passage repris est soit une généralité de calendrier, soit un prix de revendeur tiers deux fois au-dessus du prix conseillé. Risque de citation qui décrédibilise le site, et clics perdus au profit de pages qui décrivent la situation réelle.
- **Correctif.** Changement n° 2 du § 7 : une phrase-réponse construite sur les relevés (stock, prix, date, magasin), la précaution une seule fois, et le même filtre « prix anormalement hauts » pour le bloc du haut, la FAQ et le tableau.
- **Confiance.** Contradiction : confirmée. Cause (offres DreamLand non relevées depuis le 16/12, vendeurs tiers de Bol) : hypothèse, à vérifier dans les données.
- **Indicateur.** Clics IA de `/quand-acheter/ps5/` ; nombre de pages « Quand acheter » dont le prix de tête dépasse 1,5 fois le plus bas relevé de la famille.

### 3.3 Cloudflare : rien ne bloque depuis cette machine, à confirmer dans le tableau de bord

- **Constat.** 24 agents × 5 gabarits : 200 partout, même taille que pour un navigateur. Avec les chaînes d'agent complètes de GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, Perplexity-User, bingbot, Bytespider, CCBot, Amazonbot et Applebot-Extended sur `/soldes/` : 200, 1 038 557 octets, `cf-cache-status: HIT`, aucun en-tête `cf-mitigated`, `x-robots-tag`, `content-signal` ni `server-timing`. Le robots.txt servi ne contient ni bloc « Cloudflare Managed Content » ni ligne `Content-Signal` : la règle gérée de robots.txt est donc désactivée.
- **Limite.** Ces requêtes partent de ma machine, pas des adresses publiées par OpenAI, Anthropic, Perplexity ou Microsoft. Cloudflare reconnaît les vrais robots par leur adresse et peut leur appliquer une autre règle. Un 200 ici ne prouve donc pas que GPTBot reçoit 200.
- **À vérifier par le propriétaire** (les libellés varient selon la version du tableau de bord) :
  1. Domaine quandacheter.com → **Security → Settings** (ancienne navigation : **Security → Bots**) : « Bot Fight Mode », « Block AI bots » (doit être sur « Do not block »), « AI Labyrinth » (désactivé), « Manage robots.txt » ou « Instruct AI bot traffic with robots.txt » (désactivé).
  2. Domaine → **AI Crawl Control** (ancien nom « AI Audit ») : onglet « Crawlers », chaque robot doit être sur « Allow » ; onglet « Metrics », requêtes par robot et part de réponses 403.
  3. Domaine → **Security → Analytics** (ou **Events**) : filtrer sur « User agent contains » GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot, bingbot, puis lire « Action taken ». Une action « Block » ou « Managed challenge » sur ces agents est un blocage réel.
  4. Domaine → **Security → WAF → Custom rules** et **Rate limiting rules** : aucune règle sur l'agent ou sur `cf.client.bot`.
  5. Refaire les mêmes contrôles pour wanneerkopen.com : les réglages sont par domaine.
  Depuis juillet 2025, Cloudflare propose de bloquer les robots d'IA à la création d'un domaine : un domaine ajouté fin 2026 peut l'avoir activé sans que personne l'ait choisi.
- **Impact.** Si « Block AI bots » est actif, ChatGPT, Perplexity et Claude ne peuvent pas lire le site, quelles que soient les autres corrections.
- **Confiance.** Aucun blocage visible : confirmé depuis cette machine. Aucun blocage des vrais robots : hypothèse.
- **Indicateur.** Requêtes par robot et part de 200 dans AI Crawl Control → Metrics.

### 3.4 Le site n'est pas une entité reconnaissable et son éditeur est anonyme

- **Constat.** JSON-LD Organization (`src/app/layout.tsx:75`) : `name`, `url`, `logo`, `description`, `areaServed`, `publishingPrinciples`, `contactPoint` (adresse de la page contact). Absents : `sameAs`, `alternateName`, `foundingDate`, `founder`, `email`, lien avec wanneerkopen.com. WebSite + SearchAction : présents et valides. Auteur des guides : `Organization` seulement (`author`, `publisher`, `reviewedBy` pointent tous vers le site).
- **Pages de confiance.** `/a-propos/` (315 mots) : « Un particulier, en Belgique, à titre personnel », sans nom, et renvoie aux mentions légales pour « les détails ». `/mentions-legales/` (39 mots) : même phrase, une adresse de contact, l'hébergeur ; ni nom, ni adresse, ni numéro d'entreprise. `/methodologie/` (514 mots) : règles chiffrées (médiane sur 18 mois, 14 jours de relevés, seuils de 1 %, 2 %, 5 %, 10 %), mais ni date de début des relevés, ni nombre de produits, ni date de mise à jour, ni limites (vendeurs tiers de Bol, offres non revues).
- **Présence hors site.** 6 recherches web : `"quandacheter.com"`, `"QuandAcheter" suivi de prix Belgique`, `site:quandacheter.com`, QuandAcheter + YouTube / LinkedIn / Crunchbase / Wikidata, chaîne YouTube Shorts, `"wanneerkopen.com"`. Aucune page du site, aucun profil, aucune mention de presse. Le dépôt ne contient aucune adresse de profil social (seulement `youtube.com/shorts/`), et le pied de page n'en affiche aucune, alors que `scripts/youtube.mjs` publie des Shorts sur une chaîne « QuandAcheter ».
- **Nom ambigu.** « quand acheter » est une expression courante : les moteurs ont renvoyé des pages qui contiennent « quand » ou « acheter », jamais la marque. Sans `alternateName`, sans profils liés et sans phrase de définition, rien ne distingue le nom propre de la question.
- **Impact.** ChatGPT cite surtout des sources officielles et des marques identifiées (constat du document néerlandais du 20/12). Un site sans éditeur nommé ni profil externe a peu de chances d'être retenu comme source sur des prix.
- **Correctif.** Changements n° 3, 6 et 7 du § 7. Nommer une personne responsable est une décision de l'éditeur ; à défaut, donner au moins une forme juridique exacte (« personne physique, Belgique ») et un numéro d'entreprise s'il existe. En droit belge, un site qui perçoit des commissions d'affiliation doit en principe identifier son exploitant (Code de droit économique, livre XII) : à faire vérifier.
- **Confiance.** Confirmé pour le JSON-LD et les pages. Probable pour l'absence hors site : l'outil de recherche est américain et ne reflète ni Bing ni Google Belgique.
- **Indicateur.** Nombre de `sameAs` valides ; part de requêtes de marque dans Search Console ; résultat d'une recherche « QuandAcheter » dans Bing et Google.

### 3.5 Bing, donc ChatGPT et Copilot : état inconnu, et IndexNow oublie les guides

- **Constat.** IndexNow : clé `3aa1ae28757ff51e4f4707c3baf14a87.txt` en ligne sur les deux domaines ; `scripts/indexnow.mjs` est lancé chaque jour à 14 h 40 par une tâche planifiée du serveur (`serveur/installer.sh:32`, `serveur/releve.sh:15`). Le dépôt n'a pas de dossier `.github/workflows`. Le script signale les fiches dont le prix a changé et les pages hors fiches, sauf celles que filtre `PAS = /\/guides\/.|contact|mentions|robot/` : **un guide nouveau ou modifié n'est jamais signalé**, sauf lancement manuel avec `ALL=1`.
- **Bing Webmaster Tools.** Pas de balise `msvalidate.01`, pas de `/BingSiteAuth.xml`. Une validation par DNS ou par import depuis Search Console reste possible et ne se voit pas de l'extérieur.
- **Présence dans l'index.** `site:quandacheter.com` par l'outil de recherche : 0 page du domaine. Une requête directe à Bing depuis un script renvoie des résultats sans rapport (Bing sert des leurres aux clients automatisés) : test non concluant. DuckDuckGo a refusé la requête.
- **Plan du site.** `/sitemap.xml` : 200, 6,5 Mo, 44 088 adresses (sous les limites de 50 000 et 50 Mo, mais proche de la première) ; `/fr/sitemap.xml` : 200, 1 202 adresses. Les 14 guides fusionnés le 22/12 y figurent encore alors qu'ils redirigent en 301.
- **Impact.** ChatGPT et Copilot s'appuient sur l'index de Bing. Si le site n'y est pas validé et que ses guides n'y sont pas poussés, il ne peut pas y être cité.
- **Correctif.** Valider les deux domaines dans Bing Webmaster Tools (import depuis Search Console), y soumettre les plans de site, lire « Site Explorer » et le rapport IndexNow. Changement n° 8 du § 7.
- **Confiance.** IndexNow et filtre des guides : confirmé. Absence de Bing : hypothèse.
- **Indicateur.** Pages indexées et « AI Performance » dans Bing Webmaster Tools ; réponse 200 ou 202 d'IndexNow dans `releve.log`.

### 3.6 Fichiers pour les assistants : utiles, mais mal servis et en partie périmés

- **llms.txt** : 200, 189 Ko, 1 072 lignes, 10 sections, daté du relevé du jour (« 45384 produits, dernier relevé le 2026-12-22 »). Servi en `content-type: text/plain` **sans jeu de caractères** : le script l'a lu en « relevÃ©s chaque jour ». La route déclare bien `charset=utf-8`, mais l'export statique ne garde pas cet en-tête et `public/_headers` ne le fixe que pour `/md/*`.
- **Liens `.md`.** Les 77 adresses `/md/guides/….md` de llms.txt testées une à une : 63 en 200, **14 en 404** (airfryer-capacite, aspirateur-balai-autonomie, capteur-plein-format, codecs-bluetooth, ecran-oled-marquage, ipad-ou-android, macbook-quand-acheter, machine-a-cafe-lait, pack-console-ou-seule, pc-portable-ecran, preparer-black-friday, robot-tapis-poils, singles-day-cyber-monday, version-4g-montre). Ce sont les guides fusionnés le 22/12 : leur page HTML redirige en 301, mais llms.txt et sitemap.xml les listent encore. Il peut s'agir d'un déploiement en cours : à recontrôler.
- **llms-full.txt** : 200, **10,6 Mo**, 42 733 fiches en une seule réponse. Aucun assistant ne peut le charger en entier. Il contient des lignes incohérentes : « 2 459,99 € chez Bol, 2 599 € chez Coolblue ; plus bas connu 2 599 € » (ASUS ROG Xbox Ally X20) ou « 219,99 € chez DreamLand […] ; plus bas connu 239,83 € » (Switch Lite Jaune). Cause : `lo = Math.min(...p.history.map((h) => h.p))` ne regarde que l'historique du magasin principal (`src/app/llms-full.txt/route.ts`).
- **Version Markdown.** Elle n'existe que pour les guides. Les pages HTML ne l'annoncent pas : ni `<link rel="alternate" type="text/markdown">`, ni en-tête `Link`. Une requête avec `Accept: text/markdown` reçoit du HTML. Le fichier `.md` d'un guide est propre (en-tête de données, `mis_a_jour`, sources) et porte `X-Robots-Tag: noindex`, ce qui est voulu.
- **Description.** llms.txt dit « Prix high-tech » alors que le site suit aussi jouets, meubles, animalerie et bricolage.
- **Impact.** Google ignore llms.txt (confirmé par Google en juin 2026) ; ces fichiers ne servent qu'aux autres assistants et aux agents. Leur gain est donc modeste, mais un prix « plus bas connu » supérieur au prix du jour abîme la confiance dans tous les chiffres.
- **Correctif.** Changements n° 4 et 5 du § 7.
- **Confiance.** Confirmé.
- **Indicateur.** `curl -sI /llms.txt` contient `charset=utf-8` ; 0 lien en 404 ; taille du plus gros fichier texte sous 500 Ko.

### 3.7 Lisibilité pour un agent : le contenu est là, mais noyé dans le poids des pages

- **Sans JavaScript.** Prix du jour, verdict, tableaux et FAQ sont dans le HTML servi. Dans le texte de la page, le contenu principal commence au caractère 493 : la réponse tient dans les 1 000 premiers caractères de texte.
- **Dans le flux d'octets.** `<main>` commence vers le 13e Ko et se termine au 36e Ko sur `/quand-acheter/ps5/` ; viennent ensuite le pied de page (8 Ko), le méga-menu (52 Ko), puis les données de React. Un lecteur qui tronque à 100 Ko garde tout le contenu des pages éditoriales. Sur `/soldes/` et `/meilleur-moment-pour-acheter/televiseurs/`, `<main>` s'étend jusqu'à 280 et 308 Ko : la FAQ du bas peut être coupée.
- **Poids.**

| Page | Total | Données React (`__next_f`) | HTML du contenu (`<main>`) | Texte du contenu |
|---|---|---|---|---|
| /mentions-legales/ (39 mots) | 206 Ko | 134 Ko (65 %) | moins de 1 Ko | moins de 1 Ko |
| /quand-acheter/ps5/ | 268 Ko | 173 Ko (64 %) | 19 Ko | 5 Ko (2 %) |
| /guides/vraie-promo/ | 266 Ko | 173 Ko (65 %) | 19 Ko | 6 Ko (2 %) |
| Fiche produit | 285 Ko | 177 Ko (61 %) | 31 Ko | 7 Ko (2 %) |
| Accueil | 536 Ko | 345 Ko (64 %) | 119 Ko | 17 Ko (3 %) |
| /baisses/ | 840 Ko | 552 Ko (65 %) | 212 Ko | 39 Ko (4 %) |
| /soldes/ | 1 014 Ko | 673 Ko (66 %) | 267 Ko | 73 Ko (7 %) |
| /meilleur-moment-pour-acheter/televiseurs/ | 1 055 Ko | 691 Ko (65 %) | 240 Ko | 44 Ko (4 %) |

  Toute page porte un socle d'environ 200 Ko (méga-menu en HTML, puis le même contenu en données React). La page 404 pèse 210 Ko.
- **Tableaux.** Tous ont des `<th>`, aucun n'a de `<caption>` (2 tableaux sur la page PS5, 7 sur la fiche, 3 sur `/soldes/`). `/baisses/`, l'accueil et `/barometre/` n'ont aucun tableau.
- **Dates.** 1 à 3 éléments `<time>` par page. Aucune date `Last-Modified` dans les en-têtes (un `etag` seulement).
- **Méthode liée.** Lien vers `/methodologie/` dans le contenu : oui sur la fiche (« Avis calculé sur 15 prix relevés depuis… Notre méthode ») et les guides, **non** sur `/quand-acheter/…`, `/meilleur-moment-pour-acheter/…`, `/soldes/`, `/baisses/`.
- **Impact.** Faible pour Google, qui lit tout. Réel pour les lecteurs à budget limité (agents, récupération en direct par ChatGPT ou Perplexity), qui paient 95 % de bruit.
- **Correctif.** Changements n° 9 et 10 du § 7 ; l'allègement du socle est un chantier à part, déjà noté dans le document néerlandais.
- **Confiance.** Confirmé.
- **Indicateur.** Poids HTML médian des pages éditoriales ; position en octets de la fin de `<main>`.

### 3.8 Citabilité, gabarit par gabarit

- **Précaution répétée.** Sur `/quand-acheter/ps5/`, « repère habituel, pas encore mesuré par nos relevés » apparaît 5 fois : sous le titre, sous le calendrier, deux fois dans la FAQ, et dans la balise de description. C'est honnête, mais la phrase qu'une IA extrait est alors une réserve et non une réponse.
- **Noms de produits.** « Pack Sony Playstation 5 Slim, Noir, Blanc, 16384 Mo, GDDR6, 448 Go/s, AMD » est le nom repris dans la FAQ balisée. La version néerlandaise de la même page affiche « PlayStation 5 Digital Edition, Slim, Bundel met 2 Dualsense » : le nom français vient d'un flux et n'est pas citable tel quel.
- **Archive présentée comme relevé.** Fiche PS5 slim : « Le prix est 123 % au-dessus du plus bas relevé », alors que ce plus bas (538 € le 21 juillet 2024) est marqué « Ancien prix » dans le tableau et vient d'une archive publique. Le verdict « Attendre » repose donc sur un prix que le site n'a pas relevé lui-même. La description du JSON-LD Product reprend la même formule.
- **Chiffres propres enfouis.** `/guides/vraie-promo/` affiche en liste : 13 112 modèles suivis depuis 14 jours, 2 596 (20 %) au plus bas après une baisse, 5 958 (45 %) à prix stable, baisse médiane de 5 %. Aucune phrase ne les relie. La page TV garde dans sa FAQ le meilleur chiffre du site : « Sur 83 téléviseurs comparés chez Coolblue, 74 coûtaient plus cher deux semaines après le Cyber Monday 2026, et la moitié avaient pris plus de 12 % ».
- **Compteurs qui se contredisent.** Page TV : « 647 produits suivis », « 631 fiches en stock », « 470 modèles suivis », « 418 modèles en stock », « 28 au plus bas après une baisse », « 45 modèles à un prix bas ». Chaque nombre mesure autre chose, mais rien ne le dit.
- **Ce qui est déjà bon.** `/soldes/` (date complète en première phrase, bloc « L'essentiel », lien vers le SPF Économie), le guide PS6 (réponse, date, trois sources liées), le paragraphe « Mesuré au 22 décembre 2026 » de la page TV, la phrase datée de la fiche produit.
- **Confiance.** Confirmé.
- **Indicateur.** Pour chaque gabarit, présence d'une phrase de 40 à 80 mots avec date, chiffre, magasin et lien vers la méthode dans les 150 premiers mots.

### 3.9 Cinq passages réécrits, avec les seules données affichées le 22/12

**/quand-acheter/ps5/**
- Aujourd'hui : « Mois habituellement favorable : décembre, ce mois-ci (repère habituel, pas encore mesuré par nos relevés). Les meilleures offres arrivent autour du Black Friday et avant Noël, souvent sous forme de packs. Le reste de l'année, le prix bouge peu. »
- Proposé (environ 70 mots) : « Au 22 décembre 2026, mieux vaut attendre pour acheter une PS5 en Belgique. La PS5 numérique est en rupture chez les magasins suivis (dernier prix relevé : 849 € chez Coolblue le 19 décembre) et la moins chère en stock, un pack PS5 Slim, coûte 1 089 € chez Bol, alors que Sony conseille 649,99 € avec lecteur et 599,99 € en numérique depuis le 2 avril 2026. Source : relevés quotidiens de QuandAcheter (méthode). »
- La mention des mois favorables descend sous le calendrier, une seule fois.

**Fiche /produit/playstation-5-modele-slim-0711719577171/**
- Aujourd'hui : « PlayStation 5 (modèle slim) coûte 1 199,00 € chez Bol au 22 décembre 2026. Depuis le 21 juillet 2024, les prix vont de 538,00 € à 1 339,99 €. »
- Proposé (environ 65 mots) : « Au 22 décembre 2026, la PlayStation 5 modèle slim (1 To) coûte 1 199 € chez Bol, seul magasin suivi à l'avoir en stock. Sur nos 14 relevés quotidiens depuis le 7 décembre 2026, son prix a varié de 1 199 € à 1 339,99 €. Le plus bas connu, 538 € le 21 juillet 2024, vient d'une archive publique et non de nos relevés. Notre avis : attendre. »

**/meilleur-moment-pour-acheter/televiseurs/**
- Aujourd'hui : « Prochain mois habituellement favorable : janvier. Sur l'année : janvier, mars et novembre (repère habituel, pas encore mesuré par nos relevés) », puis le paragraphe « Mesuré au 22 décembre 2026 ».
- Proposé (environ 70 mots) : « Le meilleur moment pour acheter une télévision en Belgique est habituellement janvier, pendant les soldes d'hiver (dès le 2 janvier 2027), puis mars et novembre. Au 22 décembre 2026, 28 des 187 téléviseurs que QuandAcheter suit depuis au moins 14 jours sont à leur plus bas relevé après une baisse. Sur 83 téléviseurs comparés chez Coolblue, 74 coûtaient plus cher deux semaines après le Cyber Monday 2026. »

**/soldes/**
- Aujourd'hui : « Les soldes d'hiver 2027 en Belgique commencent le samedi 2 janvier 2027 et se terminent le dimanche 31 janvier 2027. C'est un jour plus tôt que d'habitude : le 3 janvier 2027 tombe un dimanche. »
- Proposé : garder ces deux phrases et ajouter la source et la règle du prix barré : « […] le 3 janvier 2027 tombe un dimanche (source : SPF Économie). Pendant les soldes, le prix barré doit être le plus bas pratiqué pendant les 30 jours qui précèdent la réduction. » Le lien vers economie.fgov.be existe déjà plus bas ; il gagne à être dans la phrase.

**/guides/vraie-promo/**
- Aujourd'hui : « Une vraie promotion se mesure au prix le plus bas des 30 jours précédents, que le vendeur doit prendre comme référence en Europe. Un prix conseillé barré ne prouve pas une baisse. » Les chiffres du site sont plus bas, en liste.
- Proposé, à ajouter juste après (environ 50 mots) : « Sur les 13 112 modèles que QuandAcheter suit depuis au moins 14 jours, 2 596 (20 %) sont au plus bas après une baisse et 5 958 (45 %) n'ont pas changé de prix ; la baisse médiane est de 5 %. Chiffres du relevé du {date du relevé}, magasins belges suivis (méthode). » La date doit être celle du calcul, que la page n'affiche pas à côté de ces chiffres.

**Accueil** (en plus des cinq) : sous le titre, aucune phrase ne définit le site. Proposé (environ 45 mots, repris de `/a-propos/`) : « QuandAcheter est un site belge indépendant qui relève chaque jour le prix de 45 384 produits chez Bol, Coolblue, DreamLand, IKEA, Maxi Zoo, Mr Bricolage, Vanden Borre et Zooplus, garde leur historique et dit s'il vaut mieux acheter maintenant ou attendre. »

## 4. Search Console, côté IA (AI Overviews et AI Mode)

Propriété `sc-domain:quandacheter.com`, `scope: generativeAi`, du 28/11 au 21/12/2026 (les 3 derniers jours sont incomplets).

- Total : 5 632 affichages, 208 clics, taux de clic 3,7 %. Tout le site : 35 041 affichages, 546 clics.
- Premier affichage IA le 30/11 ; 15 le 03/12 ; 144 le 06/12 ; pic à 510 les 15 et 16/12 ; 407 à 461 par jour du 17 au 20/12. Clics : pic à 24 le 15/12, puis 14, 8, 14, 14, 12.
- Par pays : France 4 217 affichages et 167 clics ; Belgique 777 et 18 ; Canada 222 et 15 ; Suisse 102 et 1.
- Par gabarit, du 16 au 20/12 : `/meilleur-moment-pour-acheter/` 646 affichages (21 clics), `/quand-acheter/` 392 (14), `/soldes/` 282 (3), `/produit/` 274 (7), `/fr/meilleur-moment-pour-acheter/` 190 (9), `/comparer/` 164 (1), `/guides/` 148 (2), `/fr/quand-acheter/` 110 (4).
- Pages en tête depuis le lancement : `/quand-acheter/ps5/` 519 affichages et 19 clics ; `/soldes/` 294 et 2 ; `/quand-acheter/switch-2/` 183 et 8 ; `/meilleur-moment-pour-acheter/televiseurs/` 157 et 2 ; `/soldes/dates/` 142 et 2 ; `/meilleur-moment-pour-acheter/consoles/` 140 et 5 ; `/meilleur-moment-pour-acheter/tablettes/` 136 et 6 ; `/quand-acheter/samsung-galaxy/` 127 et 6 ; `/fr/meilleur-moment-pour-acheter/televiseurs/` 116 et 8.
- Entre les 11–15/12 et les 16–20/12. Pertes : `/quand-acheter/ps5/` 274 → 86, `/soldes/` 155 → 108, `/fr/meilleur-moment-pour-acheter/smartphones/` 48 → 5, `/quand-acheter/samsung-galaxy/` 51 → 24, `/quand-acheter/tv-sony/` 28 → 8. Gains : `/soldes/dates/` 0 → 139, `/fr/quand-acheter/ps5/` 1 → 64, `/fr/meilleur-moment-pour-acheter/televiseurs/` 30 → 77, `/meilleur-moment-pour-acheter/televiseurs/` 49 → 90, `/meilleur-moment-pour-acheter/tablettes/` 35 → 73.
- Lecture. Le public des réponses IA est français à 75 %, et il arrive sur des pages aux prix et aux magasins belges. `/soldes/` a 294 affichages pour 2 clics : la réponse IA suffit au lecteur, la page n'offre rien de plus à venir chercher dans l'extrait. `/soldes/dates/` prend des affichages à `/soldes/` sur la même question.
- Le document néerlandais du 20/12 donnait 4 700 affichages et 184 clics : même ordre de grandeur, deux jours plus tôt.

## 5. Test de citations

- **Outil prévu.** Estimation gratuite : 7 questions sur ChatGPT, Perplexity et AI Overviews = 448 crédits (hors budget) ; ChatGPT seul = 42 crédits. L'appel `explore_prompt` a été refusé : « Prompt Explorer needs a paid OpenSEO plan ». **0 crédit dépensé.**
- **Substitut** : 6 recherches web ordinaires (outil américain, une seule passe). Ce n'est pas une mesure de citations par ChatGPT ou Perplexity.

| Question | Site cité ? | Sources reprises | Forme des pages reprises |
|---|---|---|---|
| quand acheter une PS5 en Belgique | Non | blog.iambeezy.app, direct.playstation.com, chocobonplan.com, test-achats.be, dhnet.be | Fait daté en première phrase (rupture depuis le 19/11/2026), prix relevés avec leur date, conseil pratique |
| quand commencent les soldes d'hiver 2027 en Belgique | Non | bruxelles.be, SPF Économie, blog.iambeezy.app, parismatch.be | Date complète dans la première phrase, source officielle |
| comment reconnaître une vraie promo | Non | test-achats.be, quechoisir.org, rtbf.be, info.gouv.fr, economie.gouv.fr | Règle des 30 jours, liste de signaux, chiffre propre (« taux d'infraction entre 5 et 10 % ») |
| historique de prix Coolblue | Non | coolblue.be (aide), test-achats.be, Wikipedia | Aucune page ne répond à la question : place libre |
| meilleur moment pour acheter une télévision | Non | test-achats.be, techradar, quechoisir.org, which.co.uk, dealabs.com | Mois nommés, raison (sortie des gammes), articles souvent anciens (2016 à 2021) |
| site pour suivre les prix en Belgique, acheter ou attendre | Non | dealabs.com (Keepa, idealo), test-achats.be | La réponse dit ne trouver aucun site belge qui combine historique et conseil |

- Tweakers, Kieskeurig, PriceRunner et lesnumeriques n'apparaissent dans aucune des 6 réponses ; Test-Achats dans 5.
- Deux ouvertures nettes : « historique de prix Coolblue » et « site pour suivre les prix en Belgique ». Le site a le contenu pour la seconde (accueil, À propos) et rien pour la première.
- La question sur l'iPhone 17 n'a pas été posée (budget de 6 recherches).

## 6. wanneerkopen.com, en bref

Pages lues : accueil, `/wanneer-kopen/ps5/`, `/solden/`, `/over-ons/`, `/methode/`, `/gidsen/vraie-promo/`.

- **Accès.** robots.txt identique (un seul plan de site). 24 agents sur 24 en 200 sur `/wanneer-kopen/ps5/` et `/solden/`. Mêmes en-têtes, aucun `cf-mitigated`. Clé IndexNow en ligne. Réglages Cloudflare à vérifier séparément.
- **Lisibilité.** Même socle : 208 Ko pour `/over-ons/`, 258 Ko pour la page PS5, 1 018 Ko pour `/solden/` ; 64 à 65 % de données React. Schéma 100, FAQ identique au texte visible (PS5 5 questions, solden 6).
- **llms.txt.** 100/100, 986 liens, 22 hors plan de site, 0 mort ; les `.md` sont sous `/md/gidsen/` et répondent 200. Même défaut de jeu de caractères (« BelgiÃ« »).
- **Entité.** Organization avec une description en néerlandais, sans `sameAs` ni `alternateName`, sans lien déclaré avec quandacheter.com. Éditeur anonyme.
- **Ce qui diffère.** `/over-ons/` annonce 43 840 produits, llms.txt 40 226 : deux chiffres pour la même affirmation. Magasins cités : Bol, Coolblue, IKEA, Maxi Zoo, Vanden Borre, Zooplus (ni DreamLand ni Mr Bricolage). Adresses de guides restées en français (`/gidsen/vraie-promo/`, `/gidsen/eviter-faux-sites/`). `hreflang="nl"` et non `nl-BE`. Plan de site de 12 613 adresses contre 44 088. Noms de produits plus propres qu'en français. Même défaut de fond sur la page PS5 : « € 1.089,00 bij Bol » en tête et la précaution répétée.

**Document du 20/12 (`docs/seo/2026-12-20-geo-aeo-wanneerkopen.md`) : ce qui a été appliqué.**

| Recommandation | Site néerlandais | Site français |
|---|---|---|
| Liens de guides de llms.txt en 404 | Corrigé (0 mort) | Régression le 22/12 : 14 `.md` en 404 après la fusion des guides |
| Entité de marque (`sameAs`, `alternateName`, lien entre les deux sites) | Description néerlandaise faite ; le reste non | Non appliqué |
| Pages de 0,5 à 1 Mo, méga-menu chargé une fois | Non appliqué | Non appliqué |
| Validation Bing Webmaster Tools | Non visible de l'extérieur | Non visible de l'extérieur |
| Précaution répétée dans les 60 premiers mots | Non appliqué | Non appliqué (5 occurrences sur la page PS5) |
| Définition du site sur l'accueil, 3 ou 4 questions | Non appliqué | Non appliqué |
| Tableau sur le baromètre, petit fichier de données | Non appliqué | `/barometre/` : JSON-LD Dataset présent, aucun tableau |
| `datePublished` distinct, `hreflang` `nl-BE` | `hreflang` toujours `nl` | `datePublished` rendu conditionnel dans le code des guides |

## 7. Dix changements à faire dans le code, du plus rentable au moins rentable

**1. Ne plus laisser une jumelle France tomber en 404** — `src/lib/france.ts` et le fichier de redirections.
Quand `versFr("/quand-acheter/<slug>/")` renvoie `null` pour une famille que `indexee(f)` garde ouverte en Belgique, écrire au moment de l'export une ligne dans `_redirects` :
```
/fr/quand-acheter/ps5/ /quand-acheter/ps5/ 302
```
Même règle pour `/fr/comparer/…` et `/fr/produit/…` fermées. 302 et non 301 : la jumelle peut rouvrir quand le stock revient. À faire tout de suite à la main pour la PS5 dans `public/_redirects`.

**2. Une phrase-réponse tirée des relevés en tête de « Quand acheter »** — `src/app/quand-acheter/[slug]/page.tsx`, lignes 55, 115–121, 140, 150–152.
- Remplacer le paragraphe `qa-vd` + `lead` par une phrase construite sur `moins`, `floor` et l'état du stock, dans cet ordre : date, verdict, prix le plus bas en stock et magasin, rupture éventuelle avec dernier prix relevé, lien vers `/methodologie/`. Modèle : `Au {date}, {verdict}. {Le moins cher en stock} coûte {prix} chez {magasin} ; le plus bas relevé de la famille est {prix} le {date}. Source : relevés quotidiens de QuandAcheter (méthode).`
- Quand toutes les offres en stock dépassent 1,5 fois le plus bas relevé (le filtre de `accroche`, ligne 55), ne pas afficher de « moins cher en stock » : écrire `en rupture ou à prix anormalement haut chez les magasins suivis` et donner le dernier prix relevé avant la rupture. Appliquer le même filtre à `trois` (ligne 140) et à la question « Où acheter … le moins cher ? » (ligne 120).
- Garder « repère habituel, pas encore mesuré par nos relevés » une seule fois, sous le calendrier (ligne 169) ; la retirer de la ligne 86 (description), de la ligne 118 et de `f.answer` dans `config/families.mjs:28`.

**3. Donner une identité à l'Organization** — `src/app/layout.tsx:75`. Remplacer l'objet par :
```json
{ "@type": "Organization", "@id": "https://quandacheter.com/#org",
  "name": "QuandAcheter",
  "alternateName": ["quandacheter.com", "Quand Acheter"],
  "url": "https://quandacheter.com/",
  "logo": "https://quandacheter.com/icones/512.png",
  "description": "Site belge indépendant qui relève chaque jour les prix chez Bol, Coolblue, DreamLand, IKEA, Maxi Zoo, Mr Bricolage, Vanden Borre et Zooplus, garde leur historique et dit s'il vaut mieux acheter maintenant ou attendre.",
  "areaServed": ["BE", "FR"],
  "knowsLanguage": ["fr", "nl"],
  "email": "contact@quandacheter.com",
  "foundingDate": "<date réelle de mise en ligne>",
  "sameAs": ["<adresse de la chaîne YouTube QuandAcheter>", "https://wanneerkopen.com/"],
  "publishingPrinciples": "https://quandacheter.com/methodologie/",
  "contactPoint": { "@type": "ContactPoint", "contactType": "customer support", "url": "https://quandacheter.com/contact/", "email": "contact@quandacheter.com" } }
```
Les deux valeurs entre chevrons sont à fournir par l'éditeur ; ne rien inventer. Sur le site néerlandais, `alternateName: ["wanneerkopen.com", "Wanneer Kopen"]` et `sameAs` vers quandacheter.com. Ajouter le lien YouTube dans le pied de page.

**4. Servir llms.txt en UTF-8** — `public/_headers`, ajouter :
```
/llms.txt
  Content-Type: text/plain; charset=utf-8
/llms-full.txt
  Content-Type: text/plain; charset=utf-8
```

**5. Retirer les guides fusionnés et corriger « plus bas connu »** — `src/app/llms.txt/route.ts`, `src/app/sitemap.ts`, `src/app/llms-full.txt/route.ts`.
- Dans llms.txt et le plan de site, ne lister que les guides dont l'adresse ne figure pas en source d'une ligne de `public/_redirects` (ou retirer les 14 guides fusionnés de `GUIDES`).
- Dans llms-full.txt, remplacer `lo = Math.min(...p.history.map((h) => h.p))` par `lo = Math.min(...p.history.map((h) => h.p), ...o.map((x) => x.price))`, et dater ce minimum du jour quand il vient d'une offre.
- Découper llms-full.txt (10,6 Mo) : un fichier par rayon, `/llms/<rayon>.txt`, listés dans llms.txt ; aucun au-dessus de 500 Ko.
- Première ligne de llms.txt : remplacer « Prix high-tech relevés chaque jour » par « Prix relevés chaque jour chez Bol, Coolblue, DreamLand, IKEA, Maxi Zoo, Mr Bricolage, Vanden Borre et Zooplus ».

**6. Dire ce qu'est le site sur l'accueil** — `src/app/page.tsx`, après le `<h1>` (ligne 78) :
```html
<p class="lead">QuandAcheter est un site belge indépendant qui relève chaque jour le prix de {n} produits chez Bol, Coolblue, DreamLand, IKEA, Maxi Zoo, Mr Bricolage, Vanden Borre et Zooplus, garde leur historique et dit s’il vaut mieux acheter maintenant ou attendre. <a href="/methodologie/">Notre méthode</a></p>
```
`{n}` = `live().length`, le même nombre que dans `/a-propos/` et llms.txt.

**7. Compléter méthode, À propos et mentions légales** — `src/app/methodologie/page.tsx`, `src/app/a-propos/page.tsx`, `src/app/mentions-legales/page.tsx`.
- Méthode, premier paragraphe : `Relevés quotidiens depuis le {date du premier relevé}. Au {date du dernier relevé} : {n} produits suivis chez {k} magasins. Page mise à jour le {date}.` Les dates viennent des données, pas d'une saisie.
- Méthode, nouvelle section « Limites » : les offres de vendeurs tiers chez Bol sont relevées comme les autres ; une offre non revue depuis deux jours n'entre pas dans les prix de tête ; un « ancien prix » vient d'une archive publique et n'est pas un relevé du site.
- Fiche produit : quand le plus bas vient d'un « ancien prix », écrire « plus bas connu (archive du {date}) » et non « plus bas relevé », dans le texte et dans la `description` du JSON-LD Product.
- Mentions légales : identité de l'éditeur selon sa décision (nom, ou au minimum « personne physique établie en Belgique », numéro d'entreprise s'il existe), adresse de contact, date de mise à jour.
- Guides : si l'éditeur accepte d'être nommé, `author` devient `{ "@type": "Person", "name": "…", "url": "https://quandacheter.com/a-propos/" }` ; sinon garder l'Organization.

**8. Signaler les guides à IndexNow** — `scripts/indexnow.mjs`.
Retirer `\/guides\/.|` du motif `PAS` pour les guides dont la date `updated` est celle du jour (lire `GUIDES` ou le `lastmod` du plan de site), et lancer une fois `ALL=1 node scripts/indexnow.mjs` après la fusion du 22/12. Valider les deux domaines dans Bing Webmaster Tools et y soumettre `/sitemap.xml` et `/fr/sitemap.xml`.

**9. Annoncer la version Markdown des guides** — `src/app/guides/[slug]/page.tsx`, dans les métadonnées :
```ts
alternates: { ...existant, types: { "text/markdown": `/md/guides/${g.slug}.md` } }
```
ce qui produit `<link rel="alternate" type="text/markdown" href="/md/guides/<slug>.md">`. Pas de nouvelle page à créer.

**10. Légender les tableaux et mettre les chiffres propres en phrases** — `src/app/quand-acheter/[slug]/page.tsx`, gabarit de la fiche, `src/app/guides/[slug]/page.tsx`.
- Un `<caption>` par tableau, avec la date et la source : `<caption>Prix par modèle au 22 décembre 2026, relevés QuandAcheter, magasins belges</caption>`.
- `/guides/vraie-promo/` : la phrase du § 3.9 au-dessus de la liste de chiffres, avec la date du calcul ; trois questions en FAQ reprises des titres (« Comment savoir si une promo est vraie ? », « Qu'est-ce que la règle des 30 jours ? », « Un prix barré prouve-t-il une baisse ? »).
- Page TV : remonter dans le paragraphe « Mesuré au… » le chiffre « 74 téléviseurs sur 83 plus chers deux semaines après le Cyber Monday 2026 », aujourd'hui dans la FAQ seulement ; préciser « fiches » ou « modèles » à côté de chaque compteur.

## 8. Ce qui n'a pas été fait ou reste à vérifier

- Test de citations réel dans ChatGPT, Perplexity, Gemini et AI Overviews : non fait (formule payante requise). Les 6 recherches web ne le remplacent pas.
- Réglages Cloudflare et journaux des vrais robots : hors de portée, à lire dans le tableau de bord (§ 3.3).
- Présence dans Bing et DuckDuckGo : non mesurée de façon fiable.
- Search Console de wanneerkopen.com : non interrogée (le projet relié ne couvre que quandacheter.com).
- Cause exacte des prix de la page PS5 (offres DreamLand du 16/12, vendeurs tiers de Bol) : non remontée jusqu'aux données.
- La rupture de PS5 en Belgique depuis le 19/11/2026 vient d'un résultat de recherche, non vérifié.
- Scripts non lancés : `hidden_instructions.py`, `citation_sampling.py`, `preferred_sources_checker.py`.
