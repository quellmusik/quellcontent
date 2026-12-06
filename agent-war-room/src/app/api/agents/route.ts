import { resolveReadAccess, requireWriteCaller } from "@/lib/auth";
import { listAgents, touchAgent } from "@/lib/hub";
import { slugifyAgentId } from "@/lib/protocol";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const access = await resolveReadAccess(request);
  if (access instanceof Response) return access;
  const agents = await listAgents();
  return Response.json(
    { agents, sample: access.sample },
    { headers: { "cache-control": "private, no-store" } },
  );
}

export async function POST(request: Request) {
  const caller = await requireWriteCaller(request);
  if (caller instanceof Response) return caller;

  let body: { id?: string; name?: string; role?: string; color?: string } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    body = {};
  }

  const id =
    caller.kind === "agent"
      ? caller.id
      : slugifyAgentId(body.id || caller.name) || "human";
  const name = body.name?.trim() || caller.name;

  await touchAgent({
    id,
    name,
    role: body.role || caller.kind,
    color: body.color,
  });

  const agents = await listAgents();
  return Response.json(
    { ok: true, agent: agents.find((a) => a.id === id), agents },
    { headers: { "cache-control": "private, no-store" } },
  );
}
