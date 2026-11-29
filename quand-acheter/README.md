# QuandAcheter

Historique des prix + verdict « acheter maintenant ou attendre ? » (Belgique/France). 100 % gratuit et autonome.

## Comment ça tourne tout seul
1. **GitHub Actions** (`.github/workflows/collect-prices.yml`) lance `scripts/collect.mjs` chaque nuit.
2. Le robot lit les sitemaps publics des marchands, garde les produits des catégories suivies,
   relève le prix (données schema.org) et écrit `data/products/*.json`.
3. Il commit les données → **Cloudflare Pages** reconstruit le site automatiquement → pages, sitemap et API à jour.

## Mise en ligne (une seule fois)
1. Fusionner cette branche dans la branche par défaut (les crons GitHub ne tournent que là).
2. Cloudflare → *Workers & Pages* → *Create* → *Pages* → *Connect to Git* → choisir le dépôt.
   - Branche de production : la branche par défaut
   - Framework preset : *Next.js (Static HTML Export)*
   - Build command : `npm run build` · Build output : `out` · **Root directory : `quand-acheter`**
   - Variable : `NODE_VERSION=22`, `SITE_URL=https://quandacheter.com`
3. Domaine : acheter `quandacheter.com` (et `quandacheter.fr` en redirection), puis Pages → *Custom domains*.
   Gratuit, usage commercial autorisé (contrairement à Vercel Hobby).
4. Les identifiants d'affiliation (plus bas) se mettent dans Pages → *Settings* → *Variables*.
5. Lancer une première fois le workflow à la main (Actions → *Relevé quotidien des prix* → Run).

## Affiliation (à faire par vous, les inscriptions sont manuelles)
- **Awin** (Coolblue, MediaMarkt, Fnac, Krëfel…) : s'inscrire, postuler aux programmes, puis ajouter
  `AWIN_AFFID`, `AWIN_COOLBLUE_MID`, `AWIN_MEDIAMARKT_MID` dans Cloudflare Pages. Les liens deviennent affiliés automatiquement.
- **Bol.com Partner** et **Amazon Partenaires** : même principe, à brancher dans `config/merchants.mjs`.
- Les flux produits Awin permettront aussi d'ajouter les marchands qui bloquent les robots (MediaMarkt, Bol).

## Extension navigateur
Dossier `extension/` (Manifest V3, Chrome/Edge). Test : `chrome://extensions` → mode développeur → *Charger l'extension non empaquetée*.
Publication : Chrome Web Store (frais unique de 5 $).

## Commandes
`npm run collect` (relevé local) · `npm run dev` · `npm run build`
