# Section France (quandacheter.com/fr/)

Décidée le 8 décembre 2026 : d'après la Search Console, 48 % des clics viennent de France, 42 % de Belgique et 9 % du Canada.

## Forme

- Une section du domaine actuel, `quandacheter.com/fr/`, qui profite de son autorité. Aucun nouveau domaine, aucun DNS.
- Les pages sont dans `src/app/fr/`. Les dates sont calculées dans `src/lib/france.ts` et les marchands réglés dans `config/marchands-fr.mjs`.
- Le site néerlandais ne reprend ni `src/app/fr/` ni `config/marchands-fr.mjs` (`scripts/nl.mjs`).
- Pas de fiches produit avec des prix français : il n'y a pas encore de relevés en France. Elles viendront avec les flux des programmes Awin FR une fois acceptés.

## Pages

| Page France | Page belge jumelle (hreflang) |
|---|---|
| `/fr/` | `/` |
| `/fr/calendrier/` | `/calendrier/` |
| `/fr/soldes/` | `/soldes/` |
| `/fr/meilleur-moment-pour-acheter/<rayon>/` (rayons du menu) | `/meilleur-moment-pour-acheter/<rayon>/` |
| `/fr/french-days/`, `/fr/black-friday/` | aucune |

- hreflang : une page belge jumelle annonce `fr-BE`, `nl-BE` (si la page néerlandaise existe) et `fr-FR`. Une page France annonce `fr-FR` et `fr-BE`. Le site néerlandais ne change pas.
- Plan du site : `/fr/sitemap.xml`, annoncé dans `robots.txt` à côté de `/sitemap.xml`.
- Les canoniques pointent chacune sur leur propre page.

## Visiteurs en France sur les pages belges

`public/france.js`, chargé sur le site francophone. Le pays vient de Cloudflare (`/cdn-cgi/trace`), gardé en mémoire de session.

- Le bandeau rouge du haut devient « Vous êtes en France ? » et mène à la page France jumelle (lien `hreflang="fr-FR"` de la page), sinon à `/fr/`. Même hauteur : la page ne bouge pas.
- Les liens Amazon.com.be deviennent des liens Amazon.fr avec `quandachete0c-21` ; MediaMarkt et Alternate (Belgique) sont masqués sur les fiches.
- Pas de redirection automatique : les fiches produit n'ont pas d'équivalent français, et les robots (qui ne visitent pas depuis la France) doivent voir la même page que tout le monde.

## Dates

- Soldes : arrêté du 27 mai 2019, calculées pour chaque année (`soldesFr`). Quatre départements de l'Est, la Corse et l'outre-mer ont leurs propres dates (texte de la page soldes).
- French Days : éditions connues dans `FRENCH_DAYS` (src/lib/france.ts). Sinon l'année est estimée (fin avril), affichée « estimation ». Ajouter chaque édition dès qu'elle est annoncée.
- Fête des mères : dernier dimanche de mai, le premier dimanche de juin si c'est la Pentecôte. Fête des pères : 3e dimanche de juin.

## Affiliation

Un marchand devient affilié en remplissant `awin` (identifiant du programme) ou `tag` (Partenaires Amazon.fr) et `actif: true` dans `config/marchands-fr.mjs`. Avant cela, les liens sont de simples liens `nofollow`, comptés dans D1 « clics » (zones `fr-rayon`, `fr-black-friday`, `fr-french-days`).

## Candidatures (8 décembre 2026)

Awin, espace publicitaire « https://quandacheter.com/fr/ » (promo 3658973), éditeur 3171293. Envoyées, en attente :

| Programme | Identifiant Awin | Dans `marchands-fr.mjs` |
|---|---|---|
| Cdiscount FR | 6948 | `cdiscount` |
| Fnac FR | 12665 | `fnac` |
| Darty FR | 7735 | `darty` |
| ManoMano FR | 17547 | `manomano` |
| Back Market FR | 25197 | `backmarket` |
| alternate FR | 11424 | pas encore de marchand |
| Sony FR | 55801 | pas encore de marchand |

Une fois accepté : `actif: true` sur la ligne du marchand.

Partenaires Amazon.fr : inscrit le 8 décembre 2026, identifiant de suivi `quandachete0c-21`, liens actifs. Compte provisoire : Amazon vérifie le site après trois ventes (dans les 180 jours). Informations fiscales et de paiement à remplir par le propriétaire du compte.

Boulanger et LDLC ne sont pas sur Awin. Effiliation, Kwanko, Rakuten Advertising, CJ et TradeDoubler : pas de compte ouvert pour l'instant.
