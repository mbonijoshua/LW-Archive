drop policy if exists "Authenticated users can delete their assemblies"
on public.assemblies;

create policy "Authenticated users can delete assemblies"
on public.assemblies
for delete
to authenticated
using (true);

drop policy if exists "Authenticated users can read assemblies"
on public.assemblies;

create policy "Anyone can read assemblies"
on public.assemblies
for select
to anon, authenticated
using (true);
