-- How each person wants their invitation made, and what they would like to pay in.
-- Both stay empty for "not sure yet" and for anyone who joined before the question was asked.
alter table public.waitlist
  add column service text check (service in ('done_for_you', 'self_service')),
  add column pay_in text check (pay_in in ('naira', 'other'));
