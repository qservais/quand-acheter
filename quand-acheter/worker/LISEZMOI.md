# Cloudflare Workers

Pages plafonne un site à 20 000 fichiers ; le site en compte près de 20 000. Workers (forfait Workers Paid) en accepte 100 000.

- `index.js` : routeur. Les fichiers de `out/` sont servis directement ; les adresses sans fichier passent par les mêmes fonctions que sous Pages (`functions/`), sinon la page 404.
- `wrangler.jsonc` : quandacheter.com (`quand-acheter`) et, avec `--env nl` depuis `.nl/worker/`, wanneerkopen.com (`wanneerkopen`).
- Déploiement : `publier.yml`, étape « Déposer sur Cloudflare Workers », active dès que le secret GitHub `CLOUDFLARE_DEPLOY_TOKEN` existe.

## Bascule

1. Jeton Cloudflare (modèle « Edit Cloudflare Workers » + D1 lecture) rangé dans le secret GitHub `CLOUDFLARE_DEPLOY_TOKEN`.
2. Une publication dépose les deux Workers sur `*.workers.dev` ; on vérifie qu'ils répondent comme Pages.
3. Secrets : on les range dans GitHub (`BOL_CLIENT_ID`, `BOL_CLIENT_SECRET` pour le catalogue, `BOL_RAPPORT_ID`, `BOL_RAPPORT_SECRET` pour les ventes, `BREVO_API_KEY`, `PILOTE_MOT_DE_PASSE`), puis le workflow « Secrets des Workers » les recopie dans les deux Workers. Il demande d'abord un jeton à bol pour chaque paire et la range selon sa portée (catalogue ou rapports) : une paire mise sous le mauvais nom ne casse rien.
4. Domaines : routes `quandacheter.com/*` et `wanneerkopen.com/*` vers les Workers (wrangler.jsonc), faites le 8 décembre 2026 ; les projets Pages ne servent plus et seront supprimés.

## Images de partage sur R2 (23 décembre 2026)

Les aperçus des fiches (`/partage/produit-*.png`, `/delen/produit-*.png`) sont dans le bucket R2 privé `quandacheter-partage` (dossiers `be/` et `nl/`), lus par `worker/index.js` (liaison `PARTAGE`). `publier.yml` les envoie avant le dépôt (`scripts/partage-r2.mjs`, avec `CLOUDFLARE_DEPLOY_TOKEN`), puis les retire de la construction. Si l'envoi échoue, avertissement et images déposées avec le site. Forfait gratuit : 10 Go et un million d'écritures par mois.

## Fin du secours Cloudflare Pages (15 décembre 2026)

Jusqu'au 14 décembre 2026 inclus (UTC), chaque publication dépose aussi une archive des pages dans la version « site » du dépôt et le commit « Publication du … » fait reconstruire les projets Pages à partir de cette archive (`scripts/publier.mjs`). Les images de partage (`/partage`, `/delen`) ne sont plus dans l'archive : elles pèsent ~1 Go par site.

À partir du 15 décembre 2026, c'est fini :
- `.github/workflows/publier.yml`, job `neuf` : la ligne `FIN_PAGES=2026-12-15` ne met plus la sortie `pages` à 1, donc les deux étapes « Archive de secours (Cloudflare Pages) » (jobs `fr` et `nl`) sont sautées ;
- `publication.json` devient `{"pages":false,"source":"<commit construit>"}` (le job `neuf` y lit toujours `source`) et le commit « Publication du … [CF-Pages-Skip] » ne lance plus Pages ;
- si Pages construit quand même (fusion de code dans main), `scripts/publier.mjs` voit `pages: false` et ne fait qu'une page.

Pour nettoyer plus tard, une fois les projets Pages supprimés : dans `publier.yml`, retirer `FIN_PAGES` et la sortie `pages` du job `neuf`, les deux étapes « Archive de secours », les sorties `fichier`/`sha256`/`nl` des jobs `fr` et `nl`, l'étape « Garder les trois derniers dépôts », et la branche `if [ "$PAGES" = 1 ]` de « Prévenir Cloudflare » (ne garder que `source`) ; supprimer la version « site » du dépôt ; dans `scripts/publier.mjs`, retirer `recuperer()` et les blocs `CF_PAGES`.
