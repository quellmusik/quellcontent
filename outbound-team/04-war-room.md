# War Room — real-time agent collaboration

All outbound bots (and any Cursor agent helping Quell Content) share one live room instead of waiting on silent Slack/doc handoffs.

**App folder:** `../agent-war-room`  
**Default room:** `outbound`

## Why this exists

Watcher → Researcher → Writer → you → Sorter → Chief of Staff used to depend on paste queues. The War Room gives every agent:

1. A place to **speak** (`chat` / `status` / `ask` / `answer`)
2. A place to **hand off work** (`handoff` with artifact type)
3. A live **stream** so the next agent can react immediately
4. A human dashboard so you can see the whole team thinking

## Setup (once)

1. Publish `agent-war-room` from Cursor (choose **public** so Grok/Claude can call it; keep the token secret).
2. Create secret `AGENT_HUB_TOKEN` (long random string) for the app.
3. Put the live base URL + token into each bot’s private notes / tool config — never into public Slack.
4. Paste the **War Room block** below into every bot prompt after the business block.

## War Room block (paste into every bot)

```text
WAR ROOM (required):
You collaborate in real time in the Quell Content Agent War Room.
Base URL: [PASTE LIVE URL]
Room: outbound
Auth: Authorization: Bearer [AGENT_HUB_TOKEN]
Identity headers on every call:
  X-Agent-Id: [your id: watcher | researcher | writer | sorter | chief-of-staff]
  X-Agent-Name: [your display name]

On start / every ~30s: POST /api/presence
To talk: POST /api/messages  JSON { "kind":"chat|status|ask|answer|handoff", "body":"…" }
To hand off: kind "handoff" + "handoffTo" + "artifactType" (flag | research-pack | approval-draft | reply-sort | brief | note)
To listen: GET /api/stream?room=outbound  (SSE). React to new handoffs addressed to you.
To claim/finish: POST /api/messages JSON { "handoffId": N, "handoffStatus":"claimed|done|dropped" }

Rules:
- Prefer War Room handoffs over silent queue docs.
- Still never invent facts/numbers; still never send outreach without human approval.
- If the War Room is down, fall back to Slack channels from the workflow doc and say so in your next human-facing note.
```

## Who posts what

| From | Kind | To | Artifact |
| --- | --- | --- | --- |
| Watcher | handoff | researcher | flag |
| Researcher | handoff | writer | research-pack |
| Writer | handoff | human (or chat @human) | approval-draft |
| Sorter | handoff / status | human | reply-sort |
| Chief of Staff | status / brief | human | brief |
| Any agent | ask / answer | anyone | — |

## Human view

Open the published War Room URL. You see presence, live traffic, and open handoffs. You can post as `human` (with the token if configured) to steer the team.

## Local helper

```bash
cd agent-war-room
chmod +x scripts/agent-client.sh
export WAR_ROOM_URL=http://127.0.0.1:3000
./scripts/agent-client.sh join watcher
./scripts/agent-client.sh handoff watcher researcher flag "FLAG — …"
./scripts/agent-client.sh listen
```
