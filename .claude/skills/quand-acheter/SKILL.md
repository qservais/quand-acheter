---
name: quand-acheter
description: Contexte et règles du projet "quand acheter" (historique de prix + meilleur moment d'achat, FR/BE). Utiliser pour tout travail sur la collecte de prix, le modèle de données, le score "acheter maintenant ?" ou les pages SEO programmatiques du projet.
---

# Projet « Quand acheter »

Positionnement : pas un comparateur de plus, mais LA référence du *moment* d'achat.
Chaque page produit répond à une seule question : « J'achète maintenant ou j'attends ? »

## Marché cible (v1)
Belgique + France. Marchands prioritaires : Amazon.fr/.nl/.com.be, Bol.com, Coolblue,
MediaMarkt, Fnac, Vanden Borre, Krëfel, Darty, Boulanger, Cdiscount.
Catégories v1 (forte saisonnalité, prix élevé) : TV, smartphones, laptops, consoles,
électroménager, aspirateurs robots, écouteurs.

## Collecte des données (par ordre de priorité)
1. **Flux produits d'affiliation** (gratuits, légaux, prix + EAN + lien affilié) :
   Awin, Tradedoubler, Effiliation, Affilae, Bol.com Partner API, Coolblue via Awin.
2. **API payantes à petit volume** : Keepa (historique Amazon, ~20 €/mois),
   SerpApi / Google Shopping (100 req/mois gratuites), Amazon PA-API (après 3 ventes).
3. **Crawl maison** en dernier recours : Crawlee ou Scrapy + Playwright, respect
   robots.txt, ≤ 1 req/s/domaine, User-Agent identifiable, uniquement prix publics.
   Préférer les données JSON-LD `Product`/`Offer` présentes dans les pages.
Clé de rapprochement : EAN/GTIN, sinon marque + MPN.

## Modèle de données minimal
- `product(id, gtin, brand, mpn, name, category, slug)`
- `offer(product_id, merchant, url, affiliate_url)`
- `price_point(offer_id, ts, price, shipping, in_stock)` → TimescaleDB/Postgres partitionné
- `event(name, start, end, country)` : Black Friday, Prime Day, soldes, French Days, rentrée, Singles Day…

## Score « Acheter maintenant ? »
Calculé par produit : prix actuel vs plus bas 30/90/365 j, percentile du prix actuel,
saisonnalité de la catégorie, cycle de sortie du successeur (ex. iPhone en septembre),
proximité du prochain événement. Sortie : `Acheter` / `Attendre jusqu'à <date>` / `Bon prix`,
avec une phrase d'explication. Toujours montrer le « plus bas 30 j » (directive Omnibus UE)
et signaler les « fausses promos » (prix gonflé avant l'événement).

## SEO (pages programmatiques)
Gabarits :
- `/[produit]` – historique, score, alertes
- `/meilleur-moment-pour-acheter-[categorie]` – calendrier mensuel des prix
- `/black-friday/[produit|categorie]` – « vraie promo ou pas ? » avec données N-1
- `/[produit]-vs-[produit]`, `/prix-[produit]-historique`
Règles : chaque page doit contenir des données uniques (graphique + chiffres), schema.org
`Product` + `AggregateOffer` + `FAQPage`, pas de page indexée sans ≥ 30 jours d'historique.
