#!/usr/bin/env bash
# Deploys one version of the app on the server.
# Usage: bash scripts/deploy.sh <commit-sha>
# The version is a Git commit ID. The same ID is the image tag in ECR.
# If the new version does not become healthy, the previous version is restored.
set -euo pipefail

REPO_DIR="/opt/cloudops-hub"
REGION="${AWS_REGION:-ap-south-1}"
ACCOUNT=""

log() { echo "[deploy] $*"; }

# Tag of the backend image that is running right now (empty if nothing runs).
running_tag() {
  local image
  image=$(docker ps -q \
    --filter "label=com.docker.compose.project=cloudops" \
    --filter "label=com.docker.compose.service=backend" \
    | head -n 1 | xargs -r docker inspect --format '{{.Config.Image}}')
  echo "${image##*:}"
}

# Wait up to 2.5 minutes for the API (with database) and the website to answer.
wait_healthy() {
  local attempt
  for attempt in $(seq 1 30); do
    if curl -fsS --max-time 5 http://localhost/api/health/ > /dev/null \
      && curl -fsS --max-time 5 http://localhost/ > /dev/null; then
      return 0
    fi
    log "not healthy yet (attempt ${attempt}/30)"
    sleep 5
  done
  return 1
}

# Start one version. Every step ends with "|| return 1" because
# "set -e" does not stop a function that is used inside an "if".
start_version() {
  local tag="$1"
  git -C "$REPO_DIR" fetch --quiet origin || return 1
  git -C "$REPO_DIR" checkout --quiet --force "$tag" || return 1
  cd "$REPO_DIR/docker" || return 1
  export COMPOSE_FILE="docker-compose.yml:docker-compose.prod.yml"
  export ECR_REGISTRY="${ACCOUNT}.dkr.ecr.${REGION}.amazonaws.com"
  export IMAGE_TAG="$tag"
  docker compose pull migrate backend frontend || return 1
  docker compose up -d --no-build || return 1
  # nginx must reconnect to the new backend container.
  docker compose restart nginx || return 1
  wait_healthy
}

# Monitoring is separate from the app: if it fails, the app is NOT rolled back.
start_monitoring() {
  cd "$REPO_DIR/docker" || return 1
  docker compose \
    -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.monitoring.yml \
    up -d --no-build --force-recreate prometheus grafana node-exporter cadvisor
    }

main() {
  local new_tag="${1:?Usage: deploy.sh <commit-sha>}"
  local previous_tag
  previous_tag="$(running_tag)"
  ACCOUNT="$(aws sts get-caller-identity --query Account --output text)"

  log "previous version: ${previous_tag:-none}"
  log "new version:      ${new_tag}"

  aws ecr get-login-password --region "$REGION" \
    | docker login --username AWS --password-stdin "${ACCOUNT}.dkr.ecr.${REGION}.amazonaws.com"

    if start_version "$new_tag"; then
    start_monitoring || log "WARNING: monitoring did not start (the app is fine)."
    log "SUCCESS: ${new_tag} is running and healthy."
    return 0
  fi

  log "ERROR: version ${new_tag} did not become healthy."
  if [ -n "$previous_tag" ] && [ "$previous_tag" != "$new_tag" ]; then
    log "Rolling back to ${previous_tag}"
    if start_version "$previous_tag"; then
      log "ROLLBACK DONE: ${previous_tag} is healthy again."
    else
      log "ROLLBACK FAILED: manual action needed."
    fi
  else
    log "There is no previous version to roll back to."
  fi
  return 1
}

# Everything is in functions and runs from here, so Bash has already read the
# whole file before "git checkout" replaces it with another version.
main "$@"
exit 0