# wanneerkopen.com : pourquoi le site est tombé le 9 décembre, et quoi faire

22 décembre 2026. Lecture seule : aucun fichier du dépôt modifié, aucun commit.

**Sources.** Search Console des deux sites (API, du 30/11 au 21/12 ; le 21/12 est incomplet) ; 70 inspections d'URL ; site en ligne lu ce matin entre 10 h 30 et 11 h 30 (≈ 700 requêtes, 1 toutes les 300 ms, agent « Mozilla/5.0 audit ») ; dépôt `qservais/quand-acheter` (commits, PR et publications du 6 au 10/12) ; `data/products`, `data/nl.json`, `data/offers.json` du worktree (relevé du 22/12 à 2 h 51) ; tableau de bord officiel de Google Search (`status.search.google.com/incidents.json`).

« Mesuré » = lu dans les données, le code ou en ligne. « Supposé » = déduction.

Les volumes sont petits : 540 affichages et 5 à 13 clics par jour avant la chute. Un écart de quelques unités ne prouve rien.

---

## Réponse courte

**Le fait nouveau.** Google a lancé une mise à jour anti-spam (« December 2026 spam update ») le 8 décembre à 8 h 29 UTC et l'a terminée le 9 décembre à 12 h 45 UTC. La chute de wanneerkopen.com tombe exactement dans cette fenêtre : 540 affichages le 8 (jour Search Console, heure du Pacifique), 31 le 9. Le diagnostic du 20/12 ne citait pas cette mise à jour.

**Verdict.** Classement automatique du site entier comme contenu de faible valeur produit à grande échelle, appliqué par la mise à jour anti-spam. C'est l'hypothèse (a), datée et outillée. Le lien de cause n'est pas prouvable, mais la coïncidence au jour près avec une mise à jour officielle, la forme de la chute (tout le site, d'un coup, pages toujours indexées) et le fait que Google n'explore presque plus les fiches vont dans le même sens.

**Ce qui est écarté.** Le doublon entre les deux domaines (b) : 0 canonique vers quandacheter.com sur 55 pages explorées. La bascule d'hébergement (c) : elle a bien laissé une trace (site servi en HTTP sans redirection, mesuré), mais sur les deux sites, et le français a monté de 55 % le même jour.

**Reprise depuis la PR #457.** Aucune : 16 à 27 affichages par jour du 17 au 21/12. Google a relu une partie des pages d'entrée depuis le 20/12 (8 sur 26), presque aucune fiche.

**Décision de la semaine.** Ne pas laisser s'ouvrir les 13 812 fiches du 23 au 29/12. Passer au contraire de 11 328 fiches indexables à 2 339 au plus, par une ligne de code.

**Délai.** Un site touché par une mise à jour anti-spam ne remonte pas en quelques jours. Premier rendez-vous possible : la mise à jour « January 2027 core update », annoncée par Google le 16/12. Compter deux à quatre mois, sans garantie.

---

## 1. Ce qui s'est passé du 7 au 9 décembre

**Mesuré.** Heures UTC.

