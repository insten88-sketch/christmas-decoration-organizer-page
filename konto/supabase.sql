-- Kjøres én gang i Supabase (SQL Editor). Hver bruker ser og endrer bare sitt eget.
create table public.pynt (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  samling text not null check (samling in ('items', 'boxes', 'shop')),
  id text not null check (char_length(id) between 1 and 64),
  data jsonb not null check (octet_length(data::text) <= 8000),
  primary key (user_id, samling, id)
);
alter table public.pynt enable row level security;
revoke all on public.pynt from anon, authenticated;
grant select, insert, update, delete on public.pynt to authenticated;
create policy "egen pynt" on public.pynt for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- Bilder: privat lager, én mappe per bruker
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('bilder', 'bilder', false, 2097152, array['image/jpeg']);
create policy "egne bilder: se" on storage.objects for select to authenticated
  using (bucket_id = 'bilder' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "egne bilder: legge til" on storage.objects for insert to authenticated
  with check (bucket_id = 'bilder' and (storage.foldername(name))[1] = (select auth.uid())::text);
create policy "egne bilder: slette" on storage.objects for delete to authenticated
  using (bucket_id = 'bilder' and (storage.foldername(name))[1] = (select auth.uid())::text);

-- Sletter kontoen til den som er logget inn, og med den all pynten
create function public.slett_meg() returns void language sql security definer set search_path = ''
  as $$ delete from auth.users where id = (select auth.uid()) $$;
revoke execute on function public.slett_meg() from public, anon;
grant execute on function public.slett_meg() to authenticated;
