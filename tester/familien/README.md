# Tomte-familien – faste brukerprofiler

Alle brukertester av Julepynten vår kjøres med Tommy Tomtes familie. **Tommy er appens guide** (nissen som snakker og hjelper). **Familien er brukerne.** Til sammen dekker de de vanligste brukertypene: unge og gamle, konservative og åpne, rask og tålmodig, liten skjerm og stor tekst.

| Profil | Alder | Rolle | Holdning | Teknikk | Enhet og innstillinger | Logger inn med |
|---|---|---|---|---|---|---|
| **Mamma Tomte** | 44 | Prosjektlederen | åpen | 4/5 | iPhone 15 | e-postlenke |
| **Pappa Tomte** | 47 | Bæreren | nøktern | 3/5 | Pixel 7, hansker | Google |
| **Bestemor Tomte** | 74 | Minnevokteren | tilbøyelig | 2/5 | iPad, forstørret 150 %, redusert bevegelse | e-postlenke |
| **Bestefar Tomte** | 78 | Reparatøren | konservativ | 1/5 | Samsung, største skrift (140 %) | gjest med kode |
| **Onkel Tomte** | 52 | Skeptikeren | konservativ (personvern 5/5) | 4/5 | Windows-laptop 1440×900 | gjest |
| **Tante Tomte** | 38 | Entusiasten | åpen | 5/5 | iPhone 15 Pro | Google |
| **Søster Tomte** | 15 | Kapplederen | åpen, utålmodig | 5/5 | liten iPhone (320 px), mørk modus | Google |
| **Bror Tomte** | 9 | Utforskeren | åpen, leser sakte | 3/5 | familiens iPad Mini | Mammas innlogging |

De fullstendige profilene (bakgrunn, mål, frustrasjoner, behov, sitat og testoppgave) står i [`profiler.js`](profiler.js). Familiens hus **Tomtebo** med pynt og esker står i [`data.js`](data.js).

## Slik brukes profilene
1. **Alltid de samme åtte.** Nye tester bruker disse profilene. Endre en profil bare bevisst, og skriv hvorfor i `funn.md`.
2. **Hver profil har sin enhet og sine innstillinger.** Testene etterligner telefonen, skjermstørrelsen, zoom, mørk modus og redusert bevegelse.
3. **Terskler måles per profil.** Minste trykkflate, minste skrift (etter zoom) og hvor mange ord som får plass på første skjermbilde.
4. **Funn samles i [`funn.md`](funn.md).** Hver testrunde får dato, og hvert funn står under profilen det gjelder, med alvorlighet og status. Slik bygges kunnskapen om familien opp over tid.

## Kjør testene
```
npm run bygg            # nettversjonen må være bygget
node tester/familien/brukertest.js
```
Skjermbilder og målinger havner i `tester/ut/familien/` (ikke i git).
