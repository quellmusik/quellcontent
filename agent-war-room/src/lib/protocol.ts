export const DEFAULT_ROOM = "outbound";

export const KNOWN_AGENTS = [
  "watcher",
  "researcher",
  "writer",
  "sorter",
  "chief-of-staff",
] as const;

export type KnownAgent = (typeof KNOWN_AGENTS)[number];

export type MessageKind =
  | "chat"
  | "handoff"
  | "status"
  | "ask"
  | "answer"
  | "system";

export type SenderKind = "agent" | "human" | "system";

export type HandoffStatus = "open" | "claimed" | "done" | "dropped";

export type ArtifactType =
  | "flag"
  | "research-pack"
  | "approval-draft"
  | "reply-sort"
  | "brief"
  | "note"
  | "other";

export type HubMessage = {
  id: number;
  room_id: string;
  sender_id: string;
  sender_kind: SenderKind;
  sender_name: string;
  kind: MessageKind;
  body: string;
  handoff_to: string | null;
  artifact_type: string | null;
  thread_id: string | null;
  created_at: string;
};

export type HubAgent = {
  id: string;
  display_name: string;
  role: string;
  color: string;
  last_seen_at: string;
  online: boolean;
};

export type HubHandoff = {
  id: number;
  room_id: string;
  message_id: number;
  from_agent: string;
  to_agent: string;
  artifact_type: string;
  status: HandoffStatus;
  claimed_by: string | null;
  created_at: string;
  updated_at: string;
  body?: string;
};

export function isMessageKind(value: string): value is MessageKind {
  return (
    value === "chat" ||
    value === "handoff" ||
    value === "status" ||
    value === "ask" ||
    value === "answer" ||
    value === "system"
  );
}

export function slugifyAgentId(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}
