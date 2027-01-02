# Notater og planer

## Jukeboksen: videre planer (notert 2026-12-27, oppdatert 2026-12-29)

Jukeboksen har nå en egen side. Øverst ligger en musikkspiller med ni julesanger. Under den står en liten 3D-jukeboks som henter platene, og nederst kommer allsangteksten, som kan vises i fullskjerm. Minispilleren bak musikkikonet i topplinjen styrer den samme musikken.

Det som gjenstår:

- Flere sanger og spillelister, gjerne valgt per hjem.
- **Casting, første steg (laget 2026-12-29):** knappen «Vis på TV» sender lyden med nettleserens egen sending (Chromecast i Chrome, AirPlay i Safari) og forklarer skjermspeiling steg for steg for allsang med bilde og tekst.
- **Casting, neste steg:** familien skal kunne bruke TV-en som stemnings- og bakgrunnsskjerm i julen, med rolig animasjon (snø, peis, Tommy) og sangtittel. Det krever egen Cast-mottaker, se «Kostnadsmoduler».
- En egen visning for TV: stor tekst, ingen knapper som må trykkes på, og mulighet for å skru av bevegelse.
- Bare musikk som er fri å bruke (eldre melodier eller lisensiert innhold).

### Ekstra funksjon på jukeboks-siden: bestill en jukeboks til kjøleskapet (notert 2026-12-27)

Fra jukeboks-siden skal familien kunne bestille en fysisk jukeboks som henger på kjøleskapet. Det er en liten musikkboks med magnet, utskiftbare plater med julemotiv og NFC.

- **Midlertidig plassholder:** «NFC Rotating Christmas Music Box Magnet» med 8 utskiftbare juleplater, magnet bak og NFC-avspilling: https://www.aliexpress.com/item/1005013045769360.html
- **Bildene:** Produktbildene til selgeren kan ikke ligge i appen eller i dette repoet. Repoet er offentlig, og bildene er selgerens. Produktet viser også Spotify-logoen. Lenk derfor til produktsiden. Bildene brukeren sendte, ligger bare i samtalen.
- **Før lansering:**
  - Velg leverandør, gjerne en med salg innenfor EU/EØS.
  - Avklar pris, frakt, mva. og retur.
  - Avgjør om det blir en vanlig lenke eller en affiliatelenke. En affiliatelenke må merkes som reklame etter markedsføringsloven.
  - Lag gjerne egne plater med Tommy Tomte-motiv, slik at produktet passer til merkevaren.

## Meld fra: slik leses meldingene (notert 2026-12-29)

«Meld fra» i hovedmenyen tar imot feil, avvik, forslag og annet. På nett, med konto eller som gjest, lagres meldingen i tabellen `meldinger` i Supabase. Ingen kan lese den gjennom appen. Prosjekteieren leser meldingene i Supabase under Table Editor. Hver bruker kan sende høyst ti meldinger i timen. Uten konto, og i Claude-versjonen, blir meldingen kopiert i stedet, så den kan limes inn i en vanlig melding.

## Organiseringsmodell og modulregister (besluttet 2026-12-31)

Prosjekteier godkjente syntesen av fire researchrapporter (fase 15, dokument F15-06 i Drive) som testbar retning:
- **Hybrid modell:** faste innholdsområder, et Hjem som skifter med årstiden, og felles verktøy. Reserven er en modell med bare faste områder.
- **Sju områder:** Pynt og lager · Plan og gaver · Mat og bakst · Musikk og moro · Verksted · Familie og minner · Nærmiljø.
- **Fast ramme, ikke et område:** konto, huset og innstillinger.
- **Bunnmeny:** Hjem · Innhold · Lister · Søk. Nisselinsa ligger fast på Hjem, og Linse som midtknapp testes som variant B.
- **Én handleliste for hele huset (K12).** Mat (K34), verksted og annet er filtre på samme liste.

Steg 1 (laget 2026-12-31, ingen synlig endring):
- **Modulregister** i `js/moduler.js` (`window.MODULER`). Hvert kort K01–K64 og N01–N07 har:
  - område og navn på bokmål og nynorsk
  - søkeord
  - status: aktiv, planlagt, pause eller kandidat
  - hvem som ser dataene: ingen, privat, hus, delt eller åpen
  - kostnad
  - siden i appen
