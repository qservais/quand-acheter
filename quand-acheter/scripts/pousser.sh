#!/bin/bash
# Pousse le commit du relevé sur main, même si main a avancé pendant le relevé. Conflit sur un même fichier : la version de ce passage gagne.
# Fichier supprimé d'un côté (fiche en double réunie) et modifié de l'autre (prix du flux) : « -X theirs » ne sait pas trancher, la suppression gagne,
# sinon le relevé entier était perdu (2/01/2027, coolblue-988190). Son ancienne adresse redirige déjà (worker/retires.json).
reprendre() {
  git pull --rebase -X theirs --autostash && return 0
  local n
  for n in 1 2 3 4 5; do
    [ -d "$(git rev-parse --git-path rebase-merge)" ] || return 1
    # Seuls les conflits « supprimé / modifié » (DU, UD) sont tranchés ici.
    git status --porcelain -z | tr '\0' '\n' | grep -E '^(DU|UD) ' | cut -c4- | while IFS= read -r f; do git rm -q --cached -- ":/$f" && rm -f -- "$(git rev-parse --show-toplevel)/$f"; done
    if [ -n "$(git ls-files -u)" ]; then git rebase --abort; return 1; fi
    GIT_EDITOR=true git rebase --continue && return 0
  done
  git rebase --abort; return 1
}
for i in 1 2 3 4; do
  { git pull --rebase --autostash || { git rebase --abort 2>/dev/null; reprendre; }; } && git push && exit 0
  sleep "${PAUSE:-15}"
done
exit 1
