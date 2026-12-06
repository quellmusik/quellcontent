import { resolveCaller, sampleMode } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const caller = await resolveCaller(request);
  if (caller instanceof Response) return caller;
  return Response.json(
    {
      caller,
      sample: caller.sample || sampleMode(),
      tokenConfigured: Boolean(process.env.AGENT_HUB_TOKEN?.trim()),
    },
    { headers: { "cache-control": "private, no-store" } },
  );
}