- **Nye moduler legges inn i registeret først.** `tester/moduler.js` sjekker kortkartet mot syntesen og at alle sider og menylenker er registrert.
- **Felles handleliste:** `LISTE.legg({tekst, kat, kilde, mengde, ref})` er den eneste veien inn.
  - Samme vare i samme kategori gir høyere antall.
  - Punkter uten kategori er pynt.
  - Filteret vises først når lista har mer enn én kategori.
  - Lagres i samme dokument som før, så det trengs ingen endring i databasen.

Steg 2 (laget 2026-12-31): ny hovedmeny bak en bryter i Meny › Sideinnstillinger › Hovedmeny.
- **Tre valg:**
  - «Som før» er standard.
  - «Ny» gir Hjem · Innhold · Lister · Søk.
  - «Ny med linse» har Nisselinsa i midten (variant B).
- **Lenke til brukertester:** `?meny=ny` eller `?meny=nyB` slår på den nye menyen. «Tilbakestill» gir menyen som før.
- **Innhold (N01)** er en ny side som bygges fra registeret:
  - Den viser bare aktive moduler, og et område kommer først med når det har en aktiv modul. I dag er det Pynt og lager, Plan og gaver, Musikk og moro og Verksted.
  - Nisselinsa har en stor, rød knapp i Pynt og lager.
  - Navnene står i riktig målform fra registeret, og oversetteren rører dem ikke.
- **Lister** åpner handlelista.
- **Søk** ligger i bunnmenyen på mobil og i topplinja på PC. Søket finner nå også moduler fra registeret, for eksempel «seriar» → Samlinga.
- **Tomte-familien** kan kjøres med den nye menyen: `MENY=ny npm run brukertest` (eller `MENY=nyB`). Knapper som ikke finnes der lenger, går via Innhald, og hvert ekstra trykk telles.

Ikke laget ennå: fast sidelist på nettbrett og PC, og en brukertest med ekte mennesker (se F15-06, kapittel 11).

Steg 3 (laget 2026-12-31): Hjem viser hele julehuben, og den nye menyen er standard.
- **Bakgrunn:** Prosjekteier så bare den gamle menyen, og forsiden var dominert av pakking og pynt. Juleverkstedet, Jukeboksen og det som er planlagt, ble borte.
- **Ny meny er standard:** Hjem · Innhold · Lister · Søk. «Som før» og «Ny med linse» er fortsatt valg under Meny › Sideinnstillinger › Hovedmeny.
- **Hjem** har én flis for Nisselinsa og én for hvert av de sju områdene:
  - Under navnet står det som finnes, eller «Kommer: …» når området bare har planlagte moduler.
  - Et område med én side går rett dit: Musikk og moro → Jukeboksen, Verksted → Juleverkstedet.
  - De andre åpner Innhold ved riktig område, med fokus på overskriften.
  - Med «Som før» ser Hjem ut som før.
- **Karusellen** på Hjem har fått to nye kort: Jukeboksen og Juleverkstedet.
- **Innhold** viser alle sju områdene med ikon:
  - Planlagte moduler står med merket «Kommer». De kan ikke åpnes ennå, men et trykk gir en kort melding.
  - Nærmiljø har ingen planlagte moduler, så der står ideene med merket «Idé».
- **Registeret:** K27 heter nå «Jukeboksen og julesanger», så Jukeboksen er lett å finne.
- **Tester:** Eldre tester kjører med menyen som før (`meny:'std'` i `tester/h.js` og `tester/nett.js` gir appens egen standard). Tomte-familien kjører med den nye menyen som standard. `MENY=gammel` gir menyen som før, og `MENY=nyB` gir linsa i midten.

Steg 4 (laget 2026-12-31): sammenlagt hovedmeny og kransmeny som valg.
- **Hovedmenyen (☰) er sammenlagt:** alle grupper er lukket når menyen åpnes, og bare én er åpen om gangen. Sideinnstillinger og Hjelpemidler er to lukkede grupper under overskriften Innstillinger.
- **Kransmeny (valget «Krans»)** under Meny › Innstillinger › Sideinnstillinger › Hovedmeny, eller med lenken `?meny=krans`:
  - En dreibar julekrans nederst på midten, sentrert som kameraknappen i Snapchat. Innhold ligger i midten.
  - Åtte julekuler med ikon: Hjem, Nisselinsa, Pakk ned, Finn fram, Samling, Handlelista, Jukeboksen og Juleverkstedet. Kulene henger rett ned mens kransen dreier.
  - Dra eller sveip rundt for å dreie, og trykk på en kule for å åpne. Piltastene og musehjulet dreier også. Navnet på kula øverst står over kransen.
  - Kula for siden du er på, dreies opp til toppen.
  - Når du blar nedover, krymper kransen til bare midtknappen. Den kommer tilbake når du blar opp.
  - Søk ligger i topplinja. Bunnmenyen er borte på mobil, men står fortsatt i topplinja på PC.
  - Grønt og lys i kransen tegnes i koden (SVG), uten nye bilder. Kulene bruker de fire kulebildene som fantes fra før.
  - Kransen er et valg og ikke standard, så testen med ekte familier i januar bruker den vanlige menyen.
