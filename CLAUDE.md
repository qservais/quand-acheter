# quandacheter et wanneerkopen : règles du dépôt

Dire s'il faut acheter maintenant ou attendre. Le site vit des clics affiliés. Dépôt **public** : aucun secret, aucune donnée personnelle, aucun montant de commission.

| Besoin | Document |
|---|---|
| Objectifs et priorités | `quand-acheter/pilote/OBJECTIFS.md` |
| Règles et interdits du pilote | `quand-acheter/pilote/REGLES.md` |
| Serveur des flux | `quand-acheter/serveur/LISEZMOI.md` |

En cas de contradiction, ce fichier et `pilote/` l'emportent sur `.claude/skills/quand-acheter` et sur les README, en partie périmés (Amazon, Keepa, Postgres, Cloudflare Pages, Vercel). Les réglages Pages de `publier.yml` restent utiles tant que les anciens projets existent chez Cloudflare : ne pas les retirer.

## Où est le site
- L'application est dans le sous-dossier `quand-acheter/`. La racine contient un ancien projet Next, à ignorer. Les chemins ci-dessous partent de ce sous-dossier.
- Next 16, React 19, TypeScript, export statique, Node 22. Trois Workers Cloudflare (`worker/wrangler.jsonc`) avec D1, KV et R2.
- Sites : quandacheter.com (Belgique), quandacheter.com/fr/ (France, `scripts/france.mjs`), wanneerkopen.com (néerlandais, `scripts/nl.mjs`, textes dans `nl/`).
- `config/` magasins et rayons, `data/products/` fiches, `functions/` API, `extension/` extension Chrome.
- Branches : `main` ; les branches `donnees-*` portent des données (flux bol, Search Console, archives, photos, relevés) : ne pas les fusionner ni les supprimer.

## Vérifier, depuis `quand-acheter/`
- `npx tsc --noEmit`, `node --test tests/*.test.mjs`, `npm run verifier:chevauchements`.
- `node scripts/nl.mjs` : aucune traduction manquante. Ne jamais donner un fichier source à la variable `CLES`, il serait écrasé.
- Catalogue : `node scripts/audit-catalogue.mjs <copie de donnees-bol> <dossier>` (lecture seule, après `france.mjs` et `nl.mjs`). Une fiche mal rangée se corrige dans `config/rangement.mjs`.
- Pas de construction complète sur le Mac, elle remplit le disque : regarder un échantillon avec `QA_LIMITE=400 QA_RAYONS=<rayons> npx next dev`, le reste sur GitHub. Ne pas utiliser `npm run build`, qui lance la publication.

## Mettre en ligne
Branche, PR, fusion sur `main` sans redemander une fois vérifié : une fusion qui touche le code de `quand-acheter/` déclenche `publier.yml` (pas `data/`, `pilote/` ni `publication.json`). Regrouper les fusions, chacune annule la publication en cours.

## Règles à tenir
- Aucune fiche ni magasin sans affiliation acceptée.
- Amazon : liens directs seulement, jamais de prix ni d'historique.
- Peu de pages ouvertes à Google : pas d'ouverture en lot (`src/lib/fiche-ouverte.ts`).
- Prix et chiffres vérifiables, avec leur date. Rien d'inventé.
- Visuel et utile, pas de textes qui expliquent le site.
