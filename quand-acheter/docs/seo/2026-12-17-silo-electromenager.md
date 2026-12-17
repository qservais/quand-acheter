# Silo électroménager (17 décembre 2026)

Code : `src/lib/silo-electro.ts` (données), `src/components/SiloElectro.tsx` (bloc des mères et des filles), `src/app/quand-acheter/electromenager/page.tsx` (page d’entrée), `config/families.mjs` (filles).
Tout est calculé à chaque publication : aucun rayon, prix ni date n’est écrit dans le code.

## Choix des rayons

Un rayon entre dans le silo s’il compte au moins 8 modèles suivis depuis 14 jours (seuil des soldes par rayon, `lib/soldes`), les 5 mieux fournis.
Le 17 décembre 2026 (modèles uniques, versions réunies) :

| Rayon | Fiches | Suivis 14 j | Dans le silo |
|---|---|---|---|
| Machines à café | 417 | 68 | oui |
| Aspirateurs robots | 283 | 36 | oui |
| Aspirateurs balais | 275 | 24 | oui |
| Friteuses à air | 295 | 22 | oui |
| Réfrigérateurs, lave-vaisselle, lave-linge, fours… | 77 à 530 | 0 | non : relevés quotidiens depuis le 7-12 décembre |

Le gros électroménager entre seul dans le silo quand ses relevés atteignent 14 jours (fin décembre 2026 – début janvier 2027). En attendant, la page d’entrée le liste (fiches et premier jour de relevé), sans autre chiffre.

## Schéma

```
/quand-acheter/  ──>  /quand-acheter/electromenager/   (page d’entrée, BE-fr)
                          ├── /meilleur-moment-pour-acheter/machines-a-cafe/      (mère)
                          │     └── nespresso, delonghi, jura, machine-a-cafe-philips*, machine-krups*, machine-sage*
                          ├── /meilleur-moment-pour-acheter/aspirateurs-robots/   (mère)
                          │     └── roborock, roomba, dreame, robot-ecovacs*
                          ├── /meilleur-moment-pour-acheter/aspirateurs-balais/   (mère)
                          │     └── dyson, aspirateur-rowenta*, aspirateur-balai-bosch*
                          ├── /meilleur-moment-pour-acheter/friteuses-air/        (mère)
                          │     └── airfryer-philips (élargie à toutes les Philips du rayon), airfryer-ninja*
                          └── gros électroménager (liens vers les mères, relevés trop récents)
* nouvelle fille, en français de Belgique seulement (QA_FR)
```

Chaque mère et chaque fille porte le bloc « Quand acheter son électroménager » : page d’entrée, autres mères, soldes du rayon (`/soldes/{rayon}/`, lié et non dupliqué).

## Requête cible, donnée et visuel par URL

| URL | Requête cible | Donnée unique | Visuel | Index |
|---|---|---|---|---|
| /quand-acheter/electromenager/ | quand acheter son électroménager | modèles suivis par rayon, au plus bas du jour par rayon, mois commun, écart entre générations | calendrier rayon × mois, frises de générations | oui si 3 rayons ou plus |
| /meilleur-moment-pour-acheter/{rayon}/ | quand acheter {rayon} (inchangé) | prix médian et moins cher par marque (modèles uniques en stock) ; écart entre générations du rayon | barres de prix médian, frises de générations | inchangé |
| /quand-acheter/{famille}/ | quand acheter {une machine Krups…} | prix du jour contre plus bas relevé sur les modèles de la famille (`stats30`, au moins 5 modèles suivis) | chiffres clés ; frise de générations (Dyson V, Roborock Saros et Qrevo Edge, Dreame X et L, Ecovacs Deebot T et X) | inchangé (familles : 3 fiches au moins) |

Mois favorables (calendrier, FAQ, filles) : repères habituels écrits à la main (`bestMonths`, `months`), libellés « pas encore mesurés » ; seuls les prix sont relevés.
Nouvelles filles (QA_FR) : hors index et hors plan du site sans donnée propre (moins de 5 modèles suivis 14 jours et pas de frise) : `filleOk`. Aujourd’hui : Philips café.
Générations : seul le numéro du fabricant est lu ; la date montrée est le premier prix connu dans nos données, jamais une date de sortie.
Black Friday : mesuré sur les rayons du silo (même règle que `lib/black-friday`), affiché seulement avec 20 modèles mesurés ou plus. Édition 2026 : 9 modèles, rien d’affiché.

## Variantes

- Néerlandais : page d’entrée absente (`scripts/nl.mjs`, PAS_NL) ; nouvelles filles retirées (`nl/patchs.mjs` passe `SANS_QA_FR` à true dans `lib/families.ts`) ; aucun hreflang (`autrePage`, QA_FR).
- France : page d’entrée non construite (`scripts/france.mjs`, BELGES_SEULES) ; page d’entrée et nouvelles filles sans jumelle France ouverte (`lib/france.ts`, BELGES). Bloc du silo masqué (PAYS).

## Calendrier éditorial du rayon

| Quand | Quoi |
|---|---|
| Fin décembre 2026 | Le gros électroménager atteint 14 jours de relevés : vérifier qu’il entre dans le silo (5 rayons au plus) et créer ses filles (Bosch, Miele, Samsung, AEG, Liebherr) si 20 modèles ou plus. |
| 3-31 janvier 2027 | Soldes d’hiver : le bloc « au plus bas » de la page d’entrée et les pages `/soldes/{rayon}/` font le travail ; relire les frises de générations. |
| Juillet 2027 | Soldes d’été : premier test, sur nos relevés, des mois favorables (aujourd’hui repères habituels, non mesurés) des aspirateurs et airfryers. |
| Novembre 2027 | Black Friday : le bloc Black Friday de la page d’entrée s’ouvre seul si 20 modèles sont mesurés. Envisager alors un guide « Black Friday électroménager », chiffres à l’appui. |

Pas de guide pour l’instant : trois semaines de relevés quotidiens ne suffisent pas à un article vrai.
