# wanneerkopen.com : analyse GEO et AEO — 20 décembre 2026

GEO : être lu et cité par les moteurs génératifs (ChatGPT, Gemini, Perplexity, aperçus IA de Google). AEO : être la réponse reprise par Google (extraits, « Autres questions »). Cible : Belgique néerlandophone.

## Ligne de base

- **Citations : 0.** 25 questions d'acheteur flamand posées à Gemini et à ChatGPT avec recherche web (50 réponses), plus 13 pages de résultats Google Belgique en néerlandais : wanneerkopen.com et quandacheter.com ne sont ni cités ni nommés une seule fois. Une seule passe par question ; Perplexity non mesuré.
- **Aperçus IA de Google** (Search Console, depuis mai 2026) : wanneerkopen.com 9 impressions, 0 clic. quandacheter.com : 4 700 impressions, 184 clics, surtout sur /quand-acheter/<gamme>/, /meilleur-moment-pour-acheter/<rayon>/ et /soldes/.
- Aperçu IA présent sur 8 des 13 requêtes testées. Les réponses « Autres questions » sont toutes générées par IA, sans site affiché.

## Ce qui est déjà bon

- Aucun robot IA bloqué : 14 agents testés (GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot, Google-Extended, Bingbot…), 200 partout. Test fait avec l'agent imité, pas depuis les adresses des robots.
- `/llms.txt`, `/llms-full.txt`, une version `.md` par guide, IndexNow actif.
- FAQPage sur 6 gabarits sur 8, identique au texte visible.
- Phrases citables datées et chiffrées sur /solden/, les fiches, les comparatifs et les guides.
- Page méthode détaillée, baromètre balisé Dataset.

## Problèmes, par gravité

| Gravité | Problème | Où | Correctif |
|---|---|---|---|
| Haut | Les 73 liens de guides de `llms.txt` menaient à des 404 (`/guides/` au lieu de `/gidsen/`) | `nl/textes.json:3559,3561` | **Corrigé dans cette branche** |
| Haut | La marque n'est pas une entité : pas de `sameAs`, pas d'`alternateName`, pas de description néerlandaise, éditeur anonyme, contact en `@quandacheter.com`. « WanneerKopen » se confond avec la question « wanneer kopen » | `src/app/layout.tsx:75`, `config/site.mjs:4` | `alternateName`, description, lien déclaré avec quandacheter.com, adresse `contact@wanneerkopen.com`, un ou deux profils externes. Nommer un responsable : décision de l'éditeur |
| Haut | Pages de 0,5 à 1 Mo pour 4 à 8 % de texte ; un robot qui tronque perd la FAQ et les tableaux du bas | tous les gabarits | Méga-menu chargé une fois, listes de rayon plafonnées, moins de 150 Ko pour les pages éditoriales |
| Haut | Site non validé dans Bing Webmaster Tools, alors que ChatGPT s'appuie sur Bing | — | Valider les deux domaines, soumettre le plan du site |
| Moyen | Réponse diluée : « Gebruikelijk richtpunt, nog niet gemeten » trois fois dans les 60 premiers mots, puis dans la FAQ et la description | `src/app/quand-acheter/[slug]/page.tsx:85` | Une phrase franche, chiffrée et datée ; la précaution une seule fois, en dessous |
| Moyen | L'accueil ne dit pas ce qu'est le site | `/` | 40 à 50 mots de définition sous le h1, trois ou quatre questions en FAQ |
| Moyen | /solden/<rayon>/ (104 mots, pas de FAQ) et /vergelijken/ (192 mots, aucun tableau) trop minces pour être cités | gabarits | Tableau comparatif ; phrase-réponse chiffrée et trois questions |
| Moyen | Données peu réutilisables : `products.json` de 15 Mo, baromètre sans tableau, pas de petit fichier agrégé | `/api/`, `/barometer/` | `barometer.json` ou CSV léger, tableau HTML, mention « Bron: WanneerKopen » |
| Bas | `datePublished` égal à la date de mise à jour ; pas de `dateModified` sur Product ; `hreflang="nl"` alors que la cible est `nl-BE` | `src/app/guides/[slug]/page.tsx:47`, `src/lib/langue.ts` | Vraie date de publication ; revenir à `nl-BE` |

## Qui est cité à notre place

- **ChatGPT** : presque uniquement les sources officielles et les marques. FOD Economie dans 7 questions sur 25, Test-Aankoop 3, Coolblue 3.
- **Gemini** : très dispersé (82 domaines), cite de petits sites belges récents. Nomme Tweakers Pricewatch dans 12 réponses sur 25.
- **Aperçus IA** : Test-Aankoop, Knack, VRT, HLN, Nieuwsblad, FOD Economie, Reddit, petits sites de niche.

