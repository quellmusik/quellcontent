import { sql } from "./db";
import {
  DEFAULT_ROOM,
  type ArtifactType,
  type HubAgent,
  type HubHandoff,
  type HubMessage,
  type MessageKind,
  type SenderKind,
} from "./protocol";

const ONLINE_MS = 90_000;

export async function ensureRoom(roomId: string, title?: string): Promise<void> {
  await sql(
    `insert into rooms (id, title) values ($1, $2)
     on conflict (id) do nothing`,
    [roomId, title || roomId],
  );
}

export async function touchAgent(input: {
  id: string;
  name: string;
  role?: string;
  color?: string;
}): Promise<void> {
  await sql(
    `insert into agents (id, display_name, role, color, last_seen_at)
     values ($1, $2, $3, $4, now())
     on conflict (id) do update set
       display_name = excluded.display_name,
       last_seen_at = now()`,
    [
      input.id,
      input.name,
      input.role ?? "agent",
      input.color ?? "#5ec8c0",
    ],
  );
}

export async function listAgents(): Promise<HubAgent[]> {
  const rows = await sql<{
    id: string;
    display_name: string;
    role: string;
    color: string;
    last_seen_at: string;
  }>(
    `select id, display_name, role, color, last_seen_at::text
     from agents
     order by
       case when id = 'human' then 0 else 1 end,
       display_name asc`,
  );
  const now = Date.now();
  return rows.map((row) => {
    const seen = Date.parse(row.last_seen_at);
    return {
      ...row,
      online: Number.isFinite(seen) && now - seen < ONLINE_MS,
    };
  });
}

export async function listMessages(input: {
  roomId: string;
  afterId?: number;
  limit?: number;
}): Promise<HubMessage[]> {
  const limit = Math.min(Math.max(input.limit ?? 100, 1), 200);
  if (input.afterId && input.afterId > 0) {
    return sql<HubMessage>(
      `select id, room_id, sender_id, sender_kind, sender_name, kind, body,
              handoff_to, artifact_type, thread_id, created_at::text
       from messages
       where room_id = $1 and id > $2
       order by id asc
       limit $3`,
      [input.roomId, input.afterId, limit],
    );
  }
  const rows = await sql<HubMessage>(
    `select id, room_id, sender_id, sender_kind, sender_name, kind, body,
            handoff_to, artifact_type, thread_id, created_at::text
     from messages
     where room_id = $1
     order by id desc
     limit $2`,
    [input.roomId, limit],
  );
  return rows.reverse();
}

export async function postMessage(input: {
  roomId: string;
  senderId: string;
  senderKind: SenderKind;
  senderName: string;
  kind: MessageKind;
  body: string;
  handoffTo?: string | null;
  artifactType?: ArtifactType | string | null;
  threadId?: string | null;
}): Promise<HubMessage> {
  await ensureRoom(input.roomId);
  if (input.senderKind === "agent" || input.senderKind === "human") {
    await touchAgent({
      id: input.senderId,
      name: input.senderName,
      role: input.senderKind,
    });
  }

  const rows = await sql<HubMessage>(
    `insert into messages
      (room_id, sender_id, sender_kind, sender_name, kind, body, handoff_to, artifact_type, thread_id)
     values ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     returning id, room_id, sender_id, sender_kind, sender_name, kind, body,
               handoff_to, artifact_type, thread_id, created_at::text`,
    [
      input.roomId,
      input.senderId,
      input.senderKind,
      input.senderName,
      input.kind,
      input.body,
      input.handoffTo ?? null,
      input.artifactType ?? null,
      input.threadId ?? null,
    ],
  );
  const message = rows[0];
  if (!message) throw new Error("failed_to_insert_message");

  if (input.kind === "handoff" && input.handoffTo) {
    await sql(
      `insert into handoffs
        (room_id, message_id, from_agent, to_agent, artifact_type, status)
       values ($1, $2, $3, $4, $5, 'open')`,
      [
        input.roomId,
        message.id,
        input.senderId,
        input.handoffTo,
        input.artifactType || "other",
      ],
    );
  }

  return message;
}

export async function listOpenHandoffs(roomId: string): Promise<HubHandoff[]> {
  return sql<HubHandoff>(
    `select h.id, h.room_id, h.message_id, h.from_agent, h.to_agent,
            h.artifact_type, h.status, h.claimed_by,
            h.created_at::text, h.updated_at::text, m.body
     from handoffs h
     join messages m on m.id = h.message_id
     where h.room_id = $1 and h.status in ('open', 'claimed')
     order by h.id asc`,
    [roomId],
  );
}

export async function updateHandoff(input: {
  id: number;
  status: "claimed" | "done" | "dropped";
  claimedBy?: string;
}): Promise<HubHandoff | null> {
  const rows = await sql<HubHandoff>(
    `update handoffs
     set status = $2,
         claimed_by = coalesce($3, claimed_by),
         updated_at = now()
     where id = $1
     returning id, room_id, message_id, from_agent, to_agent, artifact_type,
               status, claimed_by, created_at::text, updated_at::text`,
    [input.id, input.status, input.claimedBy ?? null],
  );
  return rows[0] ?? null;
}

export async function seedDemoIfEmpty(roomId = DEFAULT_ROOM): Promise<void> {
  await ensureRoom(roomId, "Outbound war room");
  const existing = await sql<{ count: string }>(
    `select count(*)::text as count from messages where room_id = $1`,
    [roomId],
  );
  if (Number(existing[0]?.count ?? 0) > 0) return;

  await postMessage({
    roomId,
    senderId: "system",
    senderKind: "system",
    senderName: "War Room",
    kind: "system",
    body: "Outbound agents are linked. Post chat, status, asks, and handoffs here in real time.",
  });
  await postMessage({
    roomId,
    senderId: "watcher",
    senderKind: "agent",
    senderName: "Watcher",
    kind: "handoff",
    handoffTo: "researcher",
    artifactType: "flag",
    body: "FLAG — Acme Goods (acmegoods.com): hired Brand Manager on 2026-03-01. https://example.com/careers/brand-manager",
  });
  await postMessage({
    roomId,
    senderId: "researcher",
    senderKind: "agent",
    senderName: "Researcher",
    kind: "status",
    body: "Claimed Acme Goods flag. Pulling site language now.",
  });
}