- **Tester:** `tester/meny.js` sjekker kransen. `MENY=krans npm run brukertest` kjører Tomte-familien med kransen. Med forstørret tekst trykker testen rett på kula, fordi museklikk treffer feil sted når hele siden er zoomet.

## Kostnadsmoduler (notert 2026-12-29)

En kostnadsmodul koster penger å lage eller drive. Ingen kostnadsmodul settes i gang før prosjekteieren har godkjent kostnaden.

### Egen Cast-mottaker for jukeboksen

**Hva:** En egen mottakerside som kjører på Chromecast og Google TV, med vår egen allsangvisning: stor tekst, versene i takt med musikken, snø, Tommy og sangtittel, uten knapper. Telefonen blir fjernkontroll.

**Kostnad og ventetid:**
- Registrering hos Google Cast SDK Developer Console koster 5 USD én gang.
- Mottakersiden må ligge på en HTTPS-adresse. Det kan være Vercel, som vi bruker i dag.
- Google trenger litt tid før en ny app-ID og testenheter virker, og testenheten må registreres med serienummer.
- Arbeidstid: senderdel i appen, mottakerside, meldinger mellom dem og test på en ekte Chromecast.

**Plan:**
1. Prosjekteieren godkjenner kostnaden og registrerer seg selv i Cast Developer Console.
2. Mottakerside (Cast Application Framework) med allsangvisningen, først som privat testapp.
3. Senderdel i jukeboksen: «Vis på TV» får valget «Allsang på Chromecast». Innholdssikkerhetsreglene (CSP) må åpne for Googles Cast-skript.
4. Meldingskanal som sender sang, vers og linje, så teksten følger musikken.
5. Test på ekte Chromecast og Google TV, så publisering.

**Begrensninger:** Gjelder bare Chromecast og Google TV. Apple TV og AirPlay støtter ikke dette; der gjelder skjermspeiling, eller en egen tvOS-app, som ville vært en egen og dyrere kostnadsmodul.

## Moduler som er på vei: skjult, men fortsatt i planen (notert 2026-12-29)

Det som er på vei, vises ikke lenger, verken i hovedmenyen eller på landingssiden. Planene står som før.

- **I hovedmenyen:** «Planlegg» (juleplan, julepakker, julebesøk), «Mat og bakst» (julemat, julebakst), «Familie og minner» (juletradisjoner, juleminner, familiesider) og linjen om filmkvelder og kulespill har fått `hidden` i `index.html`.
- **På landingssiden:** seksjonen «Mer av jula kommer» (`#lp-mer`) og lenken «På vei» i toppen er skjult.
- **Når en modul blir klar:** fjern `hidden` på modulen. Oppdater testen i `tester/utseende.js` som sjekker at ingenting som er på vei, vises.

## Juleverksted som egen modul (startet 2026-12-29)

Prosjekteier har laget en ferdig nettside i ChatGPT om snølykter. Lenkene til nettsiden og samtalen har prosjekteier. De ligger ikke her, fordi repoet er offentlig. Tekst, mål og bilder er hentet fra den nettsiden. Bildene er KI-illustrasjoner som prosjekteier har laget.

**Fase 1 (laget 2026-12-29):** egen side, `#verksted`, under «Juleverksted» › «Snølykter» i hovedmenyen. Den har:
- de tre lyktene Julenatt, Lyktehuset i Sandviken og Betlehemsportalen, med mål og beskrivelse
- steg for steg med avkryssing, og fremdriften lagres på enheten
- prøveklokke på fem minutter
- tegninger fra byggeboken som kan vises store
- advarsel om at lyktene ikke er prøvebygd, om 12 V og om små kuler

Koden ligger i `js/verksted.js` og `css/verksted.css`, og bildene i `img/verksted/`. På nett legges `verksted.js` først i `app.js`, fordi app.js lastes etter innlogging.

**Neste faser:**
- Fase 2: handlelista, koblet til appens egen handleliste. Butikklenkene og prisene må sjekkes først.
- Fase 3: maler og byggebok (PDF) til nedlasting, og fremdrift lagret på kontoen og delt med familien.
- Fase 4: 3D-visningen og snøbanen.
- Nynorsk skrevet for hånd. Stegtekstene er lange og tekniske, og ordlista oversetter dem bare delvis. Teksten i byggeboksidene er bilder og står alltid på bokmål.

