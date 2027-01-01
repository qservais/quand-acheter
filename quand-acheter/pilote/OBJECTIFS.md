# Objectifs du pilote

Rédigé le 7 décembre 2026 par Claude, à la demande du propriétaire du site : « tu dois devenir ma direction ».
Sources : le plan de croissance du 5 décembre, le code, les workflows, les données et les décisions passées.
Le pilote peut ajuster les priorités ci-dessous (section 3) en le notant dans le journal. Le cap (section 1) et les règles (`REGLES.md`) ne changent qu'avec l'accord du propriétaire.

## 1. Le cap

**Que chaque visiteur belge sache s'il doit acheter maintenant ou attendre, et que chaque clic vers un marchand soit payé.**

Revenu = visites × taux de clic × part des clics payés × revenu par clic.
On travaille d'abord le terme le plus faible.

Le site gagne s'il est **utile et honnête** :
- les offres sont triées **par prix**, jamais par commission ;
- on n'affirme rien que les relevés ne montrent pas (« plus bas relevé depuis le … », pas « plus bas de l'année ») ;
- une promo se juge sur la règle belge : le plus bas prix des 30 jours précédents.

## 2. Les chiffres suivis

Relevés chaque jour dans `pilote/metriques/AAAA-MM-JJ.json`. Le bilan de la semaine les compare à la semaine d'avant.

| # | Chiffre | Source | Début déc. (estimé) | Cible 4 janv. | Cible 5 mars |
|---|---|---|---|---|---|
| 1 | Visites belges par jour (moyenne 7 j) | Cloudflare Web Analytics, pays = Belgique | ~250 | 450 | 1 200 |
| 2 | Taux de clic marchand = clics ÷ visites belges | D1 `clics` + Web Analytics | ~5 % | 7 % | 9–10 % |
| 3 | Part des clics vers un marchand qui paie | D1 `clics` par marchand, comparé à la liste ci-dessous | ~15 % | 60 % | 80 % |
| 4 | Commissions de la semaine (en attente + validées) | Awin, bol (rapports chiffrés, jamais en clair dans le dépôt) | ~0 € | 20 €/sem. | 150 €/sem. |
| 5 | Santé : relevé du jour fait, publication réussie, fiches à jour | GitHub Actions, `data/meta.json` | — | 7 jours sur 7 | 7 jours sur 7 |

