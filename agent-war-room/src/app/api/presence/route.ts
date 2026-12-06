import { requireWriteCaller } from "@/lib/auth";
import { listAgents, touchAgent } from "@/lib/hub";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const caller = await requireWriteCaller(request);
  if (caller instanceof Response) return caller;

  await touchAgent({
    id: caller.kind === "agent" ? caller.id : "human",
    name: caller.name,
    role: caller.kind,
  });

  return Response.json(
    { ok: true, agents: await listAgents() },
    { headers: { "cache-control": "private, no-store" } },
  );
}
