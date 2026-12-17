-- Security review (17 Dec 2026). Paste into the Supabase SQL Editor once.
--
-- 1. AI usage is now written only by the server (secret key) after a successful AI answer.
--    Users can still read their own rows (Settings shows "voice notes this month"),
--    but can no longer insert rows themselves.
-- 2. Length limits on free-text fields, so nobody can store huge texts
--    (they are also sent to OpenAI for briefings and emails, which costs money).
--    NOT VALID: applies to every new or edited row without re-checking old ones.

drop policy if exists "Users log their own AI usage" on public.ai_usage;
revoke insert on public.ai_usage from authenticated;

alter table public.contacts
  add constraint contacts_text_lengths check (
    length(first_name) <= 100 and length(last_name) <= 100
    and length(company) <= 150 and length(role) <= 150 and length(city) <= 100
    and length(relationship) <= 300 and length(how_we_met) <= 2000
    and length(key_points) <= 2000 and length(next_follow_up) <= 1000
    and length(email) <= 254 and length(linkedin) <= 300 and length(phone) <= 50
    and length(photo_path) <= 300
  ) not valid;

alter table public.interactions
  add constraint interactions_text_lengths check (
    length(place) <= 200 and length(notes) <= 5000
  ) not valid;
