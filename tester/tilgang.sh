#!/bin/bash
# Tester tilgangsreglene i konto/supabase.sql i en midlertidig Postgres 16 (kjøres som root)
D=$(mktemp -d /tmp/julepg.XXXX); chown postgres "$D"; B=/usr/lib/postgresql/16/bin
cp "$(dirname "$0")/../konto/supabase.sql" "$D/s.sql"; chmod 644 "$D/s.sql"
cat > "$D/stub.sql" <<'S'
create role anon nologin; create role authenticated nologin; create schema auth; create schema storage;
create table auth.users(id uuid primary key); create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
create table storage.buckets(id text primary key,name text,public bool,file_size_limit bigint,allowed_mime_types text[]);
create table storage.objects(id uuid default gen_random_uuid(),bucket_id text,name text); alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$ select (string_to_array(name,'/'))[1:array_length(string_to_array(name,'/'),1)-1] $$;
grant usage on schema auth,storage,public to anon,authenticated; grant all on storage.objects to anon,authenticated;
insert into auth.users values('11111111-1111-1111-1111-111111111111'),('22222222-2222-2222-2222-222222222222');
S
cat > "$D/t.sql" <<'S'
\set A '''11111111-1111-1111-1111-111111111111'''
\set B '''22222222-2222-2222-2222-222222222222'''
set role authenticated; select set_config('request.jwt.claim.sub',:A,false) \g /dev/null
insert into pynt(user_id,samling,id,data) values(:A,'items','x','{"name":"A sin"}'); insert into storage.objects(bucket_id,name) values('bilder','11111111-1111-1111-1111-111111111111/f');
select 'A ser egne: '||count(*) from pynt;
select set_config('request.jwt.claim.sub',:B,false) \g /dev/null
select 'B ser A sine: '||count(*)||', bilder: '||(select count(*) from storage.objects) from pynt;
with u as (update pynt set data='{}' returning 1) select 'B endret: '||count(*) from u;
with u as (delete from pynt returning 1) select 'B slettet: '||count(*) from u;
\echo -- skal feile: B skriver som A
insert into pynt(user_id,samling,id,data) values(:A,'items','y','{}');
insert into pynt(user_id,samling,id,data) values(:A,'items','x','{}') on conflict(user_id,samling,id) do update set data='{}';
insert into storage.objects(bucket_id,name) values('bilder','11111111-1111-1111-1111-111111111111/g');
insert into pynt(samling,id,data) values('annet','z','{}');
insert into pynt(samling,id,data) values('items','z',to_jsonb(repeat('a',9000)));
\echo -- lovlig: upsert paa egen rad
insert into pynt(user_id,samling,id,data) values(:B,'boxes','b','{"n":1}') on conflict(user_id,samling,id) do update set data=excluded.data;
insert into pynt(user_id,samling,id,data) values(:B,'boxes','b','{"n":2}') on conflict(user_id,samling,id) do update set data=excluded.data; select 'B sin rad: '||data::text from pynt;
select slett_meg(); reset role; select 'etter sletting av B: brukere '||(select count(*) from auth.users)||', rader '||(select string_agg(id,',') from pynt);
\echo -- skal feile: ikke innlogget
set role anon; select count(*) from pynt; select slett_meg();
S
chmod 644 "$D"/*.sql; su postgres -c "$B/initdb -D $D/d -A trust >/dev/null && $B/pg_ctl -D $D/d -o '-k $D -p 5599 -c listen_addresses=' -w start >/dev/null && psql -h $D -p 5599 -qtA -v ON_ERROR_STOP=1 -f $D/stub.sql -f $D/s.sql && psql -h $D -p 5599 -qtA -f $D/t.sql 2>&1 | sed 's/^psql:[^ ]* //'; $B/pg_ctl -D $D/d -m immediate stop >/dev/null"; rm -rf "$D"
