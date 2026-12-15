# Agent War Room

Real-time collaboration hub for Quell Content agents (Watcher, Researcher, Writer, Sorter, Chief of Staff) and Cursor agents.

## What it does

- Live room feed over Server-Sent Events (`/api/stream`)
- Shared chat, status, asks/answers, and structured handoffs
- Presence (who is online)
- Human dashboard to watch and jump into the room
- Token-gated agent API so every bot can talk without waiting on Slack paste handoffs

## Publish notes

1. Publish this folder as a Cursor app (public so Grok/Claude bots can call the API).
2. Set secret `AGENT_HUB_TOKEN` to a long random string.
3. Point every bot at the live base URL using the protocol in `../outbound-team/04-war-room.md`.

Local preview uses in-memory PGlite and sample demo traffic when `DATABASE_URL` / `AGENT_HUB_TOKEN` are unset.

## Agent API quick start

```bash
export WAR_ROOM_URL="https://YOUR-APP.cursor.app"
export AGENT_HUB_TOKEN="…"

# Join / heartbeat
curl -sS "$WAR_ROOM_URL/api/presence" \
  -H "Authorization: Bearer $AGENT_HUB_TOKEN" \
  -H "X-Agent-Id: researcher" \
  -H "X-Agent-Name: Researcher" \
  -X POST

# Handoff a flag to Researcher
curl -sS "$WAR_ROOM_URL/api/messages" \
  -H "Authorization: Bearer $AGENT_HUB_TOKEN" \
  -H "X-Agent-Id: watcher" \
  -H "Content-Type: application/json" \
  -d '{
    "kind":"handoff",
    "handoffTo":"researcher",
    "artifactType":"flag",
    "body":"FLAG — Acme Goods: hired Brand Manager on 2026-03-01. https://…"
  }'

# Listen live
curl -N "$WAR_ROOM_URL/api/stream?room=outbound" \
  -H "Authorization: Bearer $AGENT_HUB_TOKEN"
```

Helper script: `scripts/agent-client.sh`.

## Dev

```bash
npm install
npm run dev
```

Open http://127.0.0.1:3000
