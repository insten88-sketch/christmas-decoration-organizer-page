# Funnlogg – Tomte-familien

Hver testrunde får en dato. Funn står under profilen de gjelder. **Status:** ✅ løst · 🔧 rettet i denne runden · ⏳ åpent · 💬 trenger beslutning.
Alvor: **H** høy (stopper oppgaven) · **M** middels (tungvint) · **L** lav (pussig/kosmetisk).

## Runde 2 – 2026-12-26 (versjon 2.0)
Versjon: «Christ-Mess?» med julekule-logo, tre tilstander i Samlingen, notat i «Legg til», liste eller kort, deling av invitasjon og handleliste, sikker tømming i delte hus, vitser og tips fra Tommy, telling av reparasjoner.
Kjørt med `npm run brukertest`. **Alle åtte fullførte, og ingen sjekk feilet.** Testen sjekker nå 36 ting, mot 25 i runde 1.

| Profil | Oppgave | Resultat | Trykk (runde 1 → 2) |
|---|---|---|---|
| Mamma | Pakk én eske til kode, inviter familien | ✓ | 11 + 1 → 11 + 2 (Del invitasjon) |
| Pappa | Hvilken eske er stjerna i, og hvor står den? | ✓ | 1 + skriving |
| Bestemor | Legg inn arvestykket med historien, finn det igjen | ✓ | 9 → 7 |
| Bestefar | Merk «trenger reparasjon» fra Samlingen | ✓ (var ✗) | – → 4 |
| Onkel | Bli med som gjest, finn hva som lagres | ✓ | 7 |
| Tante | Tre ting på handlelista, del til melding | ✓ | 7 → 8 (Del lista) |
| Søster | Nisselinsa: ta bilde og godkjenn | ✓ | 5 |
| Bror | Utforsk, ingenting forsvinner ved et uhell | ✓ | 3 → 4 (danset med Tommy) |

**Løst fra runde 1**
- ✅ Bestefar: tre valg, «I orden / Trenger reparasjon / Ødelagt», som ikke kan være på samtidig.
- ✅ Bestefar: med stor tekst ligger nedtrekkslistene under hverandre (100 % bredde).
- ✅ Bestefar: nedtellingen står på et lyst felt og er lett å lese.
- ✅ Bestemor: historien skrives rett i «Legg til». Samlingen viser kompakt liste med stor tekst, og kategoriene kan lukkes.
- ✅ Mamma: koden står med 19 px skrift, og det finnes knappene «Kopier» og «Del invitasjon». Lenken `/?kode=…` fyller ut koden for den som blir invitert.
- ✅ Tante: «Del lista» åpner delingsmenyen på telefonen. Uten delingsmeny finnes «Kopier lista».
- ✅ Onkel: personvernsvaret nevner Supabase (Stockholm), Cloudflare Turnstile og Vercel, og sier at appen ikke har sporing.
- ✅ Pappa: knappene i topplinja er 48 px.
- ✅ Bror: menyteksten er 14 px, Tommy har vitser og «Visste du?», og tre raske trykk får ham til å danse (ikke med rolig side).
- ✅ Felles: i et delt hus må man skrive husnavnet for å «Slette alt», fordi det rammer alle i huset.

**Fortsatt åpent**
- ⏳ **L** Pappa: «Skann ei eske» og «Endre» i Finn fram er 44 px. Det er nok etter WCAG, men under hans 48 px med hansker.
- ⏳ **L** Bror: forsiden har 44 ord, og målet hans er 40. Mesteparten er menyen.
- ⏳ **L** Søster (320 px skjerm): menyteksten er 13 px for å få plass til fem knapper.
- ⏳ **M** En som skriver nynorsk bør lese korrektur, nå også på vitsene.
- 💬 Bestemor, Bestefar og Bror kan ikke testes på om de forstår ordspillet i «Christ-Mess?». Tommy forklarer det i hjelpen. Det bør spørres om i en ekte brukertest.

Versjon: nynorsk som standard, ny topplinje (hjem, søk, hjelpemidler, Nissehuset), Tommy i hjørnet, nissetema i stedet for pepperkaker.
Kjørt med `node tester/familien/brukertest.js` (app og nettversjon). Alle åtte fullførte oppgaven sin, unntatt Bestefar.