| Quand | Quoi | Source |
|---|---|---|
| 7/12, 18 h 43 → 20 h 36 | Le site néerlandais ne se reconstruit plus (#124), réparé par #131 | PR #131 |
| 7/12, 23 h 22 | Les deux domaines passent de Cloudflare Pages à Workers | PR #157, #158 |
| 8/12, 1 h 03 | Section France `/fr/` ; hreflang `fr-FR` ajouté côté français seulement | PR #170 |
| 8/12, 6 h 42 → 7 h 43 | Dépôt du Worker néerlandais en échec (une heure, l'ancienne version reste en ligne) | PR #183, publication 48004468842 |
| **8/12, 8 h 29** | **Google lance la mise à jour anti-spam de décembre 2026**, « globale, toutes langues » | tableau de bord Google |
| 9/12, vers 6 h 30 | 8 414 fiches atteignent leur 3e jour de relevés et deviennent indexables (règle d'alors : 3 jours). Le total passe d'environ 5 300 à 13 800 | `data/products` |
| **9/12, 12 h 45** | **Google déclare la mise à jour terminée** | tableau de bord Google |
| 9/12, avant 13 h 56 | Googlebot lit des pages en `http://` et reçoit la page, sans redirection | inspections d'URL |

Deux précisions sur ce tableau.

- Le compte des fiches (5 300 puis 13 800) est fait sur les fiches encore présentes dans `data/products` aujourd'hui. Celles retirées depuis (jeux Steam, doublons Vanden Borre) ne sont pas comptées. Le commentaire de `src/lib/fiche-ouverte.ts:3` (« 32 500 fiches indexées le 9 décembre ») décrit l'état du 16/12, pas celui du 9.
- Les 8 414 fiches du 9 au matin ne peuvent pas avoir déclenché la chute : la mise à jour tournait depuis la veille et Google ne les avait pas encore lues. Google a jugé ce qu'il avait exploré du 2 au 8 décembre.

Aussi au tableau de bord Google : « December 2026 core update », du 2 au 18 décembre. Elle recouvre toute la période et ne peut pas être séparée de la mise à jour anti-spam par les données.

**Rien de propre au néerlandais trouvé dans le code de ces trois jours.** 200 PR fusionnées du 7 au 10/12 ; 15 retenues pour leur titre ou leurs fichiers (#131, #133, #153, #157, #158, #168, #169, #170, #180, #183, #213, #215, #218, #249, #257). Diffs lus : #133 en entier (`worker/index.js`, `wrangler.jsonc`, `publier.yml`, `scripts/nl.mjs`), #168 (`layout.tsx`), #170 (`robots.ts`, `langue.ts`, `layout.tsx`, `scripts/nl.mjs`) ; les autres par leur description et leur liste de fichiers. Pas de `noindex` accidentel, pas de canonique vers l'autre domaine, pas de plan du site vidé. D'après le code du 8/12, le hreflang était `nl-BE` ↔ `fr-BE`, réciproque par construction.

**Le renvoi de langue ne touche pas Googlebot.** Le script `SUIVRE` (`src/app/layout.tsx:62`) redirige seulement un navigateur dont la première langue française ou néerlandaise est celle de l'autre site, et jamais un agent contenant « bot », « crawl », « spider » ou « lighthouse ». Googlebot annonce `en-US` : il n'est ni redirigé ni invité. Vérifié en ligne : la page servie à l'agent Googlebot, avec ou sans `Accept-Language`, est identique à l'octet près à celle d'un navigateur (3 pages testées).

### L'incident HTTP, réel mais commun aux deux sites

**Mesuré.**
- `http://wanneerkopen.com/gidsen/melksysteem/` : « indexée », canonique choisi par Google = l'adresse **http**, explorée le 9/12 à 17 h 28. Sa version https est « détectée, actuellement non indexée ».
- `http://wanneerkopen.com/merk/xiaomi/` : même cas, explorée le 9/12 à 23 h 36.
- `http://wanneerkopen.com/` : explorée le 9/12 à 21 h 57, lecture réussie (pas « page avec redirection »).
- Search Console : des adresses `http://` ont des affichages du 9 au 15/12, aucune avant. Sur quandacheter.com : du 10 au 20/12, sur beaucoup plus d'adresses (209 lignes).
- Aujourd'hui les deux domaines répondent 301 vers https (4 adresses testées). `http://quandacheter.com/` est vue par Google comme « page avec redirection » depuis le 20/12.

**Supposé.** Sous Pages, le domaine forçait https. Sous Workers (routes de zone), il faut le réglage « Always Use HTTPS » de la zone ; il a manqué pendant une période. La date de correction n'est pas dans le dépôt.

**Portée.** Les deux sites ont eu le même doublon http/https. Le français n'a pas baissé. Ce n'est donc pas ce qui distingue le néerlandais. Reste à nettoyer : quelques pages néerlandaises ont encore l'adresse http comme canonique chez Google ; la redirection les corrigera à la prochaine lecture.

---

## 2. État du site en ligne aujourd'hui

46 pages lues, tous gabarits : accueil, 5 `/wanneer-kopen/`, 5 `/beste-moment-om-te-kopen/`, 9 fiches, 4 `/solden/`, 4 `/gidsen/`, 4 `/merk/`, 3 `/winkel/`, 3 `/vergelijken/`, 2 `/beste/`, 2 `/selectie/`, calendrier, Cyber Monday, Black Friday, à propos.

**Mesuré.**

| Point | Résultat |
|---|---|
| Statut | 46 sur 46 en 200 |
| Canonique | 46 sur 46 sur elles-mêmes, en `https://wanneerkopen.com/…` |
| Robots | aucune en `noindex` ; pas d'en-tête `X-Robots-Tag` |
| `<html lang>` | `nl-BE` partout |
| hreflang | `nl`, `fr-BE`, `x-default` (et `fr-FR` sur 6 pages) ; absent sur les marques, magasins et sélections, sur 2 fiches Zooplus.nl et sur 1 comparatif sans jumelle |
| `x-default` | pointe vers la page française de quandacheter.com |
| Réciprocité | 17 pages françaises jumelles chargées : 16 renvoient exactement l'adresse néerlandaise, code `nl`. La 17e est l'accueil (`https://wanneerkopen.com` sans barre finale d'un côté, avec de l'autre : équivalent pour Google) |
| Chemins de l'autre site | `wanneerkopen.com/quand-acheter/iphone/`, `/soldes/`, `/guides/…`, `/fr/` et `quandacheter.com/wanneer-kopen/iphone/`, `/solden/`, `/gidsen/…` : 404 partout. Aucun contenu servi sur les deux domaines |
| Pages inexistantes | 404 avec `noindex` |
| Secours Pages | `wanneerkopen.pages.dev` et `quand-acheter.pages.dev` : page de 110 octets « Secours arrêté » |
| Français restant | 0 mot français dans les textes d'interface des 46 pages. Il en reste dans des noms de produit : « ordinateur » 54 fois dans la liste de `/beste-moment-om-te-kopen/laptops/`, « aspirateur de table », « zonder sac », « cartouche d'encre », « jusqu'à » dans des adresses de fiches |
| Données structurées | `WebSite` avec `inLanguage: nl-BE` ; `Product` + `AggregateOffer` sur les fiches ; `FAQPage`, `BreadcrumbList`. Rien d'invalide relevé |
| Liens rémunérés | `awin1.com` présent sur 5 fiches sur 9, `partner.bol.com` sur 9 sur 9 : le correctif d'aujourd'hui est en ligne |
| Poids | 214 Ko à 1,2 Mo par page ; 844 mots de menu et de pied de page répétés sur chaque page |

### Le néerlandais est une traduction ligne à ligne

**Mesuré** sur 17 paires.
- Mêmes titres de section dans le même ordre (exemple : « Prijs per versie / Veelgestelde vragen / Andere duels / Bekijk ook » contre « Prix par version / Questions fréquentes / Autres duels / Voir aussi »).
- 86 % des nombres de la page néerlandaise se retrouvent dans la page française (7 625 sur 8 881).
- La page néerlandaise est un sous-ensemble : `/wanneer-kopen/iphone/` a 9 titres contre 16 (il manque « Quand sort le prochain iPhone ? » et « Les générations suivies ») ; `/solden/kledingkasten/` fait 225 mots contre 678.

**Ce que le site néerlandais apporte en propre : presque rien.** Les 1 007 fiches Zooplus.nl ouvertes, absentes du site français, et les noms néerlandais des produits. Aucun texte, aucun chiffre, aucune analyse qui n'existe pas déjà en français.

### Une fiche, c'est un gabarit rempli de données

Fiche lue en entier : `/product/rowenta-x-force-flex-12-60-rh98c0-917494/`, 836 mots hors menu. Le contenu : un avis calculé, un tableau de 24 prix dont 21 identiques, une FAQ de 5 questions dont le texte est le même gabarit sur toutes les fiches avec le nom et les prix insérés, des listes d'autres produits. Aucune phrase écrite pour ce produit. Depuis la PR #457 la description du marchand a disparu, ce qui retire le français mais laisse la fiche sans rien d'autre que des données.

---

## 3. Search Console

### Série par jour

**Mesuré.** Affichages (clics), position moyenne.

| Jour | wanneerkopen.com | Pays-Bas | Belgique | quandacheter.com |
|---|---|---|---|---|
| 2/12 | 150 (2), 23,1 | 66 | 35 | 601 |
| 5/12 | 451 (7), 18,2 | 227 | 170 | 743 |
| 6/12 | 577 (10), 16,3 | 357 | 181 | 943 |
| 7/12 | 599 (13), 17,3 | 395 | 131 | 1 168 |
| **8/12** | **540 (5), 18,4** | 288 | 227 | 1 147 |
| **9/12** | **31 (0), 40,3** | 15 | 12 | 1 774 |
| 10/12 | 33 (0), 49,2 | 8 | 17 | 1 901 |
| 13/12 | 61 (0), 52,8 | 21 | 34 | 2 363 |
| 14/12 | 102 (1), 36,6 | 40 | 25 | 2 576 |
| 17/12 | 25 (2), 29,0 | 9 | 10 | 2 335 |
| 18/12 | 16 (2), 11,3 | 10 | 3 | 2 635 |
| 20/12 | 27 (1), 21,4 | 14 | 7 | 2 760 |
| 21/12 | 22 (0), 34,3 | 7 | 7 | incomplet |

- Du 2 au 8/12 : 3 113 affichages, 52 clics. Du 14 au 20/12 : 276 affichages, 7 clics. Baisse de 91 %.
- Pays-Bas et Belgique tombent le même jour. Mobile : 260 → 13. Ordinateur : 272 → 18.
- Le 8/12 porte déjà un début de baisse : Pays-Bas 288 contre 395 la veille, 5 clics contre 13, autres pays 25 affichages contre 73. Supposé : c'est le début du déploiement, lancé ce jour-là à 0 h 29, heure du Pacifique.
- quandacheter.com aux Pays-Bas : 3 affichages le 8, 7 le 9, 12 le 10. Le site français n'a pas pris la place du néerlandais.

### Par gabarit

**Mesuré.** Affichages et position, les 7, 8 et 9 décembre.

| Gabarit | 7/12 | 8/12 | 9/12 | Depuis |
|---|---|---|---|---|
| `/product/` | 191, pos. 11,8 | 142, pos. 8,2 | 6, pos. 7,8 | 5 à 45 par jour, position 4 à 29 |
| `/wanneer-kopen/` | 106, pos. 14,6 | 109, pos. 13,7 | 4, pos. 53,8 | 0 à 8 par jour, position 43 à 79 le plus souvent |
| `/beste-moment-om-te-kopen/` | 92, pos. 18,9 | 41, pos. 16,6 | 1 | 1 à 9 par jour |
| `/gidsen/` | 143, pos. 23,0 | 106, pos. 20,1 | 2, pos. 70,5 | 0 presque tous les jours depuis le 12/12 |
| `/vergelijken/` | 59, pos. 9,1 | 33, pos. 11,6 | 4, pos. 79,5 | 0 à 8 par jour, position 55 à 87 |
| `/merk/` | 26 | 32 | 6 | 0 à 10 par jour |
| `/selectie/` | 15 | 26 | 0 | 0 à 5 par jour |

Deux comportements. Les pages d'entrée reculent de 40 à 60 positions et restent dans les résultats, très loin. Les fiches disparaissent presque toutes ; celles qui restent gardent une bonne position. Les guides, le gabarit le plus rédigé, sont les plus touchés : 106 affichages le 8, zéro presque chaque jour depuis le 12. Le déclassement vise le site, pas un type de page.

### Requêtes

**Mesuré.** 742 requêtes distinctes du 2 au 8/12 (1 314 affichages avec requête visible), 217 du 9 au 21/12. Pour les requêtes présentes des deux côtés, la position recule sans que la requête disparaisse :

| Requête | 2–8/12 | 9–21/12 |
|---|---|---|
| steelstofzuiger aanbieding | 21,5 | 41,2 |
| aanbieding steelstofzuiger | 29,3 | 44,8 |
| samsung odyssey | 24,4 | 53 |
| wanneer komt de nieuwe iphone | 27,5 | 74 |
| goedkope microgolf | 25 | 44,2 |
| ipad 2027 prijs | 3,7 | 9,3 |

Les requêtes de tête d'avant la chute (« cyber monday » 30 affichages, « wanneer wordt de ps5 goedkoper » 10 en position 10, « laptop deals » 9 en position 5,7) n'apparaissent plus du tout.

### Les pages qui gardent des affichages

**Mesuré.** 260 adresses du 9 au 21/12, 9 clics dont 8 sur des fiches. Ce sont des recherches du nom exact d'un produit ou de son code-barres, où le site est seul ou presque : « 0192143006510 » (position 9,4), Princess voerbak (10 affichages, position 6, 1 clic), Acer Aspire 17 (position 2), Tornello squat rack (position 1). Les pages génériques ne sortent qu'en position 40 à 90 : `/beste/dampkappen-goedkoop/` 28 affichages en position 75, `/wanneer-kopen/iphone/` 14 en position 81, `/solden/` 15 en position 58.

### Aperçus IA

**Mesuré.** `scope: generativeAi` : 10 affichages du 30/11 au 21/12, 0 clic, 10 pages à 1 affichage chacune. Trop peu pour y lire une tendance.

### Reprise depuis le 20/12

**Mesuré.** Non. 21 affichages le 19, 27 le 20, 22 le 21 (incomplet). Les positions de `/wanneer-kopen/`, `/gidsen/` et `/vergelijken/` ne remontent pas. `/beste-moment-om-te-kopen/` : 6 affichages en position 8 le 20, 4 en position 1,3 le 21. Trop peu pour conclure.

---

## 4. Indexation réelle

70 inspections, 69 résultats (une erreur 500 de l'API).

**Mesuré.**

| Groupe | Nombre | État |
|---|---|---|
| Pages d'entrée (https) | 26 | 23 indexées. `/winkel/coolblue/` inconnue de Google. `/over-ons/` et `/gidsen/melksysteem/` « détectées, non indexées » |
| Fiches au plan du site, avec affichages avant la chute | 10 | 10 indexées. Dernière exploration entre le 6 et le 15/12, aucune depuis |
| Fiches au plan du site, tirées au hasard | 19 | 6 indexées ; 6 « détectées, actuellement non indexées » ; 5 « Google ne reconnaît pas cette URL » ; 2 encore vues en `noindex` (lecture du 7 et du 9/12, jamais relues) |
| Fiches hors plan du site (en `noindex` aujourd'hui) | 10 | 9 encore **indexées** dans leur version du 2 au 12/12 ; 1 relue le 22/12 et vue en `noindex` |
| Adresses `http://` | 4 | 2 indexées avec l'adresse http comme canonique ; 2 rattachées à la version https |

**Canonique choisi par Google.** 55 pages ont été explorées. 53 ont pour canonique leur propre adresse https, 2 leur propre adresse en http. **Aucune ne pointe vers quandacheter.com.** Le doublon entre langues traité comme doublon n'existe pas.

**Google explore-t-il encore ?** Les pages d'entrée, oui : 8 sur 26 relues depuis le 20/12 (`/wanneer-kopen/iphone/` le 21, `/wanneer-kopen/ps5/` le 22, `/solden/` le 20). L'accueil n'a pas été relu depuis le 14/12. Les fiches, presque plus : sur 29 fiches du plan du site, 1 seule lue après le 15/12, et 11 jamais lues.

Deux conséquences.
- **Google voit encore le site d'avant les correctifs.** Les fiches fermées le 16 et le 20/12 sont toujours dans son index, avec 3 jours de relevés et la description française du marchand. Les correctifs de la PR #457 ne lui sont pas encore parvenus pour les fiches.
- « Détectée, actuellement non indexée » sur un tiers des fiches du plan du site et sur la page À propos : Google connaît l'adresse et remet sa lecture à plus tard. C'est ce qu'il fait d'un site dont il juge les pages peu utiles.

### Adresses d'avant la chute

**Mesuré.** Les 569 adresses qui avaient des affichages du 2 au 8/12, relues ce matin : 421 en 200 indexables, 125 fiches en `noindex` (fermées exprès), 14 en 301, **9 en 404** : 7 comparatifs et 2 fiches. `/vergelijken/iphone-17-pro-of-iphone-16-pro/` sortait encore en position 8 à 10 les 18 et 19/12 et répond 404 aujourd'hui.

---

## 5. Le risque des jours qui viennent

**Mesuré** sur `data/products` de ce matin, avec la règle de `src/lib/fiche-ouverte.ts:18` (14 jours distincts de prix, archives comprises, et nom néerlandais connu). Le calcul redonne exactement les 11 328 fiches du plan du site.

| Date | Fiches qui s'ouvrent | Total ouvert |
|---|---|---|
| 22/12 | — | 11 328 |
| 23/12 | 1 361 | 12 689 |
| 24/12 | 3 842 | 16 531 |
| 25/12 | 4 078 | 20 609 |
| 26 au 29/12 | 4 531 | 25 140 |
| 30/12 au 4/01 | 5 216 | 30 356 |

13 812 fiches du 23 au 29/12 : bol 9 959, Coolblue 2 590, IKEA 1 099, Zooplus.nl 159, Vanden Borre 5. L'audit de ce matin disait 18 700 ; l'écart vient des fiches sans nom néerlandais (10 001, dont 7 519 bol et 2 482 Vanden Borre), que la règle garde fermées. Le correctif Vanden Borre d'aujourd'hui peut en rouvrir une partie : non compté ici.

**Ce que vaut une fiche de cette vague.**

| | Vague du 23 au 29/12 (13 812) | Déjà ouvertes (11 328) |
|---|---|---|
| Prix jamais bougé | 7 483 (54 %) | 4 242 (37 %) |
| Prix bougé au moins une fois | 6 329 | 7 086 |
| Un autre magasin en stock | 3 338 au plus | 2 906 au plus |
| Prix plat et magasin unique | 6 219 (45 %) | 3 675 (32 %) |
| Prix bougé et deux magasins | 2 074 au plus | 2 339 au plus |
| 30 jours d'historique ou plus | 1 271 | 1 650 |

« Au plus » : le compte des autres magasins prend toutes les offres de `data/offers.json` ; le site néerlandais n'affiche que les magasins rémunérés.

Aucune de ces fiches n'a de texte rédigé. La valeur d'une fiche tient à deux choses : un prix qui a bougé, et un deuxième magasin à comparer.

### Recommandation : fermer, pas plafonner à moitié

Laisser ouvrir doublerait le nombre de pages minces d'un site que Google vient de déclasser pour cette raison : 11 328 → 25 140 en une semaine. La règle proposée ce matin (« prix bougé **ou** deux magasins ») ne suffit pas : 7 653 aujourd'hui, 15 246 le 29/12.

**Changement proposé**, branche néerlandaise seulement :

`src/lib/fiche-ouverte.ts:11`
```ts
import { listed, offers } from "./offers";
```
`src/lib/fiche-ouverte.ts:18`
```ts
export const ficheOuverte = (p: Product) => (LANGUE as string) === "nl" ? !stale(p) && new Set(p.history.map((h) => h.d)).size >= JOURS_NL && nomNeerlandais(p) && new Set(p.history.map((h) => h.p)).size > 1 && offers(p).filter((o) => o.stock).length > 1 : listed(p);
```

`ficheOuverte` n'a que deux appelants, `src/app/sitemap.ts:56` et `src/app/produit/[slug]/page.tsx:102` : le plan du site et le `noindex` suivent d'eux-mêmes. Les fiches fermées restent en ligne en `noindex, follow`.

| Règle | 22/12 | 29/12 | 5/01 |
|---|---|---|---|
| Actuelle | 11 328 | 25 140 | 30 356 |
| Prix bougé ou deux magasins | 7 653 | 15 246 | 16 660 |
| **Prix bougé et deux magasins** | **2 339 au plus** | **4 413 au plus** | **4 641 au plus** |
| La même avec `JOURS_NL = 21` (ligne 13) | 847 | 2 339 | 4 413 |

Je recommande la troisième ligne, avant la publication du 23/12. Si on veut un site qui ne grossit pas du tout pendant quinze jours, ajouter `JOURS_NL = 21`.

**Ce que ça coûte.** Les 8 clics des fiches du 9 au 21/12 viennent de produits bol obscurs, à prix plat et magasin unique pour la plupart : la règle les ferme. Le site perd donc l'essentiel de ses derniers clics Google, environ un tous les deux jours.

---

## 6. Verdict par hypothèse

| Hypothèse | Verdict | Preuves |
|---|---|---|
| (a) Contenu traduit ou mince à grande échelle | **Soutenue** | Chute dans la fenêtre de la mise à jour anti-spam des 8 et 9/12 (officielle). Tout le site le même jour, guides compris. Pages toujours indexées, positions reculées de 20 à 60 rangs. Exploration des fiches arrêtée. Le site est une traduction ligne à ligne, sans rien en propre, avec des fiches-gabarits à liens rémunérés |
| (b) Doublon avec le site français | **Écartée** | 0 canonique vers quandacheter.com sur 55 pages explorées. Aucun chemin d'un site servi sur l'autre. Le français n'a pas gagné d'affichages aux Pays-Bas le 9/12. hreflang réciproque sur 17 paires |
| (c) Incident technique de la bascule | **Réelle, mais pas la cause** | Doublon http/https mesuré dès le 9/12, sur les deux sites ; le français a monté. Toutes les lectures de Googlebot du 2 au 22/12 sont réussies dans les inspections. Une vague d'erreurs 5xx le 8 ou le 9 reste invérifiable par l'API |
| (d) Fin de la prime de nouveauté | **Indissociable de (a)** | Le site avait 8 jours. Sans la mise à jour, la chute aurait pu venir plus tard et moins brutalement. Le site français, du même âge, n'a pas chuté |
| (e) Action manuelle | **Non vérifiable par l'API** | Une action « spam pur » est exclue : les pages sont indexées et sortent en position 1 à 10 sur des noms de produit. Une action partielle (« contenu peu informatif ») reste possible : à lire dans l'interface |

**Pourquoi le néerlandais et pas le français, à structure égale ?** Supposé. Trois différences mesurées au moment où Google a jugé : du français dans les pages néerlandaises (noms de produit, descriptions de marchand, 654 textes d'interface non traduits au 20/12) ; un site qui ne contient rien que l'autre n'ait déjà ; un domaine plus jeune de deux jours, sans lien entrant de qualité. Un classement automatique fonctionne par seuil : le français est passé, cette fois.

**Avertissement pour quandacheter.com.** Supposé. Le site français a la même structure : 39 125 fiches indexables dont 41 % à prix plat et magasin unique (audit de ce matin). Il a traversé cette mise à jour en gagnant du trafic. Rien ne dit qu'il traversera la suivante.

---

## 7. Plan de reprise

Six actions, dans l'ordre.

### 1. Fermer la vague et réduire les fiches à 2 339 au plus — avant le 23/12

- **Preuve.** Section 5.
- **Changement.** `src/lib/fiche-ouverte.ts:11` et `:18` (ci-dessus). Reprendre la même fonction dans `fiche()` de `src/lib/langue.ts:22`, pour que les fiches belges ne déclarent plus de hreflang vers une fiche en `noindex` (constat 7 de l'audit de ce matin).
- **Effort.** Deux lignes, une publication.
- **Signal.** Plan du site néerlandais sous 4 000 adresses le 23/12. Dans le rapport Pages : « Exclue par la balise noindex » monte, « Détectée, actuellement non indexée » descend.

### 2. Faire lire le nettoyage à Google

- **Preuve.** 9 fiches fermées sur 10 sont encore indexées dans leur version du 2 au 12/12 ; 1 fiche du plan du site sur 29 lue depuis le 15/12.
- **Changement.** Un second plan du site temporaire qui liste les fiches fermées (elles répondent 200 en `noindex`), avec leur date de fermeture en `lastmod`, déclaré dans `src/app/robots.ts` pour le néerlandais ; à retirer quand le rapport Pages ne montre plus ces fiches comme indexées. Dans l'interface : « Demander une indexation » pour l'accueil et les 15 pages d'entrée les plus vues avant la chute.
- **Effort.** Une demi-journée de code ; un quart d'heure dans l'interface.
- **Signal.** Dates de « dernière exploration » postérieures au 22/12 sur les fiches fermées.

### 3. Fermer aussi les gabarits minces hors fiches

- **Preuve.** `/solden/<rayon>/` : 103, 105 et 225 mots sur les 3 pages lues, 141 pages au plan du site. `/selectie/` (86 pages) et `/beste/` (183 pages) visent les mêmes recherches. `/merk/` : 288 pages, 239 affichages et 0 clic du 2 au 8/12.
- **Changement.** `noindex, follow` et sortie du plan du site, côté néerlandais, pour `src/app/soldes/[rayon]/page.tsx` tant que le bloc de statistiques n'y est pas, et pour `src/app/selection/[slug]/page.tsx`. Les marques : à trancher par le propriétaire.
- **Effort.** Une heure.
- **Ce qui reste indexable.** L'accueil et 25 pages d'un segment, 58 `/wanneer-kopen/`, 144 `/beste-moment-om-te-kopen/`, 73 guides, 219 comparatifs, 183 `/beste/`, `/solden/`, 6 magasins, 2 Black Friday : environ 700 pages d'entrée, plus 2 339 fiches au plus. Contre 12 570 adresses aujourd'hui.

### 4. Donner au site néerlandais quelque chose à lui

- **Preuve.** Section 2 : traduction ligne à ligne, 86 % de nombres communs, traductions jamais relues par un néerlandophone (diagnostic du 20/12).
- **Changement.** Relecture humaine des textes des pages d'entrée (`nl/textes*.json`), en commençant par les 20 pages qui faisaient les clics : `/beste-moment-om-te-kopen/wasmachines/`, `/laptops/`, `/tablets/`, `/koelkasten/`, `/wanneer-kopen/macbook/`, `/ipad/`, `/ps5/`, `/iphone/`, les deux guides PS5 et iPhone. Puis un contenu que le français n'a pas : les pages solden de janvier avec un chiffre mesuré, déjà prévues au plan du 20/12.
- **Effort.** Plusieurs jours ; relecteur à trouver.
- **Signal.** Position des 20 pages relues sur leurs requêtes d'avant la chute.

### 5. Arrêter de perdre des adresses

- **Preuve.** 9 adresses sur 569 en 404, dont un comparatif encore classé en position 8 à 10 le 19/12 ; environ 2 500 fiches renommées sans redirection entre le 7 et le 19/12 (diagnostic du 20/12).
- **Changement.** Une redirection 301 à chaque changement d'adresse d'une fiche ou d'un comparatif : les redirections néerlandaises sont dans `nl/patchs.mjs`.
- **Effort.** Une journée.
- **Signal.** Rapport Pages : « Introuvable (404) » ne monte plus.

### 6. Ne plus rien ouvrir, et mesurer

- **Changement.** Aucune nouvelle famille de pages néerlandaises avant un signe de reprise. Relever chaque lundi : affichages par jour, position de `/wanneer-kopen/` et `/gidsen/`, nombre de fiches « indexées » au rapport Pages.
- **Signe de reprise.** `/wanneer-kopen/` et `/gidsen/` repassent sous la position 30 sur plusieurs jours de suite. Les fiches seules ne prouvent rien : elles sortent déjà en position 1 à 10 sur des noms exacts.
- **Délai réaliste.** La documentation de Google sur les mises à jour anti-spam dit, de mémoire, qu'un site qui se met en règle peut s'améliorer au fil de plusieurs mois, le temps que ses systèmes le constatent (page liée par le tableau de bord : developers.google.com/search/docs/appearance/spam-updates, non relue aujourd'hui). Premier rendez-vous : la mise à jour « January 2027 core update », annoncée le 16/12. Sinon la prochaine mise à jour anti-spam, sans date. Compter deux à quatre mois. Si rien n'a bougé fin mars 2027, la question d'un contenu néerlandais d'un autre ordre se posera, les correctifs techniques étant épuisés.

### Faut-il réduire fortement le nombre de pages néerlandaises ?

Oui. Le site a 22 jours, aucune autorité, et 12 570 adresses dont 11 328 fiches-gabarits. Il en faut autour de 3 000 : les 700 pages d'entrée et les fiches où il y a quelque chose à lire, un prix qui a bougé et deux magasins. Les autres fiches restent en ligne pour les visiteurs et pour les liens rémunérés, hors index. Elles pourront rouvrir par paliers quand les pages d'entrée auront retrouvé leurs positions.

---

## Ce que seul le propriétaire peut vérifier

Dans l'interface Search Console de wanneerkopen.com :

1. **Sécurité et actions manuelles → Actions manuelles.** S'il y en a une, tout le plan change : il faut une demande de réexamen.
2. **Messages** (la cloche) reçus du 8 au 10 décembre.
3. **Paramètres → Statistiques d'exploration**, du 6 au 12 décembre : réponses 5xx, délais, part des requêtes en http, et le nombre de requêtes par jour avant et après le 9.
4. **Indexation → Pages** : nombre de pages indexées et sa courbe depuis le 1er décembre ; volumes de « Détectée, actuellement non indexée », « Explorée, actuellement non indexée », « Autre page avec balise canonique correcte », « Introuvable (404) ».
5. **Sitemaps** : date de dernière lecture de `sitemap.xml` et nombre d'adresses découvertes.

Dans Cloudflare, pour les deux zones : le réglage « Always Use HTTPS » (SSL/TLS → Edge Certificates) et, dans le journal d'audit, la date où il a été activé.

À vérifier à la main dans Google : `site:wanneerkopen.com` (ordre de grandeur des pages indexées) et la recherche « wanneerkopen » (le site sort-il premier sur son nom ?).

---

## Limites de cette enquête

- La cause reste une inférence : Google ne dit pas quels sites une mise à jour touche. Les mises à jour « core » (2 au 18/12) et anti-spam (8 et 9/12) se recouvrent.
- Les comptes de fiches par date sont refaits sur les données d'aujourd'hui ; les fiches retirées depuis n'y sont pas.
- L'état du site les 8 et 9 décembre n'est plus observable ; le français dans les pages est connu par le diagnostic du 20/12.
- L'historique de `config/adresses-nl.mjs`, `src/lib/share.ts` et `src/lib/indexee.ts` du 7 au 9/12 n'a pas été lu commit par commit : seules leurs versions d'aujourd'hui et les PR citées en section 1 l'ont été.
- Aucun outil payant : pas de mesure des positions dans les résultats, pas de compte des pages indexées.

## Fichiers de travail

Dans `(dossier de travail)/` : `live.json` (46 pages), `jumelles.json` (17 paires), `avant-statuts.json` (569 adresses), `fiches.json` (41 479 fiches), `gsc-pages-avant.json`, `gsc-req-avant.json`, `externe/incidents.json` (tableau de bord Google), `outils/` (scripts de lecture).