## Rom, lagringsplasser, esker og serier (startet 2026-12-30)

Prosjekteier ba om en ikonpakke for rom og lagringsplasser, et utvalg av esketyper med mål som kan endres, bildeforbedring av lagrede bilder, flere ting ut av ett bilde, og merking av serier og samlinger. Arbeidet er delt i tre faser.

**Fase 1 (laget 2026-12-30):**
- Ikonpakke i `js/ikoner.js`, med samme strek som menyikonene:
  - 11 rom. Spisestue, barnerom, kontor og veranda er nye rom.
  - 10 lagringsplasser. Plassen gjenkjennes på ordene dere skriver, for eksempel «loftet» eller «under senga».
  - 6 esketyper: plastboks, pappeske, rulleboks under senga, kurv, egen emballasje og annen.
- Romikonet står på kula i «Pakk ned». Rom uten noe framme vises ikke lenger.
- Plassikonet står over hver plass på hylla i «Finn fram» og i valgene for plass.
- Eska kan få type og mål i cm. Hver type har tre vanlige størrelser som utgangspunkt, og appen regner ut omtrent hvor mange liter eska tar. Størrelsene er generelle eksempler, ikke mål fra bestemte butikker.
- Pynten kan merkes med serier og samlinger, for eksempel Hardanger bestikk, selskapsglass, dekorasjon og samleserie. Samlingen kan vise bare én serie, og søket finner serienavnet.
- Nisselinsa: kamerabildet er stort og firkantet, girlanderen pynter bare øverst, og julekula står under bildet (forslag B).

**Fase 2 (laget 2026-12-30):**
- Bildeforbedring i `js/bildefiks.js`. Den kjører på telefonen, uten nett og uten kostnad.
- Når et bilde lagres, justeres hele bildet:
  - lyset: mørke bilder blir lysere, men lyse bilder blir aldri mørkere
  - hvitbalansen: bare grå og hvite flater teller med, så rød pynt holder fargen
  - kontrasten
  - litt skarphet, men svake forskjeller hoppes over, så støy ikke forsterkes
- Et bilde som allerede er bra, lar appen være.
- Selve gjenstanden endres ikke, så skader, riper og hull blir stående.
- Originalen lagres ved siden av. «Vis originalen» bytter mellom før og etter, og skjemaet sier hva som er justert.
- Eldre bilder får knappen «Forbedre bildet».
- Hvert bilde tar omtrent dobbelt så mye plass. «Ta bort bildet» sletter begge versjonene.
- Utsnittet: Nisselinsa beskjærer allerede til tingen. Bilder fra galleriet beskjæres ikke automatisk.
- Rettet samtidig: med stor tekst lå toppen av skjemaet for pynten og andre store vinduer utenfor skjermen.

**Fase 3 (laget 2026-12-30):**
- Linsa ser også etter det som hører til julebordet: bestikk, selskapsglass, servise, fat, duker og løpere.
- Den finner opptil 20 ting i ett bilde (før 12). Ligger ulike ting sammen, som kniv, gaffel og skje, får hver type sitt eget punkt.
- Flere funn fra ett bilde vises som en liste der hver ting kan rettes før godkjenning.
- «Finn flere» ser på det samme bildet igjen med det som allerede er funnet, og legger bare til nye ting. Hver gang er en ny forespørsel til Claude.
- Linsa foreslår materiale (står i kjennetegnet) og serie. Den får husets serier som data.
  - Serien er valgt bare når merke, stempel eller mønster synes.
  - Ellers står den som «usikker» og må trykkes på.
  - Linsa er bedt om aldri å gjette merke ut fra formen alene.
- Ikke målt ennå: hvor godt linsa kjenner igjen bestikk og glass på ekte bilder.

**Fjerne bakgrunnen:** løst gratis på enheten for de fleste faste gjenstander, se «Produktbilde» under. En egen bildemodell på flere MB eller en betalt tjeneste er fortsatt en kostnadsmodul, og settes ikke i gang før prosjekteieren har godkjent kostnaden.

## Produktbilde av hver ting fra Nisselinsa (laget 2027-01-02)

