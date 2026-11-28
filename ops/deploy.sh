#!/usr/bin/env bash
# Frontend Deployment CLI for Cloudflare Workers (Wrangler)
#
# Usage:
#   bash ops/deploy.sh <action> [--force]
#
# Actions:
#   check   Verify Wrangler authentication and local build toolchain
#   build   Compile Vite SPA with same-origin API prefix (VITE_API_URL="")
#   deploy  Verify Git main guard, build SPA, and deploy Worker via Wrangler
#   tail    Stream live Cloudflare Worker logs
set -euo pipefail

ACTION=${1:-}
case $ACTION in
  check|build|deploy|tail) ;;
  *)
    sed -n '2,11p' "$0" | sed 's/^# \{0,1\}//'
    exit 2
    ;;
esac
ARG2=${2:-}

HERE=$(cd "$(dirname "$0")" && pwd)
REPO=$(cd "$HERE/.." && pwd)
WORKER_DIR="$HERE/cloudflare-worker"
cd "$REPO"

[ -f "$HERE/deploy.conf" ] || { echo "ops/deploy.conf is missing."; exit 2; }
set -a; . "$HERE/deploy.conf"; set +a

if [ -f "$REPO/.env.cloudflare" ]; then
  set -a; . "$REPO/.env.cloudflare"; set +a
elif [ -f "$REPO/../source/.env.cloudflare" ]; then
  set -a; . "$REPO/../source/.env.cloudflare"; set +a
fi

check_git_main_guard() {
  if [ "$ARG2" = "--force" ] || [ "${FORCE_DEPLOY:-0}" = "1" ]; then
    echo ">> [Guard] --force flag detected. Skipping origin/main synchronization check."
    return 0
  fi

  echo "== Verifying Git Main Guard (frontend) =="

  if ! git rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    echo "ERROR: Not inside a Git repository. Pass --force to deploy anyway."
    exit 1
  fi

  if [ -n "$(git status --porcelain)" ]; then
    echo "ERROR: Working tree has uncommitted modifications."
    echo "Commit and push changes to main first, or override with: bash ops/deploy.sh deploy --force"
    exit 1
  fi

  echo "--> Fetching origin/main..."
  if ! git fetch origin main --quiet; then
    echo "ERROR: Failed to fetch origin/main. Check remote 'origin' or network."
    exit 1
  fi

  local local_sha remote_main_sha
  local_sha=$(git rev-parse HEAD)
  remote_main_sha=$(git rev-parse origin/main)

  if ! git merge-base --is-ancestor "$local_sha" "$remote_main_sha"; then
    local current_branch
    current_branch=$(git branch --show-current 2>/dev/null || echo "detached")
    echo "DEPLOYMENT BLOCKED: HEAD ($local_sha on '$current_branch') is not merged into origin/main ($remote_main_sha)."
    echo "Push/merge to main first, or override with: bash ops/deploy.sh deploy --force"
    exit 1
  fi

  echo ">> [Guard PASSED] Verified origin/main ($remote_main_sha)."
}

check() {
  echo "== Checking Wrangler auth & toolchain =="
  node -v
  npm -v
  npx --yes wrangler whoami
}

build() {
  echo "== Building Secure Notes Vite SPA (same-origin /api proxy mode) =="
  cd "$REPO"
  VITE_API_URL="" npm run build
}

deploy() {
  check_git_main_guard
  build
  echo "== Deploying $WORKER_NAME to Cloudflare Workers (proxy -> $BACKEND_API_ORIGIN) =="
  cd "$WORKER_DIR"
  npx --yes wrangler deploy --var "BACKEND_API_ORIGIN:$BACKEND_API_ORIGIN"
  echo "Frontend Cloudflare Worker deployment complete."
}

tail_logs() {
  cd "$WORKER_DIR"
  npx --yes wrangler tail
}

case $ACTION in
  check) check ;;
  build) build ;;
  deploy) deploy ;;
  tail) tail_logs ;;
esac
