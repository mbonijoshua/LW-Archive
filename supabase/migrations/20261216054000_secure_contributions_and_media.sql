alter table public.assemblies
  add column if not exists created_by uuid references auth.users (id) on delete set null default auth.uid();

drop policy if exists "Public can register assemblies" on public.assemblies;
drop policy if exists "Public can delete assemblies" on public.assemblies;
drop policy if exists "Public can update assemblies" on public.assemblies;
drop policy if exists "Authenticated users can register assemblies" on public.assemblies;
drop policy if exists "Authenticated users can update their assemblies" on public.assemblies;
drop policy if exists "Authenticated users can delete their assemblies" on public.assemblies;
drop policy if exists "Authenticated users can read assemblies" on public.assemblies;

create policy "Authenticated users can register assemblies"
on public.assemblies
for insert
to authenticated
with check (created_by = (select auth.uid()));

create policy "Authenticated users can update their assemblies"
on public.assemblies
for update
to authenticated
using (created_by = (select auth.uid()))
with check (created_by = (select auth.uid()));

create policy "Authenticated users can delete their assemblies"
on public.assemblies
for delete
to authenticated
using (created_by = (select auth.uid()));

create policy "Authenticated users can read assemblies"
on public.assemblies
for select
to authenticated
using (true);

create table if not exists public.archive_files (
  id uuid primary key default gen_random_uuid(),
  assembly_id text not null,
  owner_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  kind text not null check (kind in ('photo', 'video', 'audio', 'report')),
  title text not null,
  object_path text not null unique,
  content_type text not null,
  details jsonb,
  created_at timestamptz not null default now()
);

alter table public.archive_files
  add column if not exists details jsonb;
alter table public.archive_files enable row level security;

grant select, insert, delete on public.archive_files to anon, authenticated;

drop policy if exists "Anyone can read archive file metadata" on public.archive_files;
drop policy if exists "Authenticated users can add archive files" on public.archive_files;
drop policy if exists "Users can delete their archive files" on public.archive_files;

create policy "Anyone can read archive file metadata"
on public.archive_files
for select
to anon, authenticated
using (true);

create policy "Authenticated users can add archive files"
on public.archive_files
for insert
to authenticated
with check (
  owner_id = (select auth.uid())
  and split_part(object_path, '/', 1) = (select auth.uid())::text
);

create policy "Users can delete their archive files"
on public.archive_files
for delete
to authenticated
using (owner_id = (select auth.uid()));

insert into storage.buckets (id, name, public, file_size_limit)
values ('archive-media', 'archive-media', true, 52428800)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

drop policy if exists "Anyone can view archive media" on storage.objects;
drop policy if exists "Authenticated users can upload their archive media" on storage.objects;
drop policy if exists "Users can delete their archive media" on storage.objects;

create policy "Anyone can view archive media"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'archive-media');

create policy "Authenticated users can upload their archive media"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'archive-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);

create policy "Users can delete their archive media"
on storage.objects
for delete
to authenticated
using (
  bucket_id = 'archive-media'
  and (storage.foldername(name))[1] = (select auth.uid())::text
);
