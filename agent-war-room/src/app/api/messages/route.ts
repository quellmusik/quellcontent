import { requireWriteCaller, resolveReadAccess } from "@/lib/auth";
import {
  listMessages,
  listOpenHandoffs,
  postMessage,
  seedDemoIfEmpty,
  updateHandoff,
} from "@/lib/hub";
import {
  DEFAULT_ROOM,
  isMessageKind,
  type ArtifactType,
  type MessageKind,
} from "@/lib/protocol";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await resolveReadAccess(request);
  if (access instanceof Response) return access;

  const url = new URL(request.url);
  const roomId = url.searchParams.get("room")?.trim() || DEFAULT_ROOM;
  const afterId = Number(url.searchParams.get("after") || "0");
  const limit = Number(url.searchParams.get("limit") || "100");

  if (access.sample) {
    await seedDemoIfEmpty(roomId);
  }

  const [messages, handoffs] = await Promise.all([
    listMessages({
      roomId,
      afterId: Number.isFinite(afterId) ? afterId : 0,
      limit: Number.isFinite(limit) ? limit : 100,
    }),
    listOpenHandoffs(roomId),
  ]);

  return Response.json(
    { roomId, messages, handoffs, sample: access.sample },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const caller = await requireWriteCaller(request);
  if (caller instanceof Response) return caller;

  let payload: {
    room?: string;
    kind?: string;
    body?: string;
    handoffTo?: string;
    artifactType?: string;
    threadId?: string;
    handoffId?: number;
    handoffStatus?: "claimed" | "done" | "dropped";
  };

  try {
    payload = (await request.json()) as typeof payload;
  } catch {
    return Response.json(
      { error: "bad_request", reason: "invalid_json" },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  if (payload.handoffId && payload.handoffStatus) {
    const updated = await updateHandoff({
      id: payload.handoffId,
      status: payload.handoffStatus,
      claimedBy: caller.kind === "agent" ? caller.id : caller.name,
    });
    if (!updated) {
      return Response.json(
        { error: "not_found", reason: "handoff_missing" },
        { status: 404, headers: { "cache-control": "private, no-store" } },
      );
    }
    const statusMessage = await postMessage({
      roomId: updated.room_id,
      senderId: caller.kind === "agent" ? caller.id : "human",
      senderKind: caller.kind,
      senderName: caller.name,
      kind: "status",
      body: `Handoff #${updated.id} → ${payload.handoffStatus}${
        updated.to_agent ? ` (for ${updated.to_agent})` : ""
      }`,
      threadId: String(updated.message_id),
    });
    return Response.json(
      { handoff: updated, message: statusMessage },
      { headers: { "cache-control": "private, no-store" } },
    );
  }

  const body = payload.body?.trim() ?? "";
  if (!body) {
    return Response.json(
      { error: "bad_request", reason: "empty_body" },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  const kind: MessageKind = isMessageKind(payload.kind || "chat")
    ? ((payload.kind || "chat") as MessageKind)
    : "chat";

  if (kind === "handoff" && !payload.handoffTo?.trim()) {
    return Response.json(
      { error: "bad_request", reason: "handoff_requires_to" },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }

  const message = await postMessage({
    roomId: payload.room?.trim() || DEFAULT_ROOM,
    senderId: caller.kind === "agent" ? caller.id : "human",
    senderKind: caller.kind,
    senderName: caller.name,
    kind,
    body,
    handoffTo: payload.handoffTo?.trim() || null,
    artifactType: (payload.artifactType?.trim() ||
      null) as ArtifactType | null,
    threadId: payload.threadId?.trim() || null,
  });

  return Response.json(
    { message },
    { status: 201, headers: { "cache-control": "private, no-store" } },
  );
}