- Når linsa finner en ting, klipper appen den ut av bildet og setter den på en lys bakgrunn med skygge (`js/produktbilde.js`). Alt skjer på enheten, uten KI-tjeneste og uten kostnad.
- Ingenting tegnes eller diktes opp. Pikslene er brukerens egne, bare lyset er justert.
- Utklippet bruker to fargemodeller og en minste-kutt langs kantene (som GrabCut). Glass, duker, ting som er kuttet av bildekanten og utklipp som ser utrygge ut, får en hvit ramme i stedet.
- **Produktbilde** på kortet og **Vis bildet** i skjemaet bytter til eget bilde. Tingen har feltene `pb` (bildet) og `pbv` (vises).
- Opplastede bilder leses på nytt i inntil 3200 piksler, så små ting blir skarpere.
- **Rettet samtidig:** linsa svarte av og til med piksler i stedet for 0–1000, og da viste utsnittet feil sted. Nå ber teksten om riktig skala, og svar med tall over 1000 regnes om. Ligger alle tingene til venstre i et bilde, kan et pikselsvar fortsatt slippe gjennom.
- Bilder som var lagret fra før, får ikke produktbilde.

## Bedre gjenkjenning i Nisselinsa (laget 2026-12-30)

Prosjekteier valgte tre gratis tiltak (A, B og C):
- **A. Norsk juleordliste** i `js/juleord.js`: 30 ord med kjennetegn og kategori. Eksempler:
  - adventsstake: lysbue med sju lys
  - adventslysestake: fire levende lys
  - julestjerne: ikke planten
  - englespill, julekurv og julenek
  - Utvidet 2027-01-02 til 53 ord, etter en gjennomgang av ekte julepynt i stue og kjøkken. De 23 nye er blant annet engel, telysholder, figurlys, julegardin, juletreteppe, kakeboks og julehus. Ikke målt ennå: om linsa treffer bedre med de nye ordene.
- **B. Flervalg ved tvil:** linsa gir opptil tre andre navn når den er usikker, og man velger med ett trykk.
- **C. Husets ordbok og treffprosent:**
  - Rettede navn lagres i samlingen `ordbok`, med ett dokument per hus (`ordbok/hus`, høyst 40 ord).
  - Linsa får ordene som data neste gang.
  - Menyen viser hvor ofte linsa traff riktig navn.
  - Ord kan fjernes eller legges til for hånd.
- Databasen for nettversjonen er endret, så `samling` tillater nå `ordbok` (SQL-en står nederst i `konto/supabase.sql`). Ikke prøvd ennå: å lagre ordboka på nett med en innlogget bruker.

Ikke laget ennå:
- **D. «Se nærmere»:** små eller usikre ting sendes på nytt i full oppløsning. Koster en ekstra forespørsel.
- **E. Varsel om mørkt eller uskarpt bilde.**
- **F. Gjenkjenning på nett:** kostnadsmodul, med betaling per bilde.

## Min nisse og karaktersiden (laget 2027-01-01, bare nettversjonen)

- Etter nytt oppsett (gjest, konto eller invitasjon) åpner **Min nisse** seg med en velkomst og «Gå til appen». Velkomsten husker ikke fanen, så neste gang åpner kontoen på Mitt hjem.
- **Scenen:** nissen står stort og frilagt foran en bakgrunn man velger selv: Snø, Stua, Nordlys eller Loftet (`konto/scener/*.svg`, egne tegninger). «Nær» viser ansiktet. På mobil følger scenen med mens man velger klær.
- **Karaktersiden** (`#nissekort`): én side om én nisse, uten blaing. Den har helfiguren, rolle, alder, egenskap, sitat, hverdagen, hva nissen passer på med en knapp dit, personlighet, fortellingen bak navnet med skriftsted, kjennetegnet og folkene rundt. Ingenting lagres før «Velg». Tekstene som ikke står i `PROFIL`, står i `konto/univers.js`.
- **Bildeviseren** (`#nissestor`): hele skjermen, knip, hjul, dobbelttrykk, knapper og piltaster.
- **Væremåte:** Står i ro, Vanlig eller Livlig, og om nissen skal snakke av seg selv. Lagres per enhet i `jp-nisse`.
- Kjennetegnene er omtalt i tekst. De fleste er ikke i bildene ennå (venter på nye bilder).
- Tekstene er forkortet fra «Karakterark-Nisseambassadorer-V1» i Drive. Nynorsken er skrevet for hånd i `PROFIL` i konto.js, ikke oversatt av omset().
- **Levende nisser:** hver nisse har en egen bevegelse og et tegn (Sara vugger ❤, Johannes nikker ✦, Maria hopper ✓, Josef vinker ✦, Ruth danser ♪, Samuel hopper ★) og tre replikker. De spilles ved trykk, ved valg (jubel og «Nå er vi et lag») og av seg selv hvert 5.–12. sekund mens Min nisse er åpen. Med **Rolig side** eller «reduser bevegelse» i systemet står nissen stille, og bare snakkeboblen vises.
- Testene kan skru opp tempoet med `window.JP_NISSE_TEMPO`.

