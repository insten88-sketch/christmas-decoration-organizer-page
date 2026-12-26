# christmas-decoration-organizer-page

**Christ-Mess?** (tidligere «Julepynten vår»): en norsk nettside for å pakke ned julepynten og finne den igjen neste jul. Esker får tusjkoder (TRE 1, NISSE 2) og QR-lapper, pynt registreres med kamera, og ødelagte ting havner på handlelista. Siden har dag- og nattversjon, snø og julemusikk.

| Mappe | Innhold |
| --- | --- |
| `index.html`, `css/`, `js/`, `img/`, `audio/` | Appen, slik den ligger i Claude |
| `konto/` | Innlogging og skylagring (Supabase) for en egen nettversjon |
| `tester/` | Nettlesertester og test av tilgangsreglene i databasen |
| `verktoy/` | Skriptene som lager 3D-bildene (Blender) og musikken |

## Bygge og teste

```
npm install
npm run bygg     # lager nettversjonen i nett/
npm test         # krever Playwright med Chromium
npm run brukertest   # Tomte-familien (8 faste profiler), se tester/familien/
sudo bash tester/tilgang.sh   # krever Postgres 16
```

## Nettversjonen

Ligger ute på https://julepynten.vercel.app. Vercel bygger den med `python3 konto/bygg.py` hver gang `main` endres. Den trenger et Supabase-prosjekt der `konto/supabase.sql` er kjørt, og adressen og den **offentlige** nøkkelen i `nett/js/konfig.js`. `service_role`-nøkkelen skal aldri inn i dette prosjektet. Automatisk gjenkjenning av pynt virker foreløpig bare i Claude.

Bildene er 3D-rendringer. Melodiene er Jingle Bells, Deck the Halls og Så går vi rundt om en enebærbusk, i eget arrangement.

## Versjon 2.0: hvordan appen er bygd

| Del | Valg | Hvorfor |
| --- | --- | --- |
| Merkevare | Navnet «Christ-Mess?». Spørsmålstegnet er en julekule (`img/logo.svg`). Tommy Tomte er guiden. | Lett å kjenne igjen, og med et glimt i øyet. |
| Språk | `js/tilpass.js` oversetter bokmål til nynorsk i nettleseren. Nynorsk er standard. Det brukerne skriver selv, røres ikke. | Én tekstkilde. Engelsk kan legges til som en ny ordliste. |
| Hjelpemidler | Tekststørrelse, høy kontrast, opplesing, rolig side | Følger brukerens innstillinger i nettleseren der det går. |
| Data | Supabase (Postgres i Stockholm) med radnivåsikkerhet per hus. Hver ting er ett JSON-dokument. | Nye felt (som `fix` og `fiksa`) krever ingen databaseendring. |
| Drift | Statiske filer på Vercel og ingen egen server | Gratisnivået holder for mange familier, og det er lite som kan gå i stykker. |
| Bærekraft | «Trenger reparasjon» skilles fra «Ødelagt». Handlelista teller hvor mye dere har reparert. Tommy gir tips om oppbevaring. | Reparer før dere kjøper nytt. |
| Testing | `npm test` (104 sjekker) og `npm run brukertest` (8 personas, 36 sjekker) | Funnene logges per person i `tester/familien/funn.md`. |

Neste steg som krever mer: e-post fra eget domene (Gmail SMTP er satt på vent), engelsk, automatisk gjenkjenning i nettversjonen, varsler når andre i huset endrer noe, og teksting av lyd.
