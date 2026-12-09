# Sons des reels : sources et licences

Tous les sons viennent de [Freesound](https://freesound.org) et sont sous licence
**CC0 1.0 (domaine public)** : https://creativecommons.org/publicdomain/zero/1.0/
Aucune attribution n'est exigée ; elle est donnée ici par correction et pour la traçabilité.
Fichiers d'origine : aperçus MP3 publics de Freesound (128 kbit/s), récupérés le 9 décembre 2026
avec l'accord du propriétaire du dépôt. Licence vérifiée sur la page de chaque son le jour même.

| Fichier | Rôle | Son d'origine | Auteur | Page | Traitement |
| --- | --- | --- | --- | --- | --- |
| `musique.mp3` | musique de fond (120 bpm) | Funky Beats 2 | Ncone | https://freesound.org/people/Ncone/sounds/723173/ | aucun (lue à partir de 16,03 s, un temps fort) |
| `whoosh-1.mp3` | coupes et balayages | SWOSH-01 44.1kHz | qubodup | https://freesound.org/people/qubodup/sounds/59988/ | coupé à 0,03 s, −0,6 dB, fondu de sortie |
| `whoosh-2.mp3` | coupes et balayages | quick woosh | florianreichelt | https://freesound.org/people/florianreichelt/sounds/683101/ | coupé à 0,19 s, +3,6 dB, fondu de sortie |
| `whoosh-long.mp3` | pastille qui devient le fond, ouverture de fin | Whoosh.wav | crackles04 | https://freesound.org/people/crackles04/sounds/369698/ | extrait 3,4–5,3 s, +5,4 dB, fondus |
| `pop-1.mp3` | atterrissage du prix, pastille de remise | Plop! | Breviceps | https://freesound.org/people/Breviceps/sounds/447910/ | −1,4 dB |
| `pop-2.mp3` | atterrissage du prix, pastille de remise | Pop sound | deraj | https://freesound.org/people/deraj/sounds/202230/ | coupé à 0,18 s, +5 dB |
| `impact.mp3` | la remise qui s'écrase (une fois) | Cinematic Low Pitch Impact | Jofae | https://freesound.org/people/Jofae/sounds/408141/ | 2,8 premières secondes, −0,7 dB, fondu de sortie |

Candidats mesurés mais non retenus (même licence CC0) : Electronic Loop "Push'it"
(tukyo.eth, 625531 : tempo détecté instable), Electronic Loop "Bop'it" (tukyo.eth, 625530 : 140 bpm,
utilisée par le premier reel ; les séries de Shorts suivent une grille de 120 bpm), Dramatic Hit
(qubodup, 222517 : moins présent au-dessus de 150 Hz).

`sons.json` décrit le tempo, les volumes et l'avance de chaque son (délai entre le début du
fichier et son premier transitoire franc, ou son pic pour `whoosh-long`), pour que l'attaque tombe
une image après le geste à l'écran. Pour changer de musique : remplacer le fichier, mettre à jour
`bpm` (`npx hyperframes beats musique.mp3 --json`) et cette table.
