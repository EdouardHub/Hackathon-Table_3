#!/usr/bin/env bash
# Hook SessionStart : sa sortie est ajoutée au contexte de Claude à chaque début de session.
# Il ne modifie rien. Il informe Claude (rôle, retard sur main, questions reçues)
# et lui demande de lancer la skill « debut » (ou « demarrage » si le rôle est inconnu).
# Ne dépend que de bash et de git (macOS, Linux, Git Bash sous Windows).

input=$(cat 2>/dev/null)
cd "${CLAUDE_PROJECT_DIR:-.}" 2>/dev/null || exit 0
git rev-parse --is-inside-work-tree >/dev/null 2>&1 || exit 0

role=""
[ -f .claude/role.local ] && role=$(tr -d '[:space:]' < .claude/role.local)

# Après une compaction du contexte : rappel court, pas de nouvelle routine complète.
case "$input" in
  *'"source":"compact"'*|*'"source": "compact"'*)
    echo "Contexte compacté. Rôle : ${role:-inconnu}. Si besoin, relis la section État de docs/equipe/${role:-<rôle>}.md. Ne relance pas la skill debut."
    exit 0 ;;
esac

# Récupère l'état du dépôt distant sans jamais bloquer sur une demande de mot de passe.
GIT_TERMINAL_PROMPT=0 git fetch --prune --quiet origin >/dev/null 2>&1
fetch_ok=$?

echo "=== Hackathon-Table_3 · début de session ==="
case "$role" in
  data|reco|social|front)
    echo "Rôle de ton humain : $role. Son fichier de rôle : docs/equipe/$role.md" ;;
  "")
    echo "Rôle inconnu (.claude/role.local absent). Lance la skill « demarrage » AVANT TOUTE AUTRE CHOSE." ;;
  *)
    echo "Rôle « $role » invalide dans .claude/role.local (attendu : data, reco, social ou front). Lance la skill « demarrage »." ;;
esac

branch=$(git branch --show-current 2>/dev/null)
echo "Branche actuelle : ${branch:-(détachée)}"
[ "$fetch_ok" -ne 0 ] && echo "Attention : git fetch a échoué (réseau ou authentification). L'état ci-dessous peut être ancien."

if git rev-parse --verify --quiet refs/remotes/origin/main >/dev/null; then
  if git rev-parse --verify --quiet HEAD >/dev/null; then
    behind=$(git rev-list --count HEAD..origin/main 2>/dev/null)
    echo "Retard sur origin/main : ${behind:-?} commit(s)"
    changed=$(git diff --name-only HEAD...origin/main -- CLAUDE.md docs .claude supabase/migrations 2>/dev/null | head -20)
    if [ -n "$changed" ]; then
      echo "Docs, contrats, règles ou migrations modifiés sur main depuis ta position :"
      printf '%s\n' "$changed" | sed 's/^/  - /'
    fi
  fi
fi

dirty=$(git status --porcelain 2>/dev/null | wc -l | tr -d ' ')
[ "${dirty:-0}" != "0" ] && echo "Fichiers modifiés non commités : $dirty"

# Questions ouvertes adressées à ce rôle (ou à tous), sur toutes les branches poussées.
case "$role" in
  data|reco|social|front)
    refs=$(git for-each-ref --format='%(refname:short)' refs/remotes/origin 2>/dev/null | grep -v 'HEAD$')
    if [ -n "$refs" ]; then
      # shellcheck disable=SC2086
      questions=$(git grep -h -E "^- \[ \] Q-[A-Z]+-[0-9]+ → ($role|tous) " $refs -- docs/equipe 2>/dev/null | sort -u | head -15)
      if [ -n "$questions" ]; then
        echo "Questions ouvertes adressées à « $role » (vérifie qu'elles ne sont pas déjà résolues) :"
        printf '%s\n' "$questions" | sed 's/^/  /'
      fi
    fi ;;
esac

echo ""
case "$role" in
  data|reco|social|front)
    echo "Action attendue : au premier message de ton humain, lance la skill « debut » avant tout autre travail, sauf s'il te demande explicitement de ne pas le faire." ;;
  *)
    echo "Action attendue : au premier message de ton humain, lance la skill « demarrage »." ;;
esac
exit 0
