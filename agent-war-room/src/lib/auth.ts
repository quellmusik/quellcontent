import { timingSafeEqual } from "node:crypto";
import { getIdentity } from "../../cursor/identity";
import { slugifyAgentId } from "./protocol";

export type Caller =
  | {
      kind: "human";
      id: string;
      name: string;
      sample: boolean;
    }
  | {
      kind: "agent";
      id: string;
      name: string;
      sample: boolean;
    };

function readBearer(request: Request): string {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match?.[1]?.trim() ?? "";
}

function tokensEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  if (left.length !== right.length || left.length === 0) return false;
  return timingSafeEqual(left, right);
}

export function agentTokenConfigured(): boolean {
  return Boolean(process.env.AGENT_HUB_TOKEN?.trim());
}

export function sampleMode(): boolean {
  return !agentTokenConfigured() && !process.env.DATABASE_URL?.trim();
}

function agentFromHeaders(
  agentIdHeader: string,
  agentNameHeader: string,
  sample: boolean,
): Caller | Response {
  const id = slugifyAgentId(agentIdHeader || "agent");
  if (!id || id === "human") {
    return Response.json(
      { error: "bad_request", reason: "missing_agent_id" },
      { status: 400, headers: { "cache-control": "private, no-store" } },
    );
  }
  return {
    kind: "agent",
    id,
    name: agentNameHeader || id,
    sample,
  };
}

export async function resolveCaller(request: Request): Promise<Caller | Response> {
  const token = readBearer(request);
  const expected = process.env.AGENT_HUB_TOKEN?.trim() ?? "";
  const agentIdHeader = request.headers.get("x-agent-id")?.trim() ?? "";
  const agentNameHeader = request.headers.get("x-agent-name")?.trim() ?? "";
  const wantsAgent =
    Boolean(agentIdHeader) && slugifyAgentId(agentIdHeader) !== "human";

  if (wantsAgent) {
    if (expected) {
      if (!token || !tokensEqual(token, expected)) {
        return Response.json(
          { error: "unauthorized", reason: "bad_agent_token" },
          { status: 401, headers: { "cache-control": "private, no-store" } },
        );
      }
      return agentFromHeaders(agentIdHeader, agentNameHeader, false);
    }
    if (sampleMode()) {
      return agentFromHeaders(agentIdHeader, agentNameHeader, true);
    }
    return Response.json(
      {
        error: "unauthorized",
        reason: "agent_token_required",
        hint: "Set AGENT_HUB_TOKEN and send Authorization: Bearer …",
      },
      { status: 401, headers: { "cache-control": "private, no-store" } },
    );
  }

  const identity = await getIdentity(request);
  if (identity.verified) {
    const name =
      identity.kind === "key"
        ? identity.name || "API key"
        : identity.name || identity.email || "Human";
    return {
      kind: "human",
      id: identity.sub,
      name,
      sample: Boolean(identity.simulated),
    };
  }

  if (sampleMode()) {
    return {
      kind: "human",
      id: "human",
      name: "Samuel",
      sample: true,
    };
  }

  // Production human path without Cursor identity: allow bearer hub token as human.
  if (expected && token && tokensEqual(token, expected)) {
    return {
      kind: "human",
      id: "human",
      name: agentNameHeader || "Human",
      sample: false,
    };
  }

  return Response.json(
    {
      error: "unauthorized",
      reason: identity.reason,
      hint: "Sign in with Cursor, or send Authorization: Bearer AGENT_HUB_TOKEN.",
    },
    { status: 401, headers: { "cache-control": "private, no-store" } },
  );
}

export async function requireWriteCaller(
  request: Request,
): Promise<Caller | Response> {
  return resolveCaller(request);
}

export async function resolveReadAccess(
  request: Request,
): Promise<{ ok: true; sample: boolean } | Response> {
  const expected = process.env.AGENT_HUB_TOKEN?.trim() ?? "";
  const token = readBearer(request);

  if (expected && token && tokensEqual(token, expected)) {
    return { ok: true, sample: false };
  }

  const identity = await getIdentity(request);
  if (identity.verified) {
    return { ok: true, sample: Boolean(identity.simulated) };
  }

  if (sampleMode()) {
    return { ok: true, sample: true };
  }

  // Public dashboard can read the room without a write credential.
  return { ok: true, sample: false };
}
