-- Kjøres én gang i Supabase (SQL Editor). Delt per hjem: medlemmer i samme hus deler pynt, esker og handleliste.

-- Profil: nisse (valgfri, bare for registrerte), kallenavn, kjønn (valgfritt) og hvilket hjem som er aktivt
create table public.profil (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  avatar text check (char_length(avatar) <= 24),
  navn text check (char_length(navn) <= 40),
  aktivt_hjem uuid,
  kjonn text check (kjonn in ('k','m'))
);

-- Hjem (pepperkakehus): navn, adresse og en invitasjonskode til å bli med
create table public.hjem (
  id uuid primary key default gen_random_uuid(),
  navn text not null check (char_length(navn) between 1 and 60),
  adresse text check (char_length(adresse) <= 200),
  kode text not null unique,
  laget_av uuid references auth.users (id) on delete set null,
  laget timestamptz not null default now(),
  hus text check (hus in ('bolig1','bolig2','hytte1','hytte2','smaa1','smaa2')) -- valgt julehus i Min heim (valgfritt)
);

-- Medlemskap: hvem bor i hvilket hjem
create table public.medlem (
  hjem_id uuid not null references public.hjem (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  rolle text not null default 'medlem' check (rolle in ('eier','medlem')),
  blitt timestamptz not null default now(),
  primary key (hjem_id, user_id)
);

-- Pynt, esker og handleliste hører til hjemmet, ikke personen
create table public.pynt (
  hjem_id uuid not null references public.hjem (id) on delete cascade,
  samling text not null check (samling in ('items', 'boxes', 'shop', 'ordbok')),
  id text not null check (char_length(id) between 1 and 64),
  data jsonb not null check (octet_length(data::text) <= 8000),
  endret_av uuid default auth.uid() references auth.users (id) on delete set null,
  endret timestamptz not null default now(),
  primary key (hjem_id, samling, id)
);

-- Er den innloggede medlem av hjemmet? Security definer så reglene ikke går i ring på medlem-tabellen.
create function public.er_medlem(h uuid) returns boolean language sql security definer stable set search_path = ''
  as $$ select exists (select 1 from public.medlem m where m.hjem_id = h and m.user_id = auth.uid()) $$;
create function public.deler_hjem(u uuid) returns boolean language sql security definer stable set search_path = ''
  as $$ select exists (select 1 from public.medlem a join public.medlem b on a.hjem_id = b.hjem_id
         where a.user_id = auth.uid() and b.user_id = u) $$;

alter table public.profil enable row level security;
alter table public.hjem enable row level security;
alter table public.medlem enable row level security;
alter table public.pynt enable row level security;
revoke all on public.profil, public.hjem, public.medlem, public.pynt from anon, authenticated;
grant select, insert, update, delete on public.pynt to authenticated;
grant select, insert, update on public.profil to authenticated;
grant select on public.hjem, public.medlem to authenticated;
grant update (hus, navn, adresse) on public.hjem to authenticated; -- bare disse tre feltene, og bare eieren (regelen «endre hjem»)
grant delete on public.medlem to authenticated;

-- Profil: egen profil, og medlemmer i samme hus kan se hverandres avatar og navn
create policy "egen profil" on public.profil for all to authenticated
  using (user_id = (select auth.uid()) or public.deler_hjem(user_id)) with check (user_id = (select auth.uid()));
-- Hjem: medlemmer ser hjemmet; eier kan endre og slette
create policy "se hjem" on public.hjem for select to authenticated using (public.er_medlem(id));
create policy "endre hjem" on public.hjem for update to authenticated using (laget_av = (select auth.uid()));
create policy "slette hjem" on public.hjem for delete to authenticated using (laget_av = (select auth.uid()));
-- Medlem: se medlemmene i egne hjem; forlate selv
create policy "se medlemmer" on public.medlem for select to authenticated using (public.er_medlem(hjem_id));
create policy "forlate selv" on public.medlem for delete to authenticated using (user_id = (select auth.uid()));
-- Pynt: bare medlemmer av hjemmet
create policy "hjemmets pynt" on public.pynt for all to authenticated
  using (public.er_medlem(hjem_id)) with check (public.er_medlem(hjem_id));

-- Lag et nytt hjem (maks 3 per konto), bli eier, og gjør det aktivt
create function public.lag_hjem(p_navn text, p_adresse text) returns uuid
  language plpgsql security definer set search_path = '' as $$
  declare h uuid; k text; n int;
  begin
    select count(*) into n from public.medlem where user_id = auth.uid();
    if n >= 3 then raise exception 'for mange hjem' using errcode = 'P0001'; end if;
    loop k := upper(substr(translate(replace(gen_random_uuid()::text,'-',''),'o0il','ABCD'),1,6));
      exit when not exists (select 1 from public.hjem where kode = k); end loop;
    insert into public.hjem (navn, adresse, kode, laget_av) values (left(p_navn,60), left(p_adresse,200), k, auth.uid()) returning id into h;
    insert into public.medlem (hjem_id, user_id, rolle) values (h, auth.uid(), 'eier');
    insert into public.profil (user_id, aktivt_hjem) values (auth.uid(), h)
      on conflict (user_id) do update set aktivt_hjem = h;
    return h;
  end $$;

-- Bli med i et hjem via invitasjonskode (maks 3 per konto)
create function public.bli_med(p_kode text) returns uuid
  language plpgsql security definer set search_path = '' as $$
  declare h uuid; n int;
  begin
    select id into h from public.hjem where kode = upper(trim(p_kode));
    if h is null then raise exception 'ukjent kode' using errcode = 'P0002'; end if;
    if not exists (select 1 from public.medlem where hjem_id = h and user_id = auth.uid()) then
      select count(*) into n from public.medlem where user_id = auth.uid();
      if n >= 3 then raise exception 'for mange hjem' using errcode = 'P0001'; end if;
      insert into public.medlem (hjem_id, user_id) values (h, auth.uid());
    end if;
    insert into public.profil (user_id, aktivt_hjem) values (auth.uid(), h)
      on conflict (user_id) do update set aktivt_hjem = h;
    return h;
  end $$;

-- Forlat et hjem. Siste medlem som går, tar hjemmet og pynten med seg.
create function public.forlat(p_hjem uuid) returns void
  language plpgsql security definer set search_path = '' as $$
  begin
    delete from public.medlem where hjem_id = p_hjem and user_id = auth.uid();
    delete from public.hjem h where h.id = p_hjem and not exists (select 1 from public.medlem m where m.hjem_id = h.id);
    update public.profil set aktivt_hjem = (select hjem_id from public.medlem where user_id = auth.uid() limit 1)
      where user_id = auth.uid() and aktivt_hjem = p_hjem;
  end $$;

-- Slett kontoen. Du forlater alle hjem; hjem der du var alene, slettes med pynten.
create function public.slett_meg() returns void language plpgsql security definer set search_path = '' as $$
  begin
    delete from public.hjem h where exists (select 1 from public.medlem m where m.hjem_id = h.id and m.user_id = auth.uid())
      and (select count(*) from public.medlem m2 where m2.hjem_id = h.id) = 1;
    delete from auth.users where id = auth.uid();
  end $$;

revoke execute on function public.lag_hjem(text,text), public.bli_med(text), public.forlat(uuid), public.slett_meg() from public, anon;
grant execute on function public.lag_hjem(text,text), public.bli_med(text), public.forlat(uuid), public.slett_meg() to authenticated;

-- Bilder: privat lager, én mappe per hjem. Alle medlemmer kan se og legge til.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
  values ('bilder', 'bilder', false, 2097152, array['image/jpeg']);
create policy "hjemmets bilder: se" on storage.objects for select to authenticated
  using (bucket_id = 'bilder' and public.er_medlem(((storage.foldername(name))[1])::uuid));
create policy "hjemmets bilder: legge til" on storage.objects for insert to authenticated
  with check (bucket_id = 'bilder' and public.er_medlem(((storage.foldername(name))[1])::uuid));
create policy "hjemmets bilder: slette" on storage.objects for delete to authenticated
  using (bucket_id = 'bilder' and public.er_medlem(((storage.foldername(name))[1])::uuid));

-- ---- Kappleik (fase 5): aktivitetslogg og oppsett per hjem ----
-- Hver registrerte handling i et hjem: pakket ned, pakket opp, scannet, lagt til
create table public.aktivitet (
  id bigint generated always as identity primary key,
  hjem_id uuid not null references public.hjem (id) on delete cascade,
  user_id uuid references auth.users (id) on delete set null,
  slag text not null check (slag in ('ned','opp','scan','lagt')),
  tid timestamptz not null default now()
);
create index aktivitet_hjem_tid on public.aktivitet (hjem_id, tid);
alter table public.aktivitet enable row level security;
revoke all on public.aktivitet from anon, authenticated;
grant select, insert on public.aktivitet to authenticated;
create policy "hjemmets aktivitet: se" on public.aktivitet for select to authenticated using (public.er_medlem(hjem_id));
create policy "egen aktivitet: logg" on public.aktivitet for insert to authenticated
  with check (public.er_medlem(hjem_id) and user_id = (select auth.uid()));

-- Familiens kappleik: premie, hvilke utfordringer som teller, og perioden
create table public.kappleik (
  hjem_id uuid primary key references public.hjem (id) on delete cascade,
  premie text check (char_length(premie) <= 200),
  utfordringer text[] not null default array['ned','opp','scan'],
  fra date,
  til date,
  endret timestamptz not null default now()
);
alter table public.kappleik enable row level security;
revoke all on public.kappleik from anon, authenticated;
grant select, insert, update on public.kappleik to authenticated;
create policy "hjemmets kappleik" on public.kappleik for all to authenticated
  using (public.er_medlem(hjem_id)) with check (public.er_medlem(hjem_id));


-- Endring 2026-12-27: nisse og kjønn er valgfrie (kjørt som migrering)
-- alter table public.profil alter column avatar drop not null, alter column avatar drop default;
-- alter table public.profil add column if not exists kjonn text check (kjonn in ('k','m'));

-- Endring 2026-12-27: eieren kan velge julehus for hjemmet (kjørt som migrering)
-- alter table public.hjem add column if not exists hus text check (hus in ('bolig1','bolig2','hytte1','hytte2','smaa1','smaa2'));
-- grant update (hus) on public.hjem to authenticated;

-- Endring 2027-01-01: eieren kan rette navnet og adressen på hjemmet (kjørt som migrering)
-- grant update (navn, adresse) on public.hjem to authenticated;

-- ---- Meld fra (runde 11, kjørt som migrering 2026-12-29): feil, avvik, forslag og annet fra hovedmenyen ----
-- Hver innlogget bruker (også gjest) kan sende. Ingen kan lese meldingene gjennom appen; prosjekteieren leser dem i Supabase.
create table public.meldinger (
  id bigint generated always as identity primary key,
  laget timestamptz not null default now(),
  bruker uuid not null references auth.users (id) on delete cascade,
  slag text not null check (slag in ('feil','avvik','forslag','annet')),
  tekst text not null check (char_length(tekst) between 3 and 2000),
  side text check (char_length(side) <= 40),
  teknisk text check (char_length(teknisk) <= 4000)
);
create index meldinger_bruker_laget on public.meldinger (bruker, laget);
alter table public.meldinger enable row level security;
revoke all on public.meldinger from anon, authenticated;
grant insert (slag, tekst, side, teknisk) on public.meldinger to authenticated;
create policy "meld fra: egen melding" on public.meldinger for insert to authenticated
  with check (bruker = (select auth.uid()));
-- Setter avsenderen fra innloggingen, og stopper mer enn 10 meldinger i timen fra samme bruker
create function public.meld_fra_sjekk() returns trigger language plpgsql security definer set search_path = '' as $$
begin
  new.bruker := auth.uid();
  if new.bruker is null then raise exception 'ikke innlogget' using errcode = '42501'; end if;
  if (select count(*) from public.meldinger m where m.bruker = new.bruker and m.laget > now() - interval '1 hour') >= 10 then
    raise exception 'for mange meldinger' using errcode = 'P0001';
  end if;
  new.laget := now();
  return new;
end $$;
revoke execute on function public.meld_fra_sjekk() from public, anon, authenticated;
create trigger meld_fra_sjekk before insert on public.meldinger for each row execute function public.meld_fra_sjekk();

-- 2026-12-30: Linsas ordbok (samling 'ordbok', ett dokument per hjem). For en database som finnes fra før:
-- alter table public.pynt drop constraint pynt_samling_check;
-- alter table public.pynt add constraint pynt_samling_check check (samling in ('items', 'boxes', 'shop', 'ordbok'));

-- ---- IKKE KJØRT ENNÅ (skrevet 2027-01-01, venter på godkjenning): personalia, enheter, stil på huset og ny invitasjonskode ----
-- Appen virker uten dette. Da ligger opplysningene bare i nettleseren på den ene enheten.

-- Personalia: bare eieren av kontoen kan lese og endre. Skal ikke ligge i «profil», for den kan de andre i huset lese.
create table public.privat (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  fornavn text check (char_length(fornavn) <= 60),
  etternavn text check (char_length(etternavn) <= 60),
  mobil text check (mobil ~ '^\+?[0-9]{5,15}$'),
  endret timestamptz not null default now()
);
alter table public.privat enable row level security;
revoke all on public.privat from anon, authenticated;
grant select, insert, update, delete on public.privat to authenticated;
create policy "egne personalia" on public.privat for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- Enhetene du bruker: bare du ser dem. «id» lages i nettleseren.
create table public.enhet (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  id uuid not null,
  navn text not null check (char_length(navn) between 1 and 60),
  type text not null check (type in ('mobil','nettbrett','pc')),
  info text check (char_length(info) <= 120),
  sist timestamptz not null default now(),
  primary key (user_id, id)
);
alter table public.enhet enable row level security;
revoke all on public.enhet from anon, authenticated;
grant select, insert, update, delete on public.enhet to authenticated;
create policy "egne enheter" on public.enhet for all to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
-- Høyst 12 enheter per konto: den som er brukt for lengst siden, går ut. Kjører som brukeren selv, så radreglene gjelder.
create function public.enhet_rydd() returns trigger language plpgsql security invoker set search_path = '' as $$
begin
  delete from public.enhet e where e.user_id = new.user_id and e.id in
    (select x.id from public.enhet x where x.user_id = new.user_id order by x.sist desc, x.id offset 12);
  return null;
end $$;
revoke execute on function public.enhet_rydd() from public, anon, authenticated;
create trigger enhet_rydd after insert on public.enhet for each row execute function public.enhet_rydd();

-- Hvordan huset vises (lysfarge, snø, husnummer, ro). Eieren endrer, alle i huset ser det samme.
alter table public.hjem add column stil jsonb check (jsonb_typeof(stil) = 'object' and octet_length(stil::text) <= 300);
grant update (stil) on public.hjem to authenticated;

-- Ny invitasjonskode: eieren bytter koden, og den gamle slutter å virke. De som alt er med, blir værende.
create function public.ny_kode(p_hjem uuid) returns text
  language plpgsql security definer set search_path = '' as $$
  declare k text;
  begin
    if not exists (select 1 from public.hjem where id = p_hjem and laget_av = auth.uid()) then
      raise exception 'bare eieren' using errcode = '42501'; end if;
    loop k := upper(substr(translate(replace(gen_random_uuid()::text,'-',''),'o0il','ABCD'),1,6));
      exit when not exists (select 1 from public.hjem where kode = k); end loop;
    update public.hjem set kode = k where id = p_hjem;
    return k;
  end $$;
revoke execute on function public.ny_kode(uuid) from public, anon;
grant execute on function public.ny_kode(uuid) to authenticated;
