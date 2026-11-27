#!/usr/bin/env bash
# Protège la branche main du dépôt. À lancer UNE SEULE FOIS par l'admin du dépôt (Edouard).
#   bash scripts/proteger-main.sh                 # dépôt par défaut
#   bash scripts/proteger-main.sh proprio/depot   # autre dépôt
#
# Ce que fait le script :
#   1. Réglages du dépôt : fusion en squash uniquement, suppression automatique des branches fusionnées,
#      fusion automatique autorisée.
#   2. Ensemble de règles (ruleset) sur la branche par défaut : interdit de la supprimer et de la
#      réécrire (force-push), PR obligatoire, 0 approbation en général, mais relecture CODEOWNERS
#      obligatoire pour les fichiers partagés (voir .github/CODEOWNERS).
# Personne ne contourne ces règles, pas même l'admin.
#
# Dépôt privé : les rulesets demandent que le propriétaire ait GitHub Pro (gratuit avec le
# GitHub Student Developer Pack). En cas d'erreur 403, on s'en passe : les hooks Claude
# (.claude/hooks/garde-git.sh) bloquent déjà le push direct sur main et le force-push.
#
# Plus tard, quand la CI existe : Settings → Rules → « Protection de main » → ajouter
# « Require status checks to pass » avec le job de la CI.

set -u
REPO="${1:-EdouardHub/Hackathon-Table_3}"

command -v gh >/dev/null 2>&1 || { echo "gh n'est pas installé (brew install gh, puis gh auth login)."; exit 1; }

echo "1/2 · Réglages de fusion du dépôt $REPO…"
if gh api -X PATCH "repos/$REPO" \
     -F allow_squash_merge=true -F allow_merge_commit=false -F allow_rebase_merge=false \
     -F delete_branch_on_merge=true -F allow_auto_merge=true >/dev/null; then
  echo "    OK"
else
  echo "    Échec (es-tu bien admin du dépôt ?)"
fi

echo "2/2 · Ruleset « Protection de main »…"
if gh api -X POST "repos/$REPO/rulesets" --input - >/dev/null <<'JSON'
{
  "name": "Protection de main",
  "target": "branch",
  "enforcement": "active",
  "bypass_actors": [],
  "conditions": { "ref_name": { "include": ["~DEFAULT_BRANCH"], "exclude": [] } },
  "rules": [
    { "type": "deletion" },
    { "type": "non_fast_forward" },
    {
      "type": "pull_request",
      "parameters": {
        "required_approving_review_count": 0,
        "dismiss_stale_reviews_on_push": false,
        "require_code_owner_review": true,
        "require_last_push_approval": false,
        "required_review_thread_resolution": false
      }
    }
  ]
}
JSON
then
  echo "    OK. Vérifie dans Settings → Rules → Rulesets."
else
  echo "    Échec. Si l'erreur parle de GitHub Pro : active le Student Pack (https://education.github.com/pack)"
  echo "    puis relance, ou crée la règle à la main dans Settings → Rules. Sinon, les hooks de garde suffisent."
fi
