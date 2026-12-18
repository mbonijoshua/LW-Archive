delete from public.archive_files
where kind in ('video', 'audio');

delete from public.assemblies
where id in ('santa-assembly', 'bamenda-assembly');
