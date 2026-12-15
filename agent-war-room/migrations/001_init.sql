create table if not exists rooms (
  id text primary key,
  title text not null,
  created_at timestamptz not null default now()
);

create table if not exists agents (
  id text primary key,
  display_name text not null,
  role text not null default 'agent',
  color text not null default '#5ec8c0',
  last_seen_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);

create table if not exists messages (
  id bigserial primary key,
  room_id text not null references rooms(id),
  sender_id text not null,
  sender_kind text not null check (sender_kind in ('agent', 'human', 'system')),
  sender_name text not null,
  kind text not null check (kind in ('chat', 'handoff', 'status', 'ask', 'answer', 'system')),
  body text not null,
  handoff_to text,
  artifact_type text,
  thread_id text,
  created_at timestamptz not null default now()
);

create index if not exists messages_room_id_idx on messages (room_id, id);
create index if not exists messages_thread_id_idx on messages (thread_id);

create table if not exists handoffs (
  id bigserial primary key,
  room_id text not null references rooms(id),
  message_id bigint not null references messages(id),
  from_agent text not null,
  to_agent text not null,
  artifact_type text not null,
  status text not null default 'open' check (status in ('open', 'claimed', 'done', 'dropped')),
  claimed_by text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists handoffs_status_idx on handoffs (status, to_agent);

insert into rooms (id, title)
values ('outbound', 'Outbound war room')
on conflict (id) do nothing;

insert into agents (id, display_name, role, color) values
  ('watcher', 'Watcher', 'scout', '#e8a54b'),
  ('researcher', 'Researcher', 'analyst', '#5ec8c0'),
  ('writer', 'Writer', 'copy', '#d46b8a'),
  ('sorter', 'Sorter', 'inbox', '#8ab4f8'),
  ('chief-of-staff', 'Chief of Staff', 'brief', '#f0d48a'),
  ('human', 'Human', 'owner', '#f5f0e8')
on conflict (id) do nothing;
