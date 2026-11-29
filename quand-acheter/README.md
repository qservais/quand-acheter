# QuandAcheter

Historique des prix + verdict « acheter maintenant ou attendre ? » (Belgique/France). 100 % gratuit et autonome.

## Comment ça tourne tout seul
1. **GitHub Actions** (`.github/workflows/collect-prices.yml`) lance `scripts/collect.mjs` chaque nuit.
2. Le robot lit les sitemaps publics des marchands, garde les produits des catégories suivies,
   relève le prix (données schema.org) et écrit `data/products/*.json`.
3. Il commit les données → **Vercel** redéploie automatiquement → pages, sitemap et API à jour.

## Mise en ligne (une seule fois)
1. Fusionner cette branche dans la branche par défaut (les crons GitHub ne tournent que là).
2. Vercel → *Add New Project* → importer le dépôt → **Root Directory : `quand-acheter`**.
3. Variables d'environnement Vercel : `SITE_URL=https://quandacheter.com`.
4. Domaine : acheter `quandacheter.com` (et `quandacheter.fr` en redirection) dans Vercel → Domains.
5. Lancer une première fois le workflow à la main (Actions → *Relevé quotidien des prix* → Run).

## Affiliation (à faire par vous, les inscriptions sont manuelles)
- **Awin** (Coolblue, MediaMarkt, Fnac, Krëfel…) : s'inscrire, postuler aux programmes, puis ajouter
  `AWIN_AFFID`, `AWIN_COOLBLUE_MID`, `AWIN_MEDIAMARKT_MID` dans Vercel. Les liens deviennent affiliés automatiquement.
- **Bol.com Partner** et **Amazon Partenaires** : même principe, à brancher dans `config/merchants.mjs`.
- Les flux produits Awin permettront aussi d'ajouter les marchands qui bloquent les robots (MediaMarkt, Bol).

## Extension navigateur
Dossier `extension/` (Manifest V3, Chrome/Edge). Test : `chrome://extensions` → mode développeur → *Charger l'extension non empaquetée*.
Publication : Chrome Web Store (frais unique de 5 $).

## Commandes
`npm run collect` (relevé local) · `npm run dev` · `npm run build`
