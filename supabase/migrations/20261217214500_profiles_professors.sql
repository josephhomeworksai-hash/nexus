-- New column on profiles: the user's professors (free text). Each user can read and edit only their own.
alter table public.profiles
  add column if not exists professors text not null default ''
  check (length(professors) <= 1000);

grant update (professors) on public.profiles to authenticated;
