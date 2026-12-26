-- People who asked for an RSVPhub invitation of their own.
create table public.waitlist (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null check (char_length(name) between 1 and 120),
  email text not null unique check (char_length(email) <= 254),
  event_type text not null check (event_type in ('wedding', 'engagement', 'birthday', 'naming', 'other')),
  event_date date,
  design text check (design in ('envelope', 'owambe', 'garden', 'editorial', 'boarding')),
  source text check (char_length(source) <= 40)
);

comment on column public.waitlist.source is 'Which invitation the visitor came from, e.g. chelsea-gabriel';

-- No policies on purpose: only the waitlist-join function, using the service role, may read or write.
alter table public.waitlist enable row level security;
revoke all on public.waitlist from anon, authenticated;
