create table if not exists public.emails (
  id uuid primary key default gen_random_uuid(),
  thread_id text not null,
  domain text not null,
  sender text not null,
  sender_name text not null,
  recipient text not null,
  subject text not null default '(No Subject)',
  body text not null default '',
  folder text not null default 'inbox',
  unread boolean not null default true,
  starred boolean not null default false,
  has_attachments boolean not null default false,
  resend_id text,
  created_at timestamptz not null default now()
);

create table if not exists public.voice_mails (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  duration text not null,
  audio_filter text not null,
  storage_path text,
  created_at timestamptz not null default now()
);

alter table public.emails enable row level security;
alter table public.voice_mails enable row level security;

create policy "emails_all" on public.emails for all using (true) with check (true);
create policy "voice_mails_all" on public.voice_mails for all using (true) with check (true);
