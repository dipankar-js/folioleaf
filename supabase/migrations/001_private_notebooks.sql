begin;
create table public.notebooks (
  owner_id uuid primary key references auth.users(id) on delete cascade,
  revision integer not null check (revision >= 1),
  notebook jsonb not null check (jsonb_typeof(notebook->'notes') = 'array' and jsonb_typeof(notebook->'chapters') = 'array')
);
alter table public.notebooks enable row level security;
revoke all on public.notebooks from public, anon, authenticated;
grant select, insert, update on public.notebooks to authenticated;
create policy own_notebook on public.notebooks for all to authenticated
using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('screenshots','screenshots',false,8388608,array['image/png','image/jpeg','image/webp','image/gif']);
create policy read_own_screenshots on storage.objects for select to authenticated
using (bucket_id='screenshots' and (storage.foldername(name))[1]=(select auth.uid())::text);
create policy upload_own_screenshots on storage.objects for insert to authenticated
with check (bucket_id='screenshots' and (storage.foldername(name))[1]=(select auth.uid())::text);
commit;
