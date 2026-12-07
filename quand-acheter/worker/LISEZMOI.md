# Cloudflare Workers

Pages plafonne un site à 20 000 fichiers ; le site en compte près de 20 000. Workers (forfait Workers Paid) en accepte 100 000.

- `index.js` : routeur. Les fichiers de `out/` sont servis directement ; les adresses sans fichier passent par les mêmes fonctions que sous Pages (`functions/`), sinon la page 404.
- `wrangler.jsonc` : quandacheter.com (`quand-acheter`) et, avec `--env nl` depuis `.nl/worker/`, wanneerkopen.com (`wanneerkopen`).
- Déploiement : `publier.yml`, étape « Déposer sur Cloudflare Workers », active dès que le secret GitHub `CLOUDFLARE_DEPLOY_TOKEN` existe.

## Bascule

1. Jeton Cloudflare (modèle « Edit Cloudflare Workers » + D1 lecture) rangé dans le secret GitHub `CLOUDFLARE_DEPLOY_TOKEN`.
2. Une publication dépose les deux Workers sur `*.workers.dev` ; on vérifie qu'ils répondent comme Pages.
3. Secrets : on les range dans GitHub (`BOL_CLIENT_ID`, `BOL_CLIENT_SECRET`, `BREVO_API_KEY`, `PILOTE_MOT_DE_PASSE`), puis le workflow « Secrets des Workers » les recopie dans les deux Workers.
4. Domaines : routes `quandacheter.com/*` et `wanneerkopen.com/*` vers les Workers (wrangler.jsonc), faites le 8 décembre 2026 ; les projets Pages ne servent plus et seront supprimés.