| Profil | Oppgave | Resultat | Trykk |
|---|---|---|---|
| Mamma | Pakk én eske til kode, finn koden til familien | ✓ | 11 + 1 |
| Pappa | Hvilken eske er stjerna i, og hvor står den? | ✓ | 1 + skriving |
| Bestemor | Legg inn arvestykket med historien, finn det igjen | ✓ | 9 |
| Bestefar | Merk «trenger reparasjon» fra Samlingen | ✗ | – |
| Onkel | Bli med som gjest, finn hva som lagres | ✓ | 7 |
| Tante | Tre ting på handlelista, kopier til melding | ✓ | 7 |
| Søster | Nisselinsa: ta bilde og godkjenn | ✓ | 5 |
| Bror | Utforsk, ingenting forsvinner ved et uhell | ✓ | 3 |

### Mamma Tomte
- ✅ Koden til familien ligger nå 1 trykk unna (Nissehuset i topplinja). Før lå den nederst på forsiden.
- ⏳ **M** Ingen «Del invitasjon»-knapp. Koden må skrives av eller kopieres for hånd. *Forslag: Del-knapp med lenke som fyller ut koden (forbedring B).*
- ⏳ **L** Koden i Nissehuset er bare 12 px. Den skal leses opp og sendes, så den bør være stor og ha en Kopier-knapp.
- ⏳ **L** Å pakke én eske tar 11 trykk (kategori, plass og ferdig hver for seg). Det går greit, men kategori kan foreslås automatisk fra det som ligger i eska.

### Pappa Tomte
- ✅ Det nye søket viser eske og plass med én gang, før han trykker på noe mer.
- ⏳ **M** Knappene i topplinja (søk, hjelpemidler, hjem) er 44 px. Med hansker trenger han 48 px. Menyen nederst er 54 px ✓.

### Bestemor Tomte (150 % tekst, redusert bevegelse)
- ✅ Ingen animasjoner og ingen snø når iPaden ber om rolig side. Minste skrift er 18,8 px.
- ✅ Søk på «1962» finner arvestykket.
- ⏳ **M** «Legg til» har ikke felt for historie/notat. Hun må lagre, åpne tingen igjen og skrive historien (+3 trykk). *Forslag: notatfelt i «Legg til».*

### Bestefar Tomte (140 % tekst)
- 💬 **H** Han kan ikke merke «trenger reparasjon» fra Samlingen. Bare «Ødelagt» finnes der, og reparasjon kan bare settes fra Nisselinsa. *Forslag i tråd med regelen om at begge ikke kan være på samtidig: ett valg med tre knapper: «I orden / Trenger reparasjon / Ødelagt».*
- ⏳ **M** Med stor tekst kuttes nedtrekkslistene i redigeringsvinduet («Lys oç», «Kjøkke»). Feltene bør ligge under hverandre når teksten er stor.
- ✅ «Fiksa» på Handlelista virker.
- ⏳ **L** «18 dagar til tjuandedag» står med lys skrift rett på bildet og er vanskelig å lese.

### Onkel Tomte (personvern 5/5)
- ✅ Gjest uten e-post, med kode fra Mamma.
- ✅ Tommy på innloggingskortet forteller hvem som ser pynten før han velger noe. I hjelpen står det hva som lagres om ham og hvordan han sletter kontoen.
- ✅ «Kopier feilinfo» tar ikke med navn, hus eller e-post.
- ⏳ **M** Personvernsvaret nevner ikke at robot-sjekken (Cloudflare) og lagringen (Supabase, Stockholm) er tredjeparter. Han vil spørre om det. *Forslag: én setning til i svaret.*

### Tante Tomte
- ✅ Tre ting lagt til, og den kopierte lista har alle tre. Den kopieres på nynorsk, og det brukerne har skrevet selv, endres ikke.
- ⏳ **L** Hun vil heller trykke «Del» enn «Kopier». *Forslag: Del-knapp (Web Share) på telefon.*