## Garderobe for nissene (laget 2027-01-01, bare nettversjonen)

I **Min nisse › Garderoben** kan man kle opp nissen sin. «Overrask meg» velger tilfeldig, og «Ta av alt» nullstiller. Bakgrunnen er fjerde siffer i koden (`henrik~4232`) og skrives bare når den ikke er snø.

| Valg | Alternativer | Slik er det laget |
|---|---|---|
| Luefarge | Rød (som på bildet), Grønn, Blå, Lilla, Gull | Én maske per nisse og bildestørrelse (`nisse-0X-…-lue-avatar.png` 192×192 og `-lue-helfigur.png` 504×700, til sammen cirka 53 kB). Masken farges med `mix-blend-mode: color`, så strikk, skygger og lys blir med. Gull har et ekstra lag med `screen` for å bli lysere. |
| Briller | Ingen, Runde, Stjerner | SVG over bildet, plassert etter øynene til hver nisse (`ANKER` i konto.js). Sara har alltid brillene sine, så hun får ikke brillevalg. |
| Skjerf | Ingen, Rødt, Grønt, Blått, Gult | SVG med bånd, knute, to haler med frynser og strikkeriller. Samuel har alltid skjerfet sitt, så han får ikke skjerfvalg. |

- **Lagring uten ny kolonne:** valget står bak nøkkelen i `profil.avatar`, for eksempel `henrik~423` (lue, briller, skjerf). Uten garderobe er verdien bare `henrik`, som før. Feltet tåler 24 tegn. Derfor følger garderoben kontoen på alle enheter, og resten av huset ser den samme nissen i kappleiken.
- Garderoben vises i profilkortet, i kontodialogen, i menyen, i kappleiken og på karaktersiden når det er din nisse. De andre nissene vises uten.
- Nissen svarer når man bytter, for eksempel «Godt og varmt!». Med Rolig side vises bare snakkeboblen.
- Maskene lages med `python3 verktoy/luemasker.py` ut fra fargen på lua (rød nyanse, høy metning). Skriptet luker bort ører, kinn og munn. Kjør det på nytt hvis bildene byttes.
- **Senere:** votter eller lue-dusk, flere brillefasonger, og garderobe for nye nisser fra fase 17. Da trengs ankerpunkter og luemasker for de nye bildene.

## Navn fra Bibelen (laget 2027-01-01, bare nettversjonen)

Alle karakterene skal ha navn fra Bibelen. Hvert navn bygger på fortellingen om personen og det mest kjente bildet av personen. Skriftsteder og kilder står i Drive-dokumentet «Navn fra Bibelen: karaktergrunnlag for Christ-Mess?».

| Nøkkel (lagret, endres aldri) | Navn i appen | Rolle | Egenskap |
|---|---|---|---|
| `signe` | Sara | Bestemor | Håp |
| `olav` | Johannes (evangelisten, ikke døperen) | Bestefar | Vitnesbyrd |
| `ingrid` | Maria | Mor | Omsorg |
| `henrik` | Josef | Far | Gjestfrihet |
| `maya` | Ruth | Tenåring | Trofasthet |
| `leo` | Samuel | Barn | Lydhørhet |

- **Bare navnet som vises, er nytt.** Nøkkelen ligger i `profil.avatar` og brukes i `PROFIL`, `ANKER`, bevegelsene og testene. Derfor trenger ingen profiler å flyttes.
- **Navnelinja** («Navnet» på karaktersiden) sier hvem i Bibelen nissen er oppkalt etter. Den står i `navnet` i `PROFIL`, skrevet for hånd på begge mål og med egne ord, uten bibelsitat.
- På mobil står nissene tre i bredden med 14 px navn, for «Johannes» fikk ikke plass med seks i bredden.
- **Ikke endret:** Tommy Tomte og de tilfeldige kallenavnene i `JULENAVN`.
- **Vedtatt 2027-01-01:** de tre nye karakterene heter David, Elias og Isak, Tommy beholder navnet sitt, og hver nisse får et kjennetegn fra fortellingen sin. Bildene er bestilt (fase 17) og ikke levert ennå. De tre nye står som «Flytter inn snart».

