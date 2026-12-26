#!/bin/bash
# Tester tilgangsreglene i konto/supabase.sql (delt per hjem) i en midlertidig Postgres 16 (kjøres som root)
D=$(mktemp -d /tmp/julepg.XXXX); chown postgres "$D"; B=/usr/lib/postgresql/16/bin
cp "$(dirname "$0")/../konto/supabase.sql" "$D/s.sql"; chmod 644 "$D/s.sql"
cat > "$D/stub.sql" <<'S'
create extension if not exists pgcrypto;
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
select lag_hjem('Hjemme hos A','Lauvåsvegen 1') as h1 \gset
select 'A: aktivt hjem satt = '||(aktivt_hjem = :'h1') from profil where user_id=:A;
select kode as k1 from hjem where id = :'h1' \gset
insert into pynt(hjem_id,samling,id,data) values(:'h1','items','x','{"name":"As pynt"}');
insert into storage.objects(bucket_id,name) values('bilder', :'h1'||'/f');
select 'A ser hjemmets pynt: '||count(*) from pynt;
select lag_hjem('Hytta','') \g /dev/null
select lag_hjem('Mormor','') \g /dev/null
\echo '-- skal feile: fjerde hjem (maks 3)'
select lag_hjem('For mange','');
select set_config('request.jwt.claim.sub',:B,false) \g /dev/null
select 'B ser As pynt før: '||count(*)||', bilder: '||(select count(*) from storage.objects) from pynt;
with u as (update pynt set data='{}' returning 1) select 'B endret før: '||count(*) from u;
with u as (delete from pynt returning 1) select 'B slettet før: '||count(*) from u;
\echo '-- skal feile: B skriver i As hjem uten medlemskap'
insert into pynt(hjem_id,samling,id,data) values(:'h1','items','y','{}');
insert into storage.objects(bucket_id,name) values('bilder', :'h1'||'/g');
select bli_med(:'k1') as hb \gset
select 'B ser As pynt etter å ha blitt med: '||count(*)||', bilder: '||(select count(*) from storage.objects) from pynt;
insert into pynt(hjem_id,samling,id,data) values(:'h1','boxes','b','{"n":1}');
select 'delt: begge ser begge rader: '||count(*) from pynt;
insert into aktivitet(hjem_id,user_id,slag) values(:'h1',:B,'ned'),(:'h1',:B,'scan');
insert into kappleik(hjem_id,premie,utfordringer) values(:'h1','Kakao og film','{ned,opp}') on conflict(hjem_id) do update set premie=excluded.premie;
select 'B logget aktivitet: '||count(*) from aktivitet;
\echo '-- skal feile: ugyldig samling og for stor data'
insert into pynt(hjem_id,samling,id,data) values(:'h1','annet','z','{}');
insert into pynt(hjem_id,samling,id,data) values(:'h1','items','z',to_jsonb(repeat('a',9000)));
select forlat(:'h1') \g /dev/null
select 'B ser As pynt etter forlat: '||count(*)||', aktivitet: '||(select count(*) from aktivitet) from pynt;
\echo '-- skal feile: ukjent kode, og logging uten medlemskap'
select bli_med('ZZZZZZ');
insert into aktivitet(hjem_id,user_id,slag) values(:'h1',:B,'ned');
select set_config('request.jwt.claim.sub',:A,false) \g /dev/null
select 'A ser aktivitet: '||count(*)||', premie: '||(select premie from kappleik) from aktivitet;
select slett_meg() \g /dev/null
reset role; select 'etter sletting av A: brukere '||(select count(*) from auth.users)||', hjem '||(select count(*) from hjem)||', pynt '||(select count(*) from pynt)||', aktivitet '||(select count(*) from aktivitet);
\echo '-- skal feile: ikke innlogget'
set role anon; select count(*) from pynt; select slett_meg();
S
chmod 644 "$D"/*.sql; su postgres -c "$B/initdb -D $D/d -A trust >/dev/null && $B/pg_ctl -D $D/d -o '-k $D -p 5599 -c listen_addresses=' -w start >/dev/null && psql -h $D -p 5599 -qtA -v ON_ERROR_STOP=1 -f $D/stub.sql -f $D/s.sql && psql -h $D -p 5599 -qtA -f $D/t.sql 2>&1 | sed 's/^psql:[^ ]* //'; $B/pg_ctl -D $D/d -m immediate stop >/dev/null"; rm -rf "$D"