Points communs des pages citées : l'année dans le titre, la réponse avec la date complète dans la première phrase, la règle officielle reprise et liée, un tableau de dates, un bloc de questions, et un chiffre propre. Le « 17 % de vraies bonnes affaires » de Test-Aankoop est repris par l'aperçu IA et par Gemini.

## Ouvertures

Aucune des 50 réponses ne contient un chiffre tiré d'un historique de prix, ni un tableau.

- « Wanneer koop je best een tv / laptop / wasmachine / iPhone » : généralités de calendrier, pourcentages sans source, sources américaines ou Facebook.
- « Nu kopen of wachten » : Gemini et ChatGPT se contredisent sur la télévision, sans prix à l'appui.
- « Bestaat er een site die zegt of ik nu moet kopen of wachten? » : aucun site néerlandophone nommé. C'est le positionnement exact du site.
- « Prijsgeschiedenis bol / Coolblue » : pas d'aperçu IA, premier résultat tenu par un blog d'accessoires.
- « Zijn solden / Black Friday echt goedkoper » : seul Test-Aankoop a un chiffre, aucun par rayon ni par magasin.

## Quinze questions à traiter

| # | Question | Page | Forme de la réponse |
|---|---|---|---|
| 1 | Wanneer beginnen de wintersolden in België? | /solden/ | Date complète en première phrase, tableau des périodes, lien FOD Economie |
| 2 | Wat is de sperperiode van solden? | /solden/, FAQ | 40 à 50 mots : définition, dates, secteurs ; l'électro n'est pas concerné |
| 3 | Zijn solden echt goedkoper? | /solden/ | Part des produits suivis moins chers en janvier qu'en décembre, tableau par rayon |
| 4 | Is het echt goedkoper met Black Friday? | /black-friday/ | Un chiffre unique : part des prix Black Friday au plus bas de l'année chez bol et Coolblue |
| 5 | Wat is goedkoper: Black Friday of de wintersolden? | page de comparaison | Tableau rayon, prix médian Black Friday, prix médian janvier, gagnant |
| 6 | Zullen de prijzen omhoog gaan voor Black Friday? | /black-friday/ | Part des produits dont le prix a monté dans les 30 jours avant |
| 7 | Wat is de beste maand om een tv te kopen? | /beste-moment-om-te-kopen/televisies/ | Mois, écart à la moyenne annuelle, nombre de prix, tableau de 12 mois |
| 8 | Wat is de beste tijd om een wasmachine te kopen? | rayon wasmachines | Idem |
| 9 | Wat is het goedkoopste moment om een iPhone te kopen? | /wanneer-kopen/iphone/ | Phrase et courbe des prix après le lancement |
| 10 | Wanneer daalt de prijs van de iPhone 17? | fiche ou guide | Prix du jour, plus bas observé, date, verdict |
| 11 | Wat is de beste tijd om een PS5 te kopen? | /wanneer-kopen/ps5/ | Verdict daté : prix du jour, plus bas sur 12 mois, conseil |
| 12 | Hoe kan ik historische prijzen op bol.com bekijken? | nouveau guide | Trois ou quatre étapes numérotées |
| 13 | Wat is de prijsgeschiedenis van Coolblue? | nouveau guide | Idem, plus la part des produits Coolblue.be en baisse sur 30 jours |
| 14 | Bestaat er een site die zegt of ik nu moet kopen of wachten? | accueil, /over-ons/ | Définition en 40 à 50 mots à la troisième personne |
| 15 | Kan je bij bol / IKEA betalen met ecocheques? | nouvelle page | Tableau magasin, oui ou non, conditions, lien officiel |

Les chiffres des lignes 3 à 9 ne s'écrivent qu'une fois mesurés : le site n'a pas encore un an de relevés.

## Ordre de travail

1. Corrections sans débat : `llms.txt` (fait), entité de marque dans le JSON-LD, définition sur l'accueil, validation Bing.
2. Réponse d'abord sur les gabarits déjà cités côté français : /wanneer-kopen/, /beste-moment-om-te-kopen/, /solden/.
3. Pages solden de janvier avec le chiffre propre « zijn solden echt goedkoper », publiable dès la première semaine de janvier.
4. Guides « prijsgeschiedenis bol » et « prijsgeschiedenis Coolblue », page ecocheques.
5. Allègement des pages.
6. Être nommé par des tiers : Reddit, médias flamands. Gemini et les aperçus IA citent déjà de petits sites belges récents ; ChatGPT, lui, s'en tient aux sources officielles et aux marques.

## Suivi

Rejouer la même mesure une fois par mois. Indicateurs : nombre de citations sur les 25 questions, impressions des aperçus IA dans Search Console.
