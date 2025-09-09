#!/usr/bin/env bash
set -euo pipefail

REMOTE_URL="${1:-https://github.com/alfaopenai/HLL-KING.git}"

if ! command -v git >/dev/null 2>&1; then
  echo "Git is not installed. Install it and re-run." >&2
  exit 1
fi

[ -d .git ] || git init

# Optional local identity via envs
if [ -n "${GIT_LOCAL_NAME:-}" ]; then git config user.name "$GIT_LOCAL_NAME"; fi
if [ -n "${GIT_LOCAL_EMAIL:-}" ]; then git config user.email "$GIT_LOCAL_EMAIL"; fi

git add -A
if ! git diff --cached --quiet; then
  git commit -m "Initial import: project + UI/RTL fixes"
else
  echo "No changes to commit"
fi

git branch -M main || true

if git remote | grep -q '^origin$'; then
  git remote set-url origin "$REMOTE_URL"
else
  git remote add origin "$REMOTE_URL"
fi

git push -u origin main
echo "Done."

