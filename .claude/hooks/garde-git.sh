#!/usr/bin/env bash
# Hook PreToolUse (outil Bash) : bloque les commandes Git dangereuses pour l'équipe.
#   - git push --force / -f   (--force-with-lease reste autorisé)
#   - git push vers main ou master
#   - git push ou git commit quand la branche courante est main
# Code de sortie 2 = commande refusée ; le message sur stderr est renvoyé à Claude.
# Cas d'amorçage autorisés : dépôt sans aucun commit, ou main pas encore présente sur origin.
# Ne dépend que de bash, grep et sed (macOS, Linux, Git Bash sous Windows).

input=$(cat 2>/dev/null)

# Extrait le champ "command" du JSON reçu (sans jq). En cas d'échec, analyse tout le JSON.
cmd=$(printf '%s' "$input" | tr '\n' ' ' | sed -nE 's/.*"command"[[:space:]]*:[[:space:]]*"(([^"\\]|\\.)*)".*/\1/p')
[ -z "$cmd" ] && cmd="$input"

# Rien à vérifier si la commande n'appelle ni git push ni git commit.
printf '%s' "$cmd" | grep -Eq 'git[[:space:]]+(push|commit)' || exit 0

block() {
  echo "Commande bloquée par .claude/hooks/garde-git.sh : $1" >&2
  echo "Règles de l'équipe : docs/commun/05-GIT.md. Travaille sur une branche <rôle>/<sujet> et passe par une PR." >&2
  exit 2
}

dir="${CLAUDE_PROJECT_DIR:-.}"
current=$(git -C "$dir" branch --show-current 2>/dev/null)
has_commits=0; git -C "$dir" rev-parse --verify --quiet HEAD >/dev/null 2>&1 && has_commits=1
remote_main=0; git -C "$dir" rev-parse --verify --quiet refs/remotes/origin/main >/dev/null 2>&1 && remote_main=1
# La commande crée-t-elle d'abord une nouvelle branche ? (git switch -c / git checkout -b)
creates_branch=0
printf '%s' "$cmd" | grep -Eq 'git[[:space:]]+(switch[[:space:]]+(-c|-C|--create)|checkout[[:space:]]+(-b|-B))' && creates_branch=1

# --- git push ---
if printf '%s' "$cmd" | grep -Eq 'git[[:space:]]+push'; then
  # Partie de la commande qui suit « git push », jusqu'au prochain opérateur (&&, ||, ;, |).
  push_part=$(printf '%s' "$cmd" | sed -E 's/.*git[[:space:]]+push//; s/(&&|\|\||;|\|).*//')
  # On retire les options de force sûres avant de chercher une force brute.
  stripped=$(printf '%s' "$push_part" | sed -E 's/--force-with-lease(=[^[:space:]]*)?//g; s/--force-if-includes//g')
  if printf '%s' "$stripped" | grep -Eq -- '--force|(^|[[:space:]])-[a-zA-Z]*f[a-zA-Z]*([[:space:]]|$)|(^|[[:space:]])\+[^[:space:]]'; then
    block "git push --force est interdit (utilise --force-with-lease, et seulement sur ta propre branche)."
  fi
  if [ "$remote_main" -eq 1 ]; then
    if printf '%s' "$push_part" | grep -Eq '(^|[[:space:]:])(main|master)([[:space:]]|$)'; then
      block "push direct vers main interdit."
    fi
    if [ "$current" = "main" ] && [ "$creates_branch" -eq 0 ]; then
      block "tu es sur main : crée une branche (git switch -c <rôle>/<sujet>) avant de pousser."
    fi
  fi
fi

# --- git commit ---
if printf '%s' "$cmd" | grep -Eq 'git[[:space:]]+commit'; then
  if [ "$current" = "main" ] && [ "$has_commits" -eq 1 ] && [ "$creates_branch" -eq 0 ]; then
    block "commit sur main interdit : crée d'abord une branche (git switch -c <rôle>/<sujet>)."
  fi
fi

exit 0