## Huset: adresse, alle i huset og finere modeller (laget 2027-01-01, bare nettversjonen)

Alt ligger under **Min konto › Nissehuset**. Endringer gjøres med **Rediger**: da kommer en verktøylinje som rullegardin til høyre for huset, også på mobil, med Hus, Lys og snø, Navn og adresse og Ny kode. Ett ark er åpent om gangen, og huset blir stående mens arket ruller, så endringen synes med en gang. Nissene foran huset skjules imens. Uten Rediger vises ingen verktøy, og medlemmer som ikke eier huset, ser ikke knappen.

- **Adresse fra posisjon:** knappen «Finn adressen» står både når et hus legges til og når det redigeres. Den bruker den åpne adressetjenesten til Kartverket (`ws.geonorge.no/adresser/v1/punktsok`, gratis, uten nøkkel, lisens CC BY 4.0). Bare gate og nummer vises, aldri postnummer og sted. Under feltet kan man velge mellom de fem nærmeste adressene, for telefonen treffer ofte naboen.
  - Feltet fylles bare inn når posisjonen er bedre enn cirka 150 meter og adressen er nær nok. Ellers må man velge selv.
  - Nettleseren spør om lov første gang. Har man alt sagt ja og feltet er tomt, leter appen av seg selv.
  - Er man fortsatt hjemme når man lager hus nummer to, foreslår appen ikke hjemmeadressen på det nye huset.
  - Bare punktet (fem desimaler) og søkeavstanden sendes. Posisjonen lagres ikke. Det står i personvernerklæringen.
- **Rediger huset:** eieren kan endre navn og adresse. Husnummeret kommer fram på et skilt ved døra. Databasen ble åpnet for det 2027-01-01 («Endring 2027-01-01» i `konto/supabase.sql`).
- **Lys og snø:** lysfarge (fargerike, varmhvite, rødt og grønt), snøfall, husnummer på skiltet og om huset skal stå i ro. Lagres i `hjem.stil` når databasen har kolonnen, ellers i nettleseren. Eieren kan da også bytte invitasjonskode.
- **Alle i huset:** alle medlemmene står som frilagte helfigurnisser i snøen foran huset, med garderoben på, eieren først. Trykk på en, så beveger den seg og sier noe. Den som ikke har valgt nisse, står som en silhuett. Andre hjem viser små portretter. Det samme vises når huset åpnes stort.
- **Modellene** (`konto/hus3d.js`): kledning, grunnmur og hjørnebord, tykke tak med snø, istapper og lyslenker, pipe med røyk, sprosser og skodder i vinduene, takark, gjenstander rundt huset (julenek, ski, lykter, snømann) og myk skygge. Hvert bilde tegnes på 1–10 millisekunder, og bare mens huset er synlig.
- Bildene `nisse-0X-…-fri-252x350.webp` er helfigurene uten bakgrunn (til sammen 108 kB). De vises alltid på lys snø.
- **Senere:** appen lagrer bare eier og medlem. Den vet derfor ikke hvem som bor i huset, og hvem som bare er knyttet til det. Et valg som «Bor her» eller «Knyttet til huset» trenger en ny kolonne i `medlem`.

## Kontoen: faner, personalia og enheter (laget 2027-01-01, bare nettversjonen)

Kontoen har tre faner: **Profil, Min nisse og Nissehuset** (fra 2027-01-01, før var det fire). I koden heter de fortsatt `konto`, `meg` og `hjem`. På mobil fyller den skjermen, og på nettbrett og PC står fanene til venstre.

- **Profil:** personalia (fornavn, etternavn, mobilnummer, kallenavn, e-post), visning (språk, dag/natt, tekststørrelse, kontrast, rolig side), logg ut her eller andre steder, last ned opplysningene og slett kontoen.
- **Enheter** (`konto/enhet.js`) står rett under mobilnummeret: én linje for denne enheten, med valgene bak Endre, og en kort liste over de andre. De andre dukker opp når kontoen åpnes på dem. Appen finner type, modell, system og nettleser. Modellnavn som OnePlus 11, Samsung Galaxy S26 og Lenovo Tab kommer bare fram i Chrome på Android. Andre nettlesere skjuler modellen, og da brukes skjermstørrelsen, og man kan skrive navnet selv. Typen kan overstyres, og tettheten kan være Luftig, Vanlig eller Tett.
- Visningen styres av `data-enhet` (mobil, nettbrett, pc) og `data-tett` på `<html>`. Nettbrett får bredere sider, flere ruter og trykkflater på 48 px. Fast sidemeny på nettbrett og PC er ikke laget. Det er et eget steg som må godkjennes.
- **Databasen ble utvidet 2027-01-01:** tabellene `privat` og `enhet`, kolonnen `hjem.stil` og funksjonen `ny_kode` (nederst i `konto/supabase.sql`). Bare eieren ser sine egne rader, gjester uten innlogging kommer ikke til, og alt slettes med kontoen. Opplysninger som lå i nettleseren, flyttes til kontoen av seg selv ved neste innlogging.
- Mobilnummer og etternavn skal aldri inn i `profil`, for den kan de andre i huset lese.

