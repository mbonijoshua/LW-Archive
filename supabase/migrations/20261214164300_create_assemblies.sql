create table public.assemblies (
  id text primary key,
  name text not null,
  region text not null,
  division text not null,
  town text not null,
  preacher text not null,
  contact text not null,
  created_at timestamptz not null default now()
);

alter table public.assemblies enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.assemblies to anon, authenticated;

create policy "Public can read assemblies"
on public.assemblies
for select
to anon
using (true);

create policy "Public can register assemblies"
on public.assemblies
for insert
to anon
with check (true);

create policy "Public can delete assemblies"
on public.assemblies
for delete
to anon
using (true);

create policy "Public can update assemblies"
on public.assemblies
for update
to anon
using (true)
with check (true);
