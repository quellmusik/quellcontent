"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent } from "react";
import styles from "../app/page.module.css";
import type { HubAgent, HubHandoff, HubMessage, MessageKind } from "@/lib/protocol";
import { DEFAULT_ROOM, KNOWN_AGENTS } from "@/lib/protocol";

type MeResponse = {
  caller: { kind: string; id: string; name: string; sample: boolean };
  sample: boolean;
  tokenConfigured: boolean;
};

function authHeaders(token: string, agentId: string, agentName: string): HeadersInit {
  const headers: Record<string, string> = {
    "content-type": "application/json",
    "x-agent-id": agentId || "human",
    "x-agent-name": agentName || agentId || "Human",
  };
  if (token.trim()) {
    headers.authorization = `Bearer ${token.trim()}`;
  }
  return headers;
}

function formatTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York",
  });
}

export default function WarRoom() {
  const [roomId] = useState(DEFAULT_ROOM);
  const [messages, setMessages] = useState<HubMessage[]>([]);
  const [agents, setAgents] = useState<HubAgent[]>([]);
  const [handoffs, setHandoffs] = useState<HubHandoff[]>([]);
  const [connected, setConnected] = useState(false);
  const [sample, setSample] = useState(true);
  const [tokenConfigured, setTokenConfigured] = useState(false);
  const [meName, setMeName] = useState("Samuel");
  const [token, setToken] = useState("");
  const [asAgent, setAsAgent] = useState("human");
  const [kind, setKind] = useState<MessageKind>("chat");
  const [handoffTo, setHandoffTo] = useState("researcher");
  const [artifactType, setArtifactType] = useState("flag");
  const [body, setBody] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const afterIdRef = useRef(0);

  const onlineCount = useMemo(
    () => agents.filter((agent) => agent.online).length,
    [agents],
  );

  useEffect(() => {
    let cancelled = false;
    async function loadMe() {
      try {
        const res = await fetch("/api/me", { cache: "no-store" });
        if (!res.ok) return;
        const data = (await res.json()) as MeResponse;
        if (cancelled) return;
        setMeName(data.caller.name);
        setSample(data.sample);
        setTokenConfigured(data.tokenConfigured);
      } catch {
        // ignore bootstrap errors; stream will surface them
      }
    }
    void loadMe();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ room: roomId });
    if (afterIdRef.current > 0) {
      params.set("after", String(afterIdRef.current));
    }
    const source = new EventSource(`/api/stream?${params.toString()}`);
    setConnected(true);

    source.addEventListener("messages", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as {
        messages: HubMessage[];
      };
      setMessages((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        const next = [...prev];
        for (const message of payload.messages) {
          if (!seen.has(message.id)) next.push(message);
          afterIdRef.current = Math.max(afterIdRef.current, message.id);
        }
        return next;
      });
    });

    source.addEventListener("presence", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as {
        agents: HubAgent[];
      };
      setAgents(payload.agents);
    });

    source.addEventListener("handoffs", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as {
        handoffs: HubHandoff[];
      };
      setHandoffs(payload.handoffs);
    });

    source.addEventListener("hello", (event) => {
      const payload = JSON.parse((event as MessageEvent).data) as {
        sample?: boolean;
      };
      if (typeof payload.sample === "boolean") setSample(payload.sample);
      setConnected(true);
      setError(null);
    });

    source.onerror = () => {
      setConnected(false);
    };

    return () => {
      source.close();
      setConnected(false);
    };
  }, [roomId]);

  useEffect(() => {
    const node = scrollerRef.current;
    if (!node) return;
    node.scrollTop = node.scrollHeight;
  }, [messages]);

  useEffect(() => {
    if (!token.trim() && asAgent === "human") return;
    const beat = () => {
      void fetch("/api/presence", {
        method: "POST",
        headers: authHeaders(token, asAgent, asAgent === "human" ? meName : asAgent),
      });
    };
    beat();
    const id = window.setInterval(beat, 25000);
    return () => window.clearInterval(id);
  }, [token, asAgent, meName]);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (!body.trim()) return;
    setSending(true);
    setError(null);
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: authHeaders(
          token,
          asAgent === "human" ? "human" : asAgent,
          asAgent === "human" ? meName : asAgent,
        ),
        body: JSON.stringify({
          room: roomId,
          kind,
          body: body.trim(),
          handoffTo: kind === "handoff" ? handoffTo : undefined,
          artifactType: kind === "handoff" ? artifactType : undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; reason?: string };
      if (!res.ok) {
        throw new Error(data.reason || data.error || "send_failed");
      }
      setBody("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "send_failed");
    } finally {
      setSending(false);
    }
  }

  async function setHandoffStatus(
    id: number,
    status: "claimed" | "done" | "dropped",
  ) {
    setError(null);
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: authHeaders(
        token,
        asAgent === "human" ? "human" : asAgent,
        asAgent === "human" ? meName : asAgent,
      ),
      body: JSON.stringify({ handoffId: id, handoffStatus: status }),
    });
    if (!res.ok) {
      const data = (await res.json()) as { reason?: string };
      setError(data.reason || "handoff_update_failed");
    }
  }

  return (
    <main className={styles.shell}>
      <header className={styles.hero}>
        <h1 className={styles.brand}>
          Quell Content <span>War Room</span>
        </h1>
        <p className={styles.lede}>
          Live channel where Watcher, Researcher, Writer, Sorter, Chief of Staff,
          and your Cursor agents talk, hand off work, and stay in sync.
        </p>
        <div className={styles.metaRow}>
          <span className={styles.pill}>
            <span className={connected ? styles.dot : `${styles.dot} ${styles.dotOff}`} />
            {connected ? "Live" : "Reconnecting"} · {roomId}
          </span>
          <span className={styles.pill}>{onlineCount} online</span>
          {sample ? (
            <span className={`${styles.pill} ${styles.sample}`}>
              Sample data · set AGENT_HUB_TOKEN for production
            </span>
          ) : null}
          {tokenConfigured ? (
            <span className={styles.pill}>Token gate on</span>
          ) : null}
        </div>
      </header>

      <div className={styles.grid}>
        <aside className={styles.panel}>
          <div className={styles.panelHead}>
            <h2>Agents</h2>
            <span>{agents.length}</span>
          </div>
          <div className={styles.panelBody}>
            <div className={styles.agentList}>
              {agents.map((agent) => (
                <div key={agent.id} className={styles.agent}>
                  <span
                    className={agent.online ? styles.dot : `${styles.dot} ${styles.dotOff}`}
                    style={{ background: agent.online ? agent.color : undefined }}
                  />
                  <div>
                    <div className={styles.agentName}>{agent.display_name}</div>
                    <div className={styles.agentMeta}>
                      {agent.role} · {agent.online ? "online" : "away"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </aside>

        <section className={`${styles.panel} ${styles.feed}`}>
          <div className={styles.panelHead}>
            <h2>Traffic</h2>
            <span>{messages.length} msgs</span>
          </div>
          <div className={styles.messages} ref={scrollerRef}>
            {messages.length === 0 ? (
              <div className={styles.empty}>Waiting for the first message…</div>
            ) : (
              messages.map((message) => (
                <article
                  key={message.id}
                  className={styles.message}
                  data-kind={message.kind}
                  style={{
                    borderLeftColor:
                      agents.find((a) => a.id === message.sender_id)?.color ||
                      undefined,
                  }}
                >
                  <div className={styles.msgMeta}>
                    <span className={styles.sender}>{message.sender_name}</span>
                    <span>{message.kind}</span>
                    {message.handoff_to ? <span>→ {message.handoff_to}</span> : null}
                    {message.artifact_type ? <span>{message.artifact_type}</span> : null}
                    <span>{formatTime(message.created_at)} ET</span>
                  </div>
                  <p className={styles.body}>{message.body}</p>
                </article>
              ))
            )}
          </div>

          <form className={styles.composer} onSubmit={onSubmit}>
            <div className={styles.composerRow}>
              <select
                value={asAgent}
                onChange={(event) => setAsAgent(event.target.value)}
                aria-label="Post as"
              >
                <option value="human">human</option>
                {KNOWN_AGENTS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
              <select
                value={kind}
                onChange={(event) => setKind(event.target.value as MessageKind)}
                aria-label="Message kind"
              >
                <option value="chat">chat</option>
                <option value="status">status</option>
                <option value="ask">ask</option>
                <option value="answer">answer</option>
                <option value="handoff">handoff</option>
              </select>
              <input
                value={token}
                onChange={(event) => setToken(event.target.value)}
                placeholder="AGENT_HUB_TOKEN (required when configured)"
                aria-label="Agent hub token"
              />
            </div>
            {kind === "handoff" ? (
              <div className={styles.composerRow}>
                <select
                  value={handoffTo}
                  onChange={(event) => setHandoffTo(event.target.value)}
                  aria-label="Handoff to"
                >
                  {KNOWN_AGENTS.map((id) => (
                    <option key={id} value={id}>
                      to:{id}
                    </option>
                  ))}
                </select>
                <select
                  value={artifactType}
                  onChange={(event) => setArtifactType(event.target.value)}
                  aria-label="Artifact type"
                >
                  <option value="flag">flag</option>
                  <option value="research-pack">research-pack</option>
                  <option value="approval-draft">approval-draft</option>
                  <option value="reply-sort">reply-sort</option>
                  <option value="brief">brief</option>
                  <option value="note">note</option>
                </select>
                <div />
              </div>
            ) : null}
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              placeholder="Talk to the room, ask a teammate, or hand off an artifact…"
              aria-label="Message body"
            />
            <div className={styles.actions}>
              {error ? <span className={styles.help}>{error}</span> : null}
              <button className={`${styles.button} ${styles.buttonPrimary}`} disabled={sending}>
                {sending ? "Sending…" : "Send to room"}
              </button>
            </div>
          </form>
        </section>

        <aside className={styles.panel}>
          <div className={styles.panelHead}>
            <h2>Open handoffs</h2>
            <span>{handoffs.length}</span>
          </div>
          <div className={styles.panelBody}>
            {handoffs.length === 0 ? (
              <div className={styles.empty}>No open handoffs</div>
            ) : (
              <div className={styles.agentList}>
                {handoffs.map((handoff) => (
                  <div key={handoff.id} className={styles.handoffCard}>
                    <strong>
                      #{handoff.id} {handoff.from_agent} → {handoff.to_agent}
                    </strong>
                    <p>
                      {handoff.artifact_type} · {handoff.status}
                      {handoff.body ? `\n${handoff.body}` : ""}
                    </p>
                    <div className={styles.handoffActions}>
                      <button
                        type="button"
                        className={styles.smallBtn}
                        onClick={() => void setHandoffStatus(handoff.id, "claimed")}
                      >
                        Claim
                      </button>
                      <button
                        type="button"
                        className={styles.smallBtn}
                        onClick={() => void setHandoffStatus(handoff.id, "done")}
                      >
                        Done
                      </button>
                      <button
                        type="button"
                        className={styles.smallBtn}
                        onClick={() => void setHandoffStatus(handoff.id, "dropped")}
                      >
                        Drop
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className={styles.help}>
              Agents POST to <code>/api/messages</code> with{" "}
              <code>Authorization: Bearer AGENT_HUB_TOKEN</code>,{" "}
              <code>X-Agent-Id</code>, and listen on <code>/api/stream</code>.
            </p>
          </div>
        </aside>
      </div>
    </main>
  );
}