### Søster Tomte (liten iPhone, mørk modus)
- ✅ Mørk modus på telefonen gir nattdrakt. Nisselinsa lagret 3 funn.
- ⏳ **L** På 320 px vises ikke «Godkjenn» før hun har trykket «Sjå over» (5 trykk i stedet for 4).

### Bror Tomte (9 år)
- ✅ Tommy forklarer forsiden på 34 ord. «Tøm alt» spør først, og ingenting forsvant.
- ✅ Han fant Nisselinsa i menyen nederst.
- ⏳ **L** Menytekstene nederst er 12,5 px. Han leser best fra 14 px.
- ⏳ **L** Forsiden har 44 ord på første skjermbilde. Målet hans er 40.

### Felles
- 🔧 **M** Tommy i hjørnet kunne dekke den nederste «Endre»-knappen i lister. Han går nå unna mens man ruller og kommer tilbake når man stopper.
- ⏳ **M** Nynorsken lages av en ordliste over bokmålsteksten. Stikkprøvene er gode, men en som skriver nynorsk bør lese korrektur, særlig verbformer i sjeldne setninger.
- ✅ Tittel valgt: «Christ-Mess?» (se under).

### Tittel: «Christ-Mess» – familien i rollen (vurdering, ikke måling)
**Beslutning 2026-12-26:** Tittelen blir «Christ-Mess?». Spørsmålstegnet er der for ironien, og Tommy forklarer ordspillet under «Hva betyr Christ-Mess?» i hjelpen. Neste runde: sjekk om Bestemor, Bestefar og Bror forstår det.
- **Søster og Tante:** liker det. Det er morsomt, kort og lett å dele.
- **Mamma:** liker ironien («fra rot til orden»), men en engelsk tittel passer dårlig når nynorsk er hovedmålet.
- **Pappa:** bryr seg ikke, bare han finner stjerna.
- **Bestemor og Bestefar:** kan oppleve «Christ» som respektløst om jula, og forstår ikke ordspillet på engelsk.
- **Onkel:** navnet brukes allerede av andre, så det blir vanskelig å finne og å eie.
- **Bror:** klarer ikke å lese eller uttale det.

### Hjelpemidler: gjort nå og senere
**Gjort nå (gratis, i nettleseren):** tekststørrelse 100–175 %, sterkere kontrast, rolig side (ingen bevegelse, ingen snø), opplesing med enhetens egen stemme, nynorsk/bokmål, ingen beskjed bare med lyd, musikk/snø/natt samlet ett sted.
**Senere (krever mer ressurser):**
- Talestyring og diktering: nettleserens talegjenkjenning sender lyd til Google, og Onkel vil ha et valg.
- Bedre norsk stemme (skytjeneste koster per tegn). I dag avhenger stemmen av enheten.
- Lettlest versjon av alle tekster, testet med ekte brukere.
- Tegnspråkvideoer i hjelpen.
- Full gjennomgang av universell utforming (WCAG 2.1 AA) med skjermleser og hjelpemiddelbrukere.
- Innstillingene følger kontoen på tvers av enheter (krever en endring i databasen). I dag lagres de per enhet.
- Engelsk som tredje språk.

### Merkevarepakken, fase 3 (retning c «Norsk tradisjon») – 2026-12-27
Ikoner, farger og Tommy-positurer fra merkevarepakken er bygget inn. Den automatiske brukertesten med alle åtte profilene går gjennom uten nye feil.
- ✅ **Bestemor og Bestefar:** all tekst i dagmodus har minst 5:1 i kontrast på bakgrunn, panel og myk flate (målt). Nattmodus er uendret.
- ✅ **Søster og Bror:** de seks flisene på forsiden er nå flate ikoner i stedet for 3D-bilder. I nattmodus står de på en lys plate, slik at den mørke konturen synes.
- ⏳ **Alle:** femsekunderstesten med ekte mennesker gjenstår (plan fra Gemini, fase 4): vis ikonene uten tekst i fem sekunder og tell riktige svar før og etter. Den testen kan ikke profilene gjøre for oss.
- ⏳ **Bestemor og Bestefar:** den knuste kula (Handlelista) kan ligne en stoppeklokke ved 24–48 px. Venter på rettet ikon fra ChatGPT.
