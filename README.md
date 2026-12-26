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
sudo bash tester/tilgang.sh   # krever Postgres 16
```

## Nettversjonen

Ikke lagt ut ennå. Den trenger et Supabase-prosjekt der `konto/supabase.sql` er kjørt, og adressen og den **offentlige** nøkkelen i `nett/js/konfig.js`. `service_role`-nøkkelen skal aldri inn i dette prosjektet. Automatisk gjenkjenning av pynt virker foreløpig bare i Claude.

Bildene er 3D-rendringer. Melodiene er Jingle Bells, Deck the Halls og Så går vi rundt om en enebærbusk, i eget arrangement.