Marchands qui paient aujourd'hui (`config/merchants.mjs`, `estRemunere`) : **Coolblue** (Awin 85165), **bol** (partenaire 1565503), **Vanden Borre** (Awin 12677, depuis le 21 décembre 2026), **DreamLand** (Awin 16159), **Conrad** (Awin 127983), **LG** (Awin 129095), **tink** (Awin 86417, depuis le 23 décembre 2026), **Brickworld** (Awin 132015, depuis le 26 décembre 2026 ; sets LEGO reliés par leur numéro, `scripts/brickworld.mjs`), **Acer** (Awin 63342, depuis le 23 décembre 2026 ; prix par son flux, plus une case partenaire jusqu'au 4 janvier), **Joybuy** (Awin 123930 ; absent du relevé Awin belge, à vérifier dans Awin), **Lotana** (Daisycon 17333), **Valhalla** (Daisycon 16834, depuis le 24 décembre 2026), **LEGO.com** (Daisycon 18488), **Amazon.fr** (compte Partenaires resté actif, #469) et, sur la variante France, **Costway** (Effinity).
En attente chez Awin (liste à jour chaque matin dans `metriques/<jour>.json`, champ `awin`) : La Redoute, Fnac, Zooplus BE, Startselect, Kenwood, De'Longhi, Back Market, KitchenAid, AEG, AEG Shop, Electro Depot, Sony, Maxi Zoo, Pro Breeze. Accepté mais volontairement pas branché : Honor BENELUX (130001) ; le 23 décembre 2026, son flux annonçait en stock à 299,90 € une tablette (Pad 10) épuisée sur sa boutique, et ses neuf autres produits suivis étaient plus chers que chez Vanden Borre ou bol.
**Refusé** (21 décembre 2026) : Amazon Belgique (programme Partenaires d'Amazon.com.be). Les liens Amazon.com.be, .nl et .de sont masqués (`AMAZON_MASQUE` dans `config/merchants.mjs`) ; le pilote ne distingue pas les domaines et compte encore leurs anciens clics comme payés.
Vanden Borre, refusé le 7 décembre 2026 et retiré du site le 15, est revenu le 21 décembre par Awin (annonceur 12677, #464) : ses fiches sont de nouveau en ligne.
Sans commission (aucun lien sortant émis, règle `lienRemunere` de `config/merchants.mjs`) : Steam, Zooplus FR, Gomibo, Alternate.
**Règle du propriétaire (23 décembre 2026) : pas de fiche chez un magasin sans affiliation.** IKEA, Zooplus, Maxi Zoo et Mr Bricolage sont retirés du site (`RETIRES` dans `config/merchants.mjs`, `scripts/retirer-magasins.mjs`). Ne pas les remettre tant que leur programme n'est pas accepté.

Commissions Amazon BE : 14 % mode, montres, bagagerie ; 10 % maison, jouets, animaux, bricolage, beauté, sport, bébé ; 6 % électronique et le reste.

## 3. Priorités (dans l'ordre)

> **Objectif fixé par le propriétaire le 11 décembre 2026 : que le site rapporte trois fois plus.**
> Base, relevée le 10 décembre : 84 clics vers les marchands dont 56 payés ; 8 ventes sur 7 jours (Awin 3, bol 5) ; depuis Google, 28 clics le 8 décembre sur quandacheter.com et 5 à 13 par jour sur wanneerkopen.com (Search Console).
> Cible : **170 clics payés par jour** et **24 ventes par semaine** (Awin + bol + Amazon), tenus 7 jours de suite. Les montants restent dans Awin et bol.
> Mesure : jusqu'à #379 (11 décembre au soir), les clics des bannières et des blocs partenaires (zones `banniere-…`, `partenaire-…`, `grille-…`) étaient rejetés par le compteur. À partir du 12 décembre ils comptent : pour comparer à la base, retirer ces zones du total.
>
> Mesure, depuis le 1er janvier 2027 : `clics.tauxClicBE` divise les clics du monde entier par les visites belges, ne plus s'en servir. Lire `clics.comparables` (7 jours glissants : par version, par appareil, et visiteurs belges), où clics et entrées sont triés de la même façon. Les ventes sont rattachées à la version et à la zone du clic (`awin.ventes7j.parOrigine`, `bol.parOrigine`) ; celles d'un clic plus ancien restent « inconnue ». Aucune comparaison avec les taux d'avant cette date.
> Liens : `node scripts/audit-liens.mjs` contrôle tout le catalogue sur les trois versions, sans ouvrir de lien ; `couverture.<magasin>.liensARevoir` en garde le compte chaque jour.
> Chaque lundi, le bilan dit où on en est par rapport à cette base (×1, ×2, ×3) et quel terme de l'équation a le plus bougé.
> Leviers, du plus proche au plus lointain :
> 1. les recherches « soldes + rayon / marque / produit » avant le 2 janvier (#371 : titres « Soldes <rayon> 2027 » et « <Marque> : prix, promos et soldes » ; #373 : prix à battre aux soldes sur chaque fiche et lien vers les soldes du rayon ; contrôle des positions le 24 décembre, 2ᵉ contrôle le 8 janvier, sur les recherches contenant « soldes » ou « solden » : 723 affichages et 0 clic côté français, 57 côté néerlandais au 8 décembre) ;
> 2. brancher chaque programme accepté le jour même, avec son flux de prix (France d'abord : la moitié des clics Google viennent de France et presque aucun n'est payé) ;
> 3. wanneerkopen.com : toutes les ventes Awin en viennent, lui donner le même soin qu'au site français ;
> 4. le premier écran des pages d'entrée « Quand acheter » : #375 compte maintenant le stock de tous les magasins (la PS5 s'affichait à 1 149,99 € chez un vendeur tiers alors que DreamLand l'avait à 599,99 €). #381 met en tête les modèles vendus par au moins deux magasins : les annonces isolées de vendeurs tiers de bol (iPad Air 2 à 130 €, iPhone 12 à 194,99 €) ne passent plus devant, et la page dit qu'elles existent. Piste restante, plus lourde : garder sur les fiches bol le type de vendeur que donne le flux (« B » ou « P »). #378 ajoute un bouton « Voir » vers le magasin dans ce bloc (ces pages n'avaient aucun lien marchand). Contrôle de #375 et #378 le 18 décembre : clics de zone `quand` dans le compteur, et clics marchands venant de `/quand-acheter/ps5/` et `/wanneer-kopen/ps5/`, 7 jours avant et après ;
> 5. le trafic durable (priorité 6), qui monte seul avec l'âge du domaine : ne rien casser.
> Le 21 décembre 2026 : Amazon a refusé la candidature Partenaires, ses liens sont masqués (#462, interrupteur `AMAZON_MASQUE`). Il pesait 27 % des clics du 14 au 20/12 (Amazon.fr surtout). Le levier 2 vise d'abord la France (#463, à décider).
> Le 22 décembre 2026 : audit complet (conversion, guides, SEO, GEO) et huit PR fusionnées par le propriétaire (#466 à #473 ; rapport `docs/seo/2026-12-22-audit-seo-geo.md`).
> Base de mesure, clics vers les marchands du 15 au 21/12 (robots compris : ils sont écartés du compteur depuis le 22/12, #456 reprise dans cette PR ; comparer en tenant compte de cette rupture) : 451 dont 410 payés ; zones `liste` 212, `amazon` 117, `barre` 86, `quand` 14 ; quandacheter.com 350, wanneerkopen.com 101 (bol seulement : aucun lien Awin n'y sortait).
> Premier contrôle le 22/12 à 15 h 15 : 5 clics marchands dans la journée (8 le 21/12), aucun sur les nouvelles zones. Une fois les robots écartés, le volume réel est de 5 à 10 clics par jour : le terme le plus faible de l'équation est le nombre de visites.
> Contrôles à faire par le pilote, le 29 décembre puis le 5 janvier, 7 jours avant et après le 22/12 :
> - nouvelles zones de clic `baisses`, `soldes`, `comparer`, `guide` (boutons « Voir chez <magasin> ») : attendu, au moins autant que `quand` ;
> - zone `quand` : la page PS5 affiche de nouveau le vrai moins cher (DreamLand) ;
> - clics Awin (Coolblue, Vanden Borre, DreamLand) venant de wanneerkopen.com : étaient à 0 ;
> - clics Amazon.fr revenus (#469) et clics Vanden Borre (photos visibles, #472) ;
> - fiches : part des clics au premier écran sur téléphone après le déplacement de « L'essentiel » (35 % avant) ;
> - Search Console : `/fr/quand-acheter/ps5/` (404 devenu 302) et page belge PS5 ; `/soldes/` avec « janvier » dans le titre (2 532 affichages, 8 clics avant) ; part des clics venant des réponses IA de Google (38 %) ;
> - wanneerkopen.com : affichages par jour (20 à 30 depuis le 9/12) ; plan du site réduit à 3 395 adresses. Reprise attendue en mois, pas en jours.

1. **Que rien ne casse.** Relevé quotidien, publication, flux bol (branche `donnees-bol`), compteur de clics. Une panne passe avant tout le reste.
2. **Faire payer les clics.** Dès qu'un programme Awin ou Daisycon est accepté (visible dans les métriques : `awin.rejoints`, `daisycon.acceptes`), brancher son lien. Pour Daisycon, `data/daisycon.json` donne le lien de suivi : `daisycon(<id du programme>)` dans `config/merchants.mjs` (Alternate l'est déjà), puis ajouter le marchand aux listes des marchands payants. Montrer bol ou Amazon en repli quand le marchand principal ne paie pas, toujours trié par prix. Préférer les rayons à 10–14 %.
   Fait le 15 décembre 2026 : les fiches du magasin refusé sont retirées ; celles dont un marchand payant (bol, Coolblue) vendait le même produit sont devenues des fiches de ce marchand, à la même adresse. Une nouvelle candidature revient au propriétaire.
3. **Soldes d'hiver (2–31 janvier 2027).** Pages « vraies remises » par grand rayon, en français et en néerlandais, en ligne **avant le 20 décembre**, avec la règle des 30 jours.
4. **Fiche produit qui donne envie de cliquer, sans tricher.** Verdict, prix du jour et bouton marchand visibles sans défiler sur téléphone ; autres marchands du même code-barres triés par prix.
5. **Faire revenir le visiteur.** Alerte de prix par e-mail (double confirmation, désinscription en un clic, données dans l'UE). Le choix et l'ouverture d'un service d'envoi reviennent au propriétaire.
6. **Trafic durable.** Pages utiles par rayon et par moment (fête des mères, des pères…), wanneerkopen.com pensé pour la Flandre. Jamais de pages en masse : une page n'est indexée que si elle a assez de produits en stock et au moins 14 jours d'historique.

### Pages à portée de la première page

Relevé du 22 décembre 2026 (Search Console, 22/11 au 19/12, position moyenne 8 à 20, au moins 100 affichages).

| Page | Affichages | Clics | Position | État |
|---|---|---|---|---|
| `/soldes/` | 2 567 | 8 | 9,2 | titre refait le 22/12, mesurer le 5/01 |
| `/soldes/dates/` | 1 263 | 3 | 8,9 | pas retravaillée ; sort sur les mêmes recherches que `/soldes/` |
| `/meilleur-moment-pour-acheter/televiseurs/` | 760 | 4 | 17,4 | phrase-réponse ajoutée le 22/12 |
| `/guides/soldes-belgique/` | 547 | 0 | 11,1 | relu le 22/12 |
| `/meilleur-moment-pour-acheter/ordinateurs-portables/` | 373 | 7 | 8,8 | phrase-réponse ajoutée le 22/12 |
| `/guides/oled-qled-mini-led/` | 281 | 0 | 18,7 | relu le 22/12 |
| `/fr/soldes/` | 232 | 0 | 19,7 | pas retravaillée |
| `/quand-acheter/tv-oled/` | 186 | 0 | 9,9 | phrase-réponse ajoutée le 22/12 |
| `/soldes/televiseurs/` | 182 | 6 | 16,3 | bouton marchand ajouté le 22/12 |
| `/prochaines-sorties/cartes-magic/` | 123 | 0 | 12,4 | pas retravaillée |
| `/meilleur-moment-pour-acheter/lave-vaisselle/` | 120 | 2 | 18,6 | phrase-réponse ajoutée le 22/12 |
| `/fr/meilleur-moment-pour-acheter/seche-linge/` | 106 | 1 | 8,3 | pas retravaillée |
| `/quand-acheter/tv-samsung/` | 103 | 7 | 9,4 | phrase-réponse ajoutée le 22/12 |

Laissées de côté : `/magasin/ikea/`, `/marque/ikea/`, `/magasin/vanden-borre/` (recherches « ikea », « vandenborre » : le visiteur veut le site du magasin).
wanneerkopen.com, au moins 50 affichages : `/gidsen/ps5-of-wachten-op-ps6/` (133, position 8,8), `/gidsen/iphone-17-of-wachten-op-iphone-18/` (97, 11,2), `/beste-moment-om-te-kopen/laptops/` (72, 10,3), `/wanneer-kopen/ps5/` (68, 11,5).

Règle pour le pilote :
- refaire ce relevé chaque lundi et le comparer à celui-ci dans le bilan ;
- une page retravaillée par semaine au plus, et seulement pour y ajouter un fait vérifiable (une mesure de nos relevés, une source officielle). Pas de réécriture pour réécrire : c'est ce que la mise à jour anti-spam de décembre a sanctionné sur wanneerkopen.com ;
- ne pas retoucher avant le 5 janvier une page déjà modifiée le 22/12 : on mesure d'abord ;
- premier candidat : `/soldes/dates/`, qui dispute les mêmes recherches à `/soldes/` (« solde janvier 2027 belgique » : 245 et 83 affichages, 0 clic).

### Questions d'acheteur à suivre dans les réponses des IA

Base du 22 décembre 2026 : 6 questions testées, le site n'est cité dans aucune réponse.
Le pilote n'a pas d'accès à ChatGPT ni à Perplexity. Ce qu'il mesure chaque lundi : les clics venant des réponses IA de Google (Search Console, 38 % des clics à la mi-décembre) et les visites venant de `chatgpt.com` et `perplexity.ai` (Web Analytics ; ChatGPT : 9 à 13 par jour jusqu'au 17/12, 0 depuis).
Le test des 25 questions se fait à la main ou dans une session Claude, une fois par mois : pour chaque question, le site est-il cité, et qui l'est à sa place.

1. Quand acheter une PS5 en Belgique ?
2. Quand acheter une Switch 2 ?
3. Quand acheter un iPhone ?
4. Quand acheter une TV OLED ?
5. Quand acheter une TV Samsung ?
6. Quel est le meilleur moment pour acheter un téléviseur ?
7. Quel est le meilleur moment pour acheter un ordinateur portable ?
8. Quel est le meilleur moment pour acheter un smartphone ?
9. Quel est le meilleur moment pour acheter un lave-vaisselle ?
10. Quel est le meilleur moment pour acheter un sèche-linge ?
11. Quel est le meilleur moment pour acheter un aspirateur balai ?
12. Quand commencent les soldes d'hiver 2027 en Belgique ?
13. Les soldes de janvier en Belgique sont-elles de vraies remises ?
14. Faut-il acheter en décembre ou attendre les soldes de janvier ?
15. Le Black Friday est-il vraiment moins cher en Belgique ?
16. Comment reconnaître une vraie promo en Belgique ?
17. Où voir l'historique de prix d'un produit en Belgique ?
18. OLED, QLED ou Mini LED : que choisir ?
19. Switch OLED ou Switch 2 ?
20. Switch 2 ou PS5 ?
21. PS5 ou attendre la PS6 ?
22. iPhone 17 ou attendre l'iPhone 18 ?
23. Wanneer kan je best een PS5 kopen?
24. Wat is het beste moment om een laptop te kopen?
25. Wanneer beginnen de wintersolden 2027 in België?

## 4. Ce qu'on ne fait pas

- Pas de génération de pages en masse ni de texte creux (risque de pénalité Google).
- Pas de relevé sur Amazon : ses prix viennent de son programme, jamais du site.
- Pas de relevé sur De'Longhi, Kenwood et tink : leurs prix viendront de leur flux Awin.
- Pas de faux compte à rebours, de fausse rareté ni de prix barré inventé.
- Pas de changement sur Francky (le serveur OVH) : il est géré ailleurs. Le pilote lit seulement ce qu'il dépose dans `donnees-bol`, `donnees-archives`, `donnees-photos` et `donnees-gsc`.

## 5. Ce qui arrive bientôt

Francky, le serveur OVH (VPS depuis le 7 décembre 2026), lit le flux bol plusieurs fois par jour, les anciens prix et, chaque matin, la Search Console. Il lira ensuite les flux de tous les marchands affiliés (Awin, Amazon, bol…). Quand un nouveau flux arrive dans le dépôt, le pilote branche son contenu sur le site ; il ne touche pas au serveur lui-même.
