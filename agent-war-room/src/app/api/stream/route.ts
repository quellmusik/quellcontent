import { resolveReadAccess } from "@/lib/auth";
import { listAgents, listMessages, listOpenHandoffs, seedDemoIfEmpty } from "@/lib/hub";
import { DEFAULT_ROOM } from "@/lib/protocol";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(request: Request) {
  const access = await resolveReadAccess(request);
  if (access instanceof Response) return access;

  const url = new URL(request.url);
  const roomId = url.searchParams.get("room")?.trim() || DEFAULT_ROOM;
  let afterId = Number(url.searchParams.get("after") || "0");
  if (!Number.isFinite(afterId) || afterId < 0) afterId = 0;

  if (access.sample) {
    await seedDemoIfEmpty(roomId);
  }

  const encoder = new TextEncoder();
  let closed = false;

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: string, data: unknown) => {
        if (closed) return;
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`),
        );
      };

      send("hello", { roomId, sample: access.sample, afterId });

      const tick = async () => {
        if (closed) return;
        try {
          const [messages, agents, handoffs] = await Promise.all([
            listMessages({ roomId, afterId, limit: 100 }),
            listAgents(),
            listOpenHandoffs(roomId),
          ]);
          if (messages.length > 0) {
            afterId = messages[messages.length - 1]!.id;
            send("messages", { messages });
          }
          send("presence", { agents });
          send("handoffs", { handoffs });
          send("ping", { at: new Date().toISOString(), afterId });
        } catch (error) {
          send("error", {
            message:
              error instanceof Error ? error.message : "stream_tick_failed",
          });
        }
      };

      await tick();
      const interval = setInterval(() => {
        void tick();
      }, 1500);

      const close = () => {
        if (closed) return;
        closed = true;
        clearInterval(interval);
        try {
          controller.close();
        } catch {
          // already closed
        }
      };

      request.signal.addEventListener("abort", close);
    },
    cancel() {
      closed = true;
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream; charset=utf-8",
      "cache-control": "no-cache, no-transform",
      connection: "keep-alive",
      "x-accel-buffering": "no",
    },
  });
}