## Universet (laget 2027-01-01, bare nettversjonen)

Én side som samler merkevaren: ideen og navnet, Tommy, de seks nissene, de tre som flytter inn snart, de sju rommene og verdiene. Den åpnes fra hovedmenyen, kontoen og karaktersidene. Nissene står også på landingssiden, så de kan utforskes før innlogging. Alt innholdet står i `konto/univers.js`.

## Sveip i hele appen (laget 2027-01-01)

Sveip er på som standard og kan slås av under **Hjelpemidler › Sveip**. Reglene gjelder i denne rekkefølgen:

| Sone | Hvor du sveiper | Hva skjer |
|---|---|---|
| Menyen | Dra mot høyre fra venstre kant (44 px) eller langs topplinja | Menyen følger fingeren. Slipper du over 40 %, eller kaster raskt, åpner den. Ellers glir den tilbake. |
| Åpen meny | Sveip mot venstre | Menyen lukkes (under 35 % eller et raskt kast) |
| Handlelista | Sveip en rad mot høyre eller venstre | «Kjøpt» eller «Ikke kjøp» (egne rader: «Fjern»), med Angre |
| Samlingen | Sveip lista sidelengs | Neste eller forrige kategori |
| Jukeboksen | Sveip spilleren sidelengs | Neste eller forrige sang |
| Verkstedet | Sveip lyktebildet | Neste eller forrige snølykt |
| Stort bilde | Sidelengs eller ned | Neste eller forrige bilde, eller lukk |
| Hjelp, nedteller, ordbok | Ned når du er øverst | Lukk |

- Aldri sveip i felt, kransmenyen, Nisselinsa, 3D-jukeboksen, lerret eller der det står `data-nosveip`.
- Loddrett bevegelse ruller som vanlig. Sveipet låses først når bevegelsen er tydelig sidelengs (4 px, og 1,2 ganger mer sidelengs enn loddrett).
- Et trykk rett etter et sveip blir ikke et klikk. Med **Rolig side** glir ingenting, det bare bytter.
- Under en sideovergang (view transition) treffer fingeren bare `<html>`, så sveip de første tiendelene etter et sidebytte blir ikke fanget. Testene venter derfor til overgangen er ferdig.

## Senere: demovideo på landingssiden (notert 2026-12-27)

Landingssiden, altså det første man ser før innlogging, skal få en demovideo man kan klikke på og spille av. Den viser kort hva appen gjør.

Status 2026-12-29: landingssiden finnes nå på nett (variant B, versjon 2 fra fase 12). Knappen «Se hvordan det virker» viser foreløpig tre steg i bilder, og videoen kan legges inn der.

## Senere: guidet tur med Tommy Tomte (notert 2026-12-27)

Tommy Tomte skal læres opp til å tilby en guidet tur gjennom siden.

- Turen kommer automatisk opp for førstegangsbesøkende.
- Man må klikke seg forbi det aller viktigste. Etter det kan man lukke hele guiden.
- Turen skal være tilgjengelig i etterkant under **Hjelpemidler**.

## Neste designrevisjon: mer spill, mystikk og magi (notert 2026-12-27, ikke nå)

Neste gang designet på siden og appen revideres, skal det bli mer spillifisert, med en mystisk og magisk følelse når man bruker det. Alt skal utvikles i tråd med jul og julestemning.

- **Fokus:** respons og opplevelse når brukeren klikker på ting og navigerer rundt på siden.
- **Responsen** skal være rask og presis, med mange effekter, animasjoner og annet som gir en ASMR-aktig, behagelig sansefølelse.
- **Skalert med omhu:** Det kan fort bli overstimulerende med for mye som skjer samtidig. Effektene må være hensiktsmessige, dosert og justert, og ikke stjele fokus fra det brukeren skal gjøre.
- **Ta hensyn:** respekter «redusert bevegelse» og brukerens lydvalg, og hold det kjapt også på eldre mobiler.
