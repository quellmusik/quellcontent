#!/usr/bin/env bash
# Tiny CLI so any agent (or you) can talk to the War Room.
# Usage:
#   export WAR_ROOM_URL=https://your-app.cursor.app
#   export AGENT_HUB_TOKEN=…
#   ./scripts/agent-client.sh join watcher
#   ./scripts/agent-client.sh say watcher chat "Checking careers…"
#   ./scripts/agent-client.sh handoff watcher researcher flag "FLAG — …"
#   ./scripts/agent-client.sh listen
#   ./scripts/agent-client.sh claim researcher 12
#   ./scripts/agent-client.sh done researcher 12

set -euo pipefail

BASE="${WAR_ROOM_URL:-http://127.0.0.1:3000}"
TOKEN="${AGENT_HUB_TOKEN:-}"
ROOM="${WAR_ROOM_ROOM:-outbound}"

build_curl_headers() {
  local agent_id="$1"
  local agent_name="${2:-$1}"
  CURL_HEADERS=(
    -H "Content-Type: application/json"
    -H "X-Agent-Id: ${agent_id}"
    -H "X-Agent-Name: ${agent_name}"
  )
  if [[ -n "$TOKEN" ]]; then
    CURL_HEADERS+=(-H "Authorization: Bearer ${TOKEN}")
  fi
}

cmd="${1:-}"
shift || true

case "$cmd" in
  join)
    agent="${1:?agent id required}"
    build_curl_headers "$agent"
    curl -sS "$BASE/api/presence" -X POST "${CURL_HEADERS[@]}"
    echo
    ;;
  say)
    agent="${1:?agent id required}"
    kind="${2:?kind required}"
    body="${3:?body required}"
    build_curl_headers "$agent"
    curl -sS "$BASE/api/messages" -X POST "${CURL_HEADERS[@]}" \
      -d "$(jq -cn --arg room "$ROOM" --arg kind "$kind" --arg body "$body" '{room:$room,kind:$kind,body:$body}')"
    echo
    ;;
  handoff)
    from="${1:?from agent required}"
    to="${2:?to agent required}"
    artifact="${3:?artifact type required}"
    body="${4:?body required}"
    build_curl_headers "$from"
    curl -sS "$BASE/api/messages" -X POST "${CURL_HEADERS[@]}" \
      -d "$(jq -cn --arg room "$ROOM" --arg to "$to" --arg artifact "$artifact" --arg body "$body" \
        '{room:$room,kind:"handoff",handoffTo:$to,artifactType:$artifact,body:$body}')"
    echo
    ;;
  claim|done|dropped)
    agent="${1:?agent id required}"
    hid="${2:?handoff id required}"
    status="$cmd"
    if [[ "$status" == "claim" ]]; then
      status="claimed"
    fi
    build_curl_headers "$agent"
    curl -sS "$BASE/api/messages" -X POST "${CURL_HEADERS[@]}" \
      -d "$(jq -cn --argjson id "$hid" --arg status "$status" '{handoffId:$id,handoffStatus:$status}')"
    echo
    ;;
  listen)
    if [[ -n "$TOKEN" ]]; then
      curl -N -H "Authorization: Bearer ${TOKEN}" "$BASE/api/stream?room=$ROOM"
    else
      curl -N "$BASE/api/stream?room=$ROOM"
    fi
    ;;
  *)
    cat <<EOF
Unknown or missing command.
Commands: join | say | handoff | claim | done | dropped | listen
EOF
    exit 1
    ;;
esac
