# Funnlogg – Tomte-familien

Hver testrunde får en dato. Funn står under profilen de gjelder. **Status:** ✅ løst · 🔧 rettet i denne runden · ⏳ åpent · 💬 trenger beslutning.
Alvor: **H** høy (stopper oppgaven) · **M** middels (tungvint) · **L** lav (pussig/kosmetisk).

## Runde 27 – 2027-01-01 (Tre faner, enheter i Profil og verktøylinje for huset – bare nettversjonen)
Versjon: Min konto har fanene Profil, Min nisse og Nissehuset. Enhetene står som én linje under mobilnummeret. Verktøyene for huset vises først når eieren trykker Rediger, og da til høyre for huset.

| Test | Resultat |
|---|---|
| `npm test` | 570 ok · 0 feil |
| Brukertest, ny meny | 31 oppgaver ok · 0 ✗ |

### Funn
- 🔧 **H (prosjekteier, OnePlus 11):** Valgene for huset sto under huset, så man så ikke hva som endret seg. Nå blir huset stående til venstre mens verktøyene ruller ned til høyre, også på mobil.
- 🔧 **M (prosjekteier):** Fire faner var for mange. Enheter er slått sammen med Profil og forenklet.
- ✅ **Mamma:** La inn mobilnummeret, ga mobilen eget navn og byttet lys på huset mens hun så det.
- ✅ **Pappa:** Fant «Navn og adresse» i verktøylinja, og adressen kom av seg selv.
- 🔧 **M (visuell sjekk, nettbrett på tvers):** Nissene foran huset gjorde at huset rullet bort. De skjules mens man redigerer.
- 🔧 **M (visuell sjekk, 150 og 175 % tekst):** Enhetslinjen og fanenavnene ble for trange. Med så stor tekst på mobil legger verktøyene seg under huset, men huset blir stående øverst.
- 💬 **L:** Andre enheter kan ikke lenger legges til for hånd. De dukker opp når man åpner kontoen på dem.
- ⏳ **L:** OnePlus 11 gjenkjennes på modellkoden i Chrome. Prøvd med etterlignet nettleser, ikke på en ekte telefon.

## Runde 26 – 2027-01-01 (Kontoen, enhetene, Min nisse og universet – bare nettversjonen)
Versjon: Kontoen har fire faner: Mitt hjem, Min nisse, Enheter og Konto. Nissen står stort på en valgfri bakgrunn, hver karakter har sin egen side, og universet er samlet på én side.

| Test | Resultat |
|---|---|
| `npm test` | 557 ok · 0 feil |
| Brukertest, ny meny | 120 ✓ · 0 ✗ · 177 steg |

### Funn
- ✅ **Mamma:** La inn mobilnummeret og nettbrettet sitt og fikk beskjed om at det er lagret.
- ✅ **Bestemor (iPad, stor tekst):** «Velg» på karaktersiden er synlig uten å rulle, og nissen står i ro når hun har bedt om mindre bevegelse.
- ✅ **Søster:** Fant fortellingen bak Ruth fra menyen og kom rett til jukeboksen med ett trykk.
- 🔧 **M (visuell sjekk, nettbrett):** Nissevelgeren var for trang med seks i bredden, og lukkeknappen skjøv innholdet til siden.
- 🔧 **M (test, 320 px med 175 % tekst):** Nissekortene på landingssiden gikk utenfor kanten.
- 🔧 **M (visuell sjekk, natt):** Egenskapen under nissene på landingssiden var nesten usynlig.
- 🔧 **L (Bror):** Navnene i nissevelgeren var 12 px på nettbrett. Nå er de 14 px.
- ✅ **M:** Databasen er utvidet 2027-01-01, så personalia og enhetslisten følger kontoen. Ikke prøvd ennå: lagring med en ekte innlogget bruker.
- ⏳ **L:** Gjenkjenning av modellen er testet med etterlignede nettlesere, ikke på en ekte S26 eller et ekte Lenovo-nettbrett.

## Runde 25 – 2027-01-01 (Huset: adresse, alle i huset og finere modeller – bare nettversjonen)
Versjon: Eieren kan rette navn og adresse på huset, og appen kan foreslå gate og nummer ut fra posisjonen. Huset viser alle som er med, som nisser i snøen foran. De seks husmodellene har fått flere detaljer og husnummer på et skilt ved døra.

| Test | Resultat |
|---|---|
| `npm test` (med innlogging, konto og den nye `tester/hus.js`) | 526 ok · 0 feil |
| Brukertest, ny meny | 112 ✓ · 0 ✗ · 158 steg |

### Funn
- ✅ **Pappa:** Rettet adressen på huset der han står, uten å skrive noe. Naboadressene lå klare hvis telefonen traff feil hus.
- ✅ **Bestemor (iPad, stor tekst):** Så alle åtte i huset med navn under, uten å rulle sidelengs.
- 🔧 **M (visuell sjekk):** Helfigurbildene sto som hvite bokser i snøen. Nå er bakgrunnen fjernet.
- 🔧 **M (visuell sjekk, mobil):** Redigeringen og husvelgeren åpnet seg langt under knappen. Nå åpner de seg i kortet, rett under den.
- 🔧 **M (test):** «Finn adressen» kunne bruke en gammel posisjon på nytt. Nå henter hvert trykk en fersk.
- 🔧 **M (test):** Var man fortsatt hjemme når man laget hus nummer to, fikk det nye huset hjemmeadressen. Nå sier appen fra i stedet.
- 🔧 **L (visuell sjekk, mobil):** Det sto bare to nisser i bredden, og «Bestemor» ble delt midt i ordet. Nå måles det lengste navnet, og rekkene blir jevne (3+2, 4+4).
- 🔧 **L (visuell sjekk):** Snakkeboblen dekket ansiktet. Nå står den over hodet.
- 🔧 **M (visuell sjekk, mobil):** Pila på snakkeboblen pekte på feil nisse, opptil 69 px unna den som snakket. En senere regel i stilarket overstyrte plasseringen. Nå sjekker testen pila for alle i rekka på to skjermbredder.
- 🔧 **L (visuell sjekk):** Husene hadde noen feil etter oppgraderingen: takutstikk uten underside, lafteknuter oppå snøen, et takark som stakk gjennom mønet, og hvitt hus og snø som forsvant på lys bakgrunn. Alt er rettet, og testen sjekker alle seks husene hele veien rundt.
- 🔧 **L (test, ikke appen):** Menysjekken i innloggingstesten feilet én gang mens tre testløp gikk samtidig. Den lot seg ikke gjenskape: ni nye forsøk og 24 målinger, også med en åtte ganger tregere prosessor, var riktige. Testen venter nå til skuffen er helt inne, og sier hva som er galt hvis den feiler igjen.
- 🔧 **L (Bestefar, test, ikke appen):** «Finn juleverkstedet» feilet igjen under full last, som i runde 22. Siden bytter i en overgang, og testen ventet bare 300 ms. Byttet tok opptil 169 ms med åtte ganger tregere prosessor, så på en travel maskin kan det bli for knapt. Testen venter nå til siden er framme.
- ✅ **Databasen:** Åpnet 2027-01-01, så eieren kan lagre nytt navn og ny adresse («Endring 2027-01-01» i `konto/supabase.sql`).

### Gjenstår
- ⏳ **L (visuell sjekk, 320 px):** Overskriften «Nissekontoen din» støter mot lukkeknappen på de smaleste telefonene. Det var slik fra før.
- 💬 Appen vet bare hvem som er eier og medlem, ikke hvem som bor i huset og hvem som bare er knyttet til det. Se «Huset» i NOTATER.md.

## Runde 24 – 2027-01-01 (Navn fra Bibelen – bare nettversjonen)
Versjon: De seks nissene heter nå Sara, Johannes, Maria, Josef, Ruth og Samuel. Nissekortet har fått feltet «Navnet», som sier hvem i Bibelen nissen er oppkalt etter. Bilder, roller og lagrede valg er som før.

| Test | Resultat |
|---|---|
| `npm test` (med innlogging og konto) | 478 ok · 0 feil |
| Brukertest, ny meny | 107 ✓ · 0 ✗ · 151 steg |

### Funn
- 🔧 **M (visuell sjekk, mobil):** «Johannes» fikk ikke plass med seks nisser i bredden. Nå står de tre i bredden på mobil, og navnene er 14 px i stedet for 11.
- 🔧 **L (visuell sjekk, mobil):** På kortet til Johannes havnet «Lukk» på en egen rad. Nå står «Velg» og «Lukk» på samme rad på mobil.
- ✅ **L (test):** Lagrede valg følger med. Den som hadde valgt bestemor-nissen, har henne fortsatt, nå med navnet Sara.

### Gjenstår
- ⏳ **Bestemor og Tante:** Oppleves feltet «Navnet» som hyggelig både for dem som tror og dem som ikke gjør det? Det må ekte lesere svare på før lansering.
- 💬 Navn til nye karakterer og nye tegn i bildene er ikke bestemt, se «Navn fra Bibelen» i NOTATER.md.

## Runde 23 – 2027-01-01 (Garderoben – bare nettversjonen)
Versjon: Under Min profil kan man kle opp nissen sin med fem luefarger, to par briller og fire skjerf. Valget følger kontoen og vises i profilen, på kontoen, i topplinja, på nissekortet og for de andre i huset.

| Test | Resultat |
|---|---|
| `npm test` (med innlogging og konto) | 476 ok · 0 feil |
| Brukertest, ny meny | 107 ✓ · 0 ✗ · 151 steg |

### Funn
- ✅ **Bror:** Kledde opp nissen med gull lue og stjernebriller på sju steg, uten hjelp.
- 🔧 **M (visuell sjekk):** Den første masken farget også ørene, og gull lue ble olivengrønn. Nå følger masken lua alene, og gull har et eget lyst lag.
- 🔧 **L (visuell sjekk):** Skjerfet så ut som et slips. Nå går det rundt halsen med knute og to ender med frynser.
- 🔧 **L (visuell sjekk):** Valget «Ingen» under Skjerf hadde en fargeprikk. Den er borte.
- ✅ **L (visuell sjekk):** Signe har briller og Leo har skjerf i selve bildet. De får en kort forklaring i stedet for valget.
- 🔧 **L (test, ikke appen):** Sveiptesten «raskt kort sveip lukker menyen» feilet også på main. Testen ventet på svar for hvert punkt, så sveipet ble for sakte til å telle som raskt. Med ekte fart ble 18 av 18 sveip kjent igjen på en mobil som var fire ganger tregere. Bare testen er endret.

### Gjenstår
- ⏳ **L (Bror):** «Sjå heile profilen» (40 px høy) og «Personvern» (18 px høy) er små å treffe. Navnene under nissene ble større i runde 24.
- 💬 Votter, flere briller og sesongplagg kan komme senere, se NOTATER.md.

## Runde 22 – 2027-01-01 (Min profil, nissekortet og levende nisser – bare nettversjonen)
Versjon: Etter nytt oppsett åpner Min profil med en velkomst. Trykk på en nisse gir et stort nissekort med helfigur, rolle, tilnavn, replikk og personlighet. Nissene beveger seg og snakker når man trykker, når man velger, og av seg selv mens profilen er åpen.

| Test | Resultat |
|---|---|
| Innlogging og konto (`tester/innlogging.js`) | 141 ok · 0 feil |
| `npm test` (etter fletting med sveip) | 463 ok · 0 feil |
| Brukertest, ny meny (etter fletting med sveip) | 103 ✓ · 0 ✗ · 144 steg |

### Funn
- 🔧 **M (Mamma):** Etter at huset var laget, gikk appen rett til forsiden, og hun møtte aldri nissene. Nå åpner Min profil med «Velkommen, Mamma!» og «Gå til appen».
- 🔧 **M (Mamma):** Et trykk på en nisse valgte den med en gang. Nå åpner trykket nissekortet, og ingenting lagres før «Velg Ingrid som nissen min».
- 🔧 **L (Mamma):** Velkomsten husket fanen «Min profil», så neste gang åpnet nissehuset der i stedet for på Hjemmet. Nå glemmes fanen når velkomsten lukkes.
- 🔧 **L (visuell sjekk, mobil):** På mobil lå «Velg» under bretten i nissekortet. Nå står knappene fast nederst, og kortet ruller opp til bildet når nissen jubler.
- 🔧 **L (visuell sjekk):** Snakkeboblen på profilkortet dekket navnet. Nå står den over bildet.
- 🔧 **L (Rolig side, test):** Med Rolig side står nissen stille, og bare snakkeboblen vises. En bevegelse som var i gang, stoppes også.
- 🔧 **L (visuell sjekk, nynorsk):** Hjelpeteksten under nissene ble halvt oversatt («sjå den stort»). Nå er den skrevet for hånd på begge mål.
- ✅ **L (Bestefar, test):** «Finn juleverkstedet» feilet én gang mens tre testløp gikk samtidig. Alene går den gjennom.

### Gjenstår
- ⏳ Føles nissene levende eller masete? Testes med ekte familier i januar. Rolig side skrur bevegelsen av.
- ✅ Garderobe (briller, skjerf, luefarge): laget i runde 23.
## Runde 21 – 2027-01-01 (sveip i hele appen)
Versjon: Sveip er på som standard og kan slås av under Hjelpemidler. Dra menyen fram fra venstre kant eller topplinja, og sveip den vekk mot venstre. Sveip en rad i Handlelista for «Kjøpt» eller «Ikke kjøp», med Angre. Sveip sidelengs i Samlingen, jukeboksen og verkstedet for neste kategori, sang eller lykt. Sveip ned lukker hjelp, nedteller og ordbok. Fire nye oppgaver: Tante, Bestefar, Bestemor og Søster.

| Meny | Oppgaver | Steg i alt |
|---|---|---|
| Ny (standard) | 103 ✓ · 0 ✗ | 143 |
| Ny med linse | 103 ✓ · 0 ✗ | 139 |
| Som før (`MENY=gammel`) | 103 ✓ · 0 ✗ | 133 |
| Krans (`MENY=krans`) | 103 ✓ · 0 ✗ | 135 |

`npm test`: 450 ok, 0 feil (med den nye `tester/sveip.js`).

### Funn
- ✅ **Tante:** Menyen kommer fram med tommelen fra venstre kant og lukkes med et sveip mot venstre. Sveip mot høyre på en rad i Handlelista gir «… er kjøpt» med Angre.
- ✅ **Bestefar:** Rulling langs kanten åpner ikke menyen ved et uhell. Med største skrift kommer menyen helt fram.
- ✅ **Bestemor:** Sveip i Samlingen gir neste kategori (Alle → Juletrepynt). Med Rolig side glir ikke lista, den bare bytter.
- ✅ **Søster:** Ett sveip på spilleren gir neste julesang.
- 🔧 **H (alle, innlogging):** Trykk de første 0,45 sekundene etter at appen startet, ble slukt, fordi tiden for «siste sveip» startet på 0. Et trykk på Samling rett etter innlogging gjorde ingenting. Rettet.
- 🔧 **M (Søster, Krans):** På liten iPhone ligger Tommys velkomstboble over spilleren i jukeboksen, og sveipet traff boblen i stedet for spilleren. Nå går sveipet gjennom boblen til det som ligger under. Ny sjekk i `tester/sveip.js`.
- 🔧 **L (Tante, Søster, test):** Med den gamle menyen og kransen er sideovergangen tregere. Under overgangen treffer fingeren bare selve siden, så testens sveip rett etter et sidebytte ble ikke fanget. Testene venter nå til overgangen er ferdig.
- 🔧 **L (test):** Testens sveip siktet midt på skjermen, der kransen ligger (en sveipefri sone). Nå sikter den over kransen og bunnmenyen.
- 🔧 **L (Tante, test):** Testen ventet «Glitterlenke» øverst i Handlelista, men med den nye menyen står «Adventsstjerne» først. Testen leser nå navnet fra raden.
- ⏳ **L (alle):** Et sveip i de første tiendelene av et sekund etter et sidebytte gjør ingenting. Bør prøves med ekte brukere.
- ✅ **L (test):** «Allsangen kan vises i fullskjerm» feilet én gang med linsemenyen mens tre testløp gikk samtidig. Alene går den gjennom.

### Gjenstår
- ⏳ Føles sonene naturlige for ekte familier? Særlig: kolliderer menysveipet fra venstre kant med «tilbake»-sveipet i iPhone og Android?

## Runde 20 – 2026-12-31 (sammenlagt hovedmeny, kransmeny som valg)
Versjon: Gruppene i hovedmenyen (☰) er lukket når den åpnes, og bare én er åpen om gangen. Kransmenyen er et nytt valg under Hovedmeny: en dreibar julekrans nederst på midten, med Innhold i midten.

| Meny | Oppgaver | Steg i alt |
|---|---|---|
| Ny (standard) | 95 ✓ · 0 ✗ | 136 |
| Ny med linse | 95 ✓ · 0 ✗ | 132 |
| Som før (`MENY=gammel`) | 95 ✓ · 0 ✗ | 126 |
| Krans (`MENY=krans`) | 95 ✓ · 0 ✗ | 128 |

`npm test`: 414 ok, 0 feil.

### Funn
- 🔧 **M (prosjekteier):** Hovedmenyen var lang, med Pynt, Sideinnstillinger og Hjelpemidler åpne. Nå er alt lukket når menyen åpnes, og bare én gruppe er åpen om gangen.
- 🔧 **L (Bestefar, Tante, Pappa, Søster):** Handlelista, Linsas ordbok og Kappleiken ligger under Pynt, som nå er lukket. Det koster ett ekstra trykk. Derfor har standardmenyen fem steg mer enn i runde 19.
- 🔧 **L (Bestemor):** Hjelpemidler er en lukket gruppe. Hun ser «Hjelpemiddel» med «Tekststorleik · Kontrast · Roleg side · Les opp» under, og kommer fram med ett ekstra trykk.
- 🔧 **L (alle, Krans):** Tommys første hilsen dekket kransen. Nå ligger hilsenen over kransen.
- 🔧 **L (Bestemor, test):** Med forstørret tekst treffer testens museklikk feil sted på de dreide kulene. Testen sjekker nå at ingenting dekker kula, og trykker rett på den. For ekte trykk er det ingen feil (sjekket med `elementFromPoint`).

### Gjenstår
- 💬 Skal kransen bli standard? I dag er den et valg, så testen med ekte familier i januar bruker den vanlige menyen.
- 💬 Hvilke åtte funksjoner skal stå i kransen? I dag: Hjem, Nisselinsa, Pakk ned, Finn fram, Samling, Handlelista, Jukeboksen og Juleverkstedet.
- ⏳ L: Kransen dekker omtrent 240 px nederst på mobil. Den krymper når man blar nedover, og sidene har ekstra luft nederst. Bør prøves med ekte brukere.

## Runde 19 – 2026-12-31 (Hjem som julehub, ny meny som standard)
Versjon: Den nye menyen er standard. Hjem har fliser for Nisselinsa og de sju områdene, og Innhold viser planlagte moduler med «Kommer».

| Meny | Oppgaver | Steg i alt |
|---|---|---|
| Ny (standard) | 95 ✓ · 0 ✗ | 131 |
| Ny med linse | 95 ✓ · 0 ✗ | 127 |
| Som før (`MENY=gammel`) | 95 ✓ · 0 ✗ | 121 |

`npm test`: 401 ok, 0 feil.

### Funn
- ✅ **M (prosjekteier):** Forsiden var dominert av pakking og pynt, og Juleverkstedet, Jukeboksen og det planlagte var vanskelig å finne. Hjem viser nå alle sju områdene, og karusellen har kort for Jukeboksen og Juleverkstedet.
- ✅ **L (alle på nynorsk):** «Juleverkstedet», «allsang», «byggeprosjekter» og «materialer» ble ikke oversatt. Nå står det «Juleverkstaden», «allsong», «byggeprosjekt» og «material».
- ✅ **L (Bestefar, test):** Med største skrift treffer testens museklikk feil sted på små avkryssingsbokser, fordi hele siden er zoomet. Testen sjekker nå at ingenting dekker boksen, og sender trykket rett til den. For ekte trykk er det ingen feil.

### Gjenstår
- 💬 Skal planlagte moduler vises for alle, eller bare når man ber om det? I dag vises de alltid, med «Kommer».
- ⏳ L: Ingen fast sidelist på nettbrett og PC ennå.

## Runde 18 – 2026-12-31 (Ny hovedmeny bak en bryter)
Versjon: Meny › Sideinnstillinger › Hovedmeny har tre valg:
- «Som før» er standard.
- «Ny» gir Heim · Innhald · Lister · Søk.
- «Ny med linse» har Linse i midten.

Innhald er en ny side med områdene og modulene fra registeret. På mobil ligger Søk i bunnmenyen i stedet for i topplinja.

Alle 21 oppgavene er kjørt tre ganger med `npm run brukertest`:

| Meny | Resultat | Steg i alt |
|---|---|---|
| Som før | 94 ✓ og 0 ✗ | 121 |
| Ny (`MENY=ny`) | 94 ✓ og 0 ✗ | 131 |
| Ny med linse (`MENY=nyB`) | 94 ✓ og 0 ✗ | 127 |

`npm test` ga 390 ok.

- ✅ Felles: alle oppgavene lykkes med begge de nye menyene. Knappene nederst er minst 48 px høye og har tekst.
- ✅ Felles: menyen som før er uendret. Skjermbildene av hovedsidene er piksel for piksel like main. Bare menyen har fått raden «Hovedmeny».
- 💬 **M** Mamma, Bestemor, Bestefar, Søster, Bror, Tante og Pappa: med «Ny» koster Samlinga, Pakk ned og Finn fram ett trykk ekstra via Innhald, og fra en annen side enn Heim koster linsa også ett trykk ekstra. «Ny med linse» fjerner det ekstra trykket til linsa. Det gir 6 ekstra steg i stedet for 10.

**Gjenstår**
- 💬 **M** Felles: hvilken av de to nye menyene som skal testes med ekte mennesker, og om den skal bli standard etterpå.
- ⏳ **L** Felles: Mat og bakst, Familie og minner og Nærmiljø vises ikke i Innhald før de har en aktiv modul.
- ⏳ **L** Felles: fast sidelist på nettbrett og PC er ikke laget.

## Runde 17 – 2026-12-31 (Modulregister og felles handleliste, uten synlig endring)
Versjon: Første steg i den nye organiseringen fra fase 15. Appen har fått et modulregister (`js/moduler.js`) med alle kort K01–K64 og N01–N07, og handlelista har fått én felles vei inn med kategori, kilde og antall. Bunnmenyen og sidene er som før.
Kjørt med `npm run brukertest`: alle 21 oppgavene ble fullført, med 94 ✓ og 0 ✗, som i runde 16. `npm test` ga 364 ok.

- ✅ Felles: ingen synlig endring. 19 skjermbilder av hovedsidene på mobil og PC er piksel for piksel like før og etter, med rolig side og uten animasjoner. Sidekoden skiller seg bare med en skjult filterrad på handlelista.
- ✅ Pappa: skriver han «batterier» når Batterier allerede står på lista, blir det «Batterier × 2» i stedet for to linjer. Angre setter det tilbake.
- ✅ Felles: punkter som lå på lista fra før, vises og lagres som før.

**Gjenstår**
- ⏳ **L** Felles: filteret (Alt · Pynt · Mat · Verksted · Annet) og «Fra Julebakst» er bare testet i `tester/lista.js`. Familien møter det først når Mat og bakst eller Verksted sender varer til lista.

## Runde 16 – 2026-12-30 (Bedre gjenkjenning: juleordliste, flervalg og husets ordbok)
Versjon: Nisselinsa har fått en norsk juleordliste med 30 ord og kjennetegn, for eksempel adventsstake, adventslysestake, julestjerne og englespill. Er linsa usikker, gir den opptil tre navn å velge mellom. «Linsas ordbok» (Meny → Pynt) husker navnene huset retter til, gir dem til linsa neste gang og viser hvor ofte linsa treffer.
Kjørt med `npm run brukertest`: alle 21 oppgavene ble fullført, med 94 ✓ og 0 ✗. `npm test` ga 326 ok.

**Nytt i denne runden**
- ✅ Pappa: linsa er usikker på en lysestake og gir tre navn. Han velger «Adventsstake» med ett trykk uten å skrive, og ordboka husker at huset sier Adventsstake.
- ✅ Felles: husets ord står som valg på kortet også når linsa er sikker, og setter riktig kategori.
- ✅ Felles: ordboka kan ryddes. Feil ord fjernes med «Fjern», og egne ord kan legges til.
- ✅ Bestemor: ordboka holder seg innenfor skjermen med stor tekst.

**Gjenstår**
- ✅ **M** Felles: databasen for nettversjonen er endret, så `samling` tillater nå `ordbok` (kontrollert). Ikke prøvd ennå: å lagre ordboka på nett med en innlogget bruker.
- ⏳ **M** Felles: treffprosenten fra ekte bilder finnes først når dere har brukt linsa en stund.
- ⏳ **L** Pappa: knappene øverst i linsa («Ny pynt», «Les eske», «Ferdig») er 44 px høye, mindre enn han ønsker.

## Runde 15 – 2026-12-30 (Flere ting fra ett bilde, fase 3)
Versjon: Nisselinsa ser også etter det som hører til julebordet (bestikk, selskapsglass, servise, fat, duker og løpere) og finner opptil 20 ting i ett bilde. Flere funn fra ett bilde vises som en liste. «Finn flere» ser på det samme bildet igjen og legger bare til nye ting. Linsa foreslår materiale og serie, og en usikker serie står på kortet uten å være valgt.
Kjørt med `npm run brukertest`: alle 20 oppgavene ble fullført, med 91 ✓ og 0 ✗. `npm test` ga 309 ok.

**Nytt i denne runden**
- ✅ Tante: tar bilde av julebordet. Kniv, gaffel og rødvinsglass kommer som en liste. Hardanger bestikk er valgt, og serien på glassene er merket usikker. «Finn flere» finner dessertskjeene, og tre ting lagres i serien Hardanger bestikk.
- ✅ Felles: «Finn flere» sender med det som allerede er funnet, så det samme kommer ikke to ganger. Finner linsa ikke mer, sier appen fra og tar bort knappen.
- ✅ Felles: brukes kvoten opp under «Finn flere», blir forslagene stående, og knappen kan prøves igjen.
- ✅ Felles: linsa blir bedt om aldri å gjette merke ut fra formen alene. Serie regnes som sikker bare når merke, stempel eller mønster synes.

**Endret oppførsel**
- Felles: når ett bilde gir flere ting, vises de som en liste, ikke ett og ett. «Vis ett om gangen» er der fortsatt.

**Gjenstår**
- ⏳ **M** Felles: hvor godt linsa kjenner igjen bestikk og glass er ikke målt med ekte bilder ennå. Testene bruker faste svar.
- ⏳ **L** Felles: hver «Finn flere» er en ny forespørsel til Claude og bruker av kvoten.

## Runde 14 – 2026-12-30 (Bildeforbedring, fase 2)
Versjon: når et bilde lagres, retter appen lyset, fargene, kontrasten og skarpheten på telefonen. Originalen lagres ved siden av. «Vis originalen» bytter mellom før og etter, og eldre bilder får knappen «Forbedre bildet».
Kjørt med `npm run brukertest`: alle 19 oppgavene ble fullført, med 87 ✓ og 0 ✗. `npm test` ga 292 ok.

**Nytt i denne runden**
- ✅ Bestemor: laster opp et mørkt bilde, ser hva appen har rettet på, og bytter til originalen med ett trykk. Knappen er 66 px høy med stor tekst.
- ✅ Bestemor: med stor tekst (150 %) lå toppen av skjemaet for pynten utenfor skjermen og kunne ikke nås, heller ikke ved å rulle. Bildet og bildeknappene var borte. Testen fant feilen, og den er rettet. Samme retting gjelder Hjelp, Meny, Meld fra, Nedtelleren og TV-ruta i Jukeboksen.
- ✅ Felles: et bilde som allerede er bra, endres ikke. Et lyst bilde med hvit bakgrunn blir aldri gjort mørkere.
- ✅ Felles: rød pynt holder fargen når hvitbalansen rettes, fordi bare grå og hvite flater teller med.
- ✅ Felles: skader, riper og hull blir stående. Bare hele bildet justeres, ingenting males over.

**Gjenstår**
- ✅ **M** Felles: flere ting ut av ett bilde som en liste med serie og materiale (fase 3). Laget i runde 15.
- ⏳ **L** Felles: hvert bilde tar omtrent dobbelt så mye plass, fordi originalen beholdes.
- ⏳ **L** Felles: bilder som lastes opp fra galleriet, beskjæres ikke automatisk. Det gjør bare Nisselinsa.

## Runde 13 – 2026-12-30 (Nisselinsa B, ikonpakke, esketyper og serier)
Versjon: Nisselinsa har stort, firkantet kamerabilde med girlander øverst og julekula under bildet. Ikonpakken har 11 rom, 10 lagringsplasser og 6 esketyper. Eska kan få type og mål, og pynten kan merkes med serier.
Kjørt med `npm run brukertest`: alle 18 oppgavene ble fullført, med 84 ✓ og 0 ✗. `npm test` ga 277 ok.

**Nytt i denne runden**
- ✅ Mamma: legger til serien «Hardanger bestikk» og viser bare den serien i Samlingen.
- ✅ Felles: kamerabildet i Nisselinsa er nesten fire ganger så stort på mobil (366 × 476 px mot 203 × 203 px), og julekula dekker ikke bildet.
- ✅ Felles: julekula kunne ikke trykkes på i den første versjonen av forslag B, fordi knapperaden lå over den. Testen fant feilen, og den er rettet.
- ✅ Felles: tomme rom vises ikke lenger som grå kuler i «Pakk ned», så de 11 rommene tar ikke unødig plass.

**Gjenstår**
- ✅ **M** Felles: bildeforbedring når bilder lagres (fase 2). Laget i runde 14.
- ⏳ **M** Felles: flere ting ut av ett bilde som en liste med serie og materiale (fase 3).
- ⏳ **L** Felles: «Liten», «Middels» og «Stor» er generelle størrelser, ikke mål fra bestemte butikker.

## Runde 12 – 2026-12-29 (Juleverkstedet, fase 1)
Versjon: hovedmenyen har fått modulen «Juleverksted» med «Snølykter». Siden har tre snølykter fra prosjekteierens eget juleverksted, med mål, steg for steg og avkryssing, en prøveklokke på fem minutter og tegninger fra byggeboken. Øverst står en advarsel om at lyktene ikke er prøvebygd, om 12 V og om små kuler.
Kjørt med `npm run brukertest`: alle 17 oppgavene ble fullført, med 82 ✓ og 0 ✗. `npm test` ga 262 ok.

**Nytt i denne runden**
- ✅ Bestefar (største skrift): finner juleverkstedet i menyen, ser advarselen før stegene og krysser av første steg. Ingenting går utenfor skjermen.
- ✅ Felles: fremdriften og valgt lykt huskes når appen åpnes igjen, også på nett.
- ✅ Felles: på mobil står lyktene under hverandre med lite bilde, så de lange navnene får plass.

**Gjenstår**
- ⏳ **M** Felles: stegtekstene er lange og tekniske, og ordlista oversetter dem bare delvis til nynorsk. Det blir blanding, for eksempel «målene» og «kontrollinjen». Nynorsk bør skrives for hånd.
- ⏳ **L** Felles: teksten i byggeboksidene er bilder og står alltid på bokmål.
- ⏳ **L** Felles: fremdriften lagres bare på enheten. Den deles ikke med familien ennå (fase 3).

## Runde 11 – 2026-12-29 (julekransen som linse, zoom på jukeboksen, «Vis på TV», «Meld fra» og nedteller med bare dager)
Versjon: på mobil er julekransen selve Nisselinsa igjen, så stor som skjermen tillater og midt på, med julekula nederst i kransen. Jukeboks-skiltet har ikke lenger ramme, så spilleren starter høyere opp. 3D-jukeboksen kan zoomes fra hele jukeboksen og helt inn til platespilleren og knappene, og knappene A1–C3 kan trykkes på. Uten ekte fullskjerm dekker sangteksten nå hele siden. «Vis på TV» sender lyden og forklarer skjermspeiling. På jukeboks-siden forteller Tommy bare om julesanger og sangskikker. Ikonene i karusellen er større, og nedtelleren viser bare dager. Hovedmenyen har fått «Meld fra».
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 78 ✓ og 0 ✗. `npm test` ga 248 ok.

**Nytt i denne runden**
- ✅ Søster og Bror: julekransen står midt på skjermen og er like bred som skjermen. Den er ikke skjevt avskåret på 360 og 412 px.
- ✅ Tante: zoomer inn med glidebryteren eller med to fingre, til bare platespilleren og knappene vises. Hun trykker C3 på selve jukeboksen, og «Eg synger julekvad» starter.
- ✅ Tante: Tommy forteller om julesanger og skikker, for eksempel julefreden i 1914, når hun trykker på ham på jukeboks-siden. Vanlige pyntetips kommer ikke der.
- ✅ Pappa: «Vis på TV» viser «Send lyden» og steg for speiling fra Android, iPhone og iPad, PC eller Mac og med kabel.
- ✅ Mamma: «Meld fra» i hovedmenyen har fire valg: feil, avvik, forslag og annet. På nett lagres meldingen trygt med kontoen. Uten konto, og i Claude-versjonen, kopieres den. Teksten hun skriver, blir ikke endret av språkreglene.
- ✅ Bestefar: nedtelleren under topplinja viser bare dager, «360 dagar igjen til jul». Det er lettere å lese.

**Gjenstår**
- ⏳ **M** Felles: koden som skulle vises i fullskjerm, fant vi ikke igjen i testene. Uten ekte fullskjerm ligger teksten nå over alt annet. Hvis noe fortsatt vises, trengs et skjermbilde fra telefonen.
- ⏳ **L** Felles: «Send lyden» krever Chrome eller Edge (Chromecast) eller Safari (AirPlay). Firefox får beskjed om Bluetooth eller speiling i stedet.
- ⏳ **L** Felles: allsang på TV med vår egen visning krever egen Cast-mottaker. Den er en kostnadsmodul i NOTATER.md og er ikke laget.

## Runde 10 – 2026-12-29 (to valg på landingssiden, «Last ned appen» og ni julesanger)
Versjon: toppen av landingssiden har nå to valg, «Logg inn» (eller ny bruker) og «Nysgjerrigper» (bare kikker). «Logg inn» åpner kortet, og der kan man også registrere seg eller fortsette som gjest. Det som er på vei, er skjult, både på landingssiden og i hovedmenyen. «Last ned appen» står i topplinja, nederst og i bunnteksten på landingssiden, og nederst i hovedmenyen på nett. Jukeboksen har fått tre nye frie julesanger og ni plater, og teksten om rettigheter er fjernet.
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 78 ✓ og 0 ✗. `npm test` ga 247 ok.

**Nytt i denne runden**
- ✅ Onkel: ser de to valgene, «Logg inn» og «Nysgjerrigper», på framsida uten å rulle. Han kommer seg videre som gjest via «Logg inn» og «Hald fram som gjest».
- ✅ Tante: jukeboksen har ni sanger. De nye er «Kimer, I klokker», «Det hev ei rose sprunge» og «Eg synger julekvad», og de to nynorske står på nynorsk også når appen er på bokmål.
- ✅ Felles: «Last ned appen» vises bare når nettleseren kan installere appen, og forsvinner når den er installert. På iPhone og iPad åpner knappen en kort veiledning for «Legg til på Hjem-skjerm».
- ✅ Felles: ingenting som er på vei, vises i menyen eller på landingssiden. Planene ligger fortsatt i NOTATER.md.

**Gjenstår**
- ⏳ **L** Felles: i Firefox på PC og i Safari på Mac gir nettleseren ikke noe installvindu. Der vises ikke «Last ned appen».
- ⏳ **L** Felles: «Last ned appen» finnes bare i nettversjonen. Claude-versjonen kan ikke installeres som app.
- ✅ Felles: punktet fra runde 9 om ChatGPT-ikonene under «Mer av jula kommer» gjelder ikke nå, fordi seksjonen er skjult.

## Runde 9 – 2026-12-29 (landingssiden B, versjon 2)
Versjon: nettversjonen har fått en landingsside foran innloggingskortet. Den bygger på ChatGPTs variant B, versjon 2 fra fase 12. «Registrer deg» og «Logg inn» åpner kortet, «Fortsett som gjest» går rett til oppsettet, og «Nysgjerrigper» åpner appen med eksempelpynt. Invitasjonslenker og QR-lapper går fortsatt rett til kortet. Claude-versjonen har ingen innlogging og er uendret.
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 78 ✓ og 0 ✗. `npm test` ga 231 ok.

**Nytt i denne runden**
- ✅ Onkel: ser «Hald fram som gjest» på framsida uten å rulle, og finner lenken til personvern.
- ✅ Onkel: kommer tilbake fra kortet til framsida, både med «Til framsida» og med tilbakeknappen.
- ✅ Felles: ingen vannrett rulling fra 320 til 1920 px, heller ikke med 175 % tekst.
- ✅ Felles: robot-sjekken fra Cloudflare lastes først når man velger å logge inn eller fortsette som gjest. Den som bare leser framsida, kontakter ikke Cloudflare.
- ✅ Felles: nynorsken på landingssiden er skrevet for hånd, ikke laget av ordlista.

**Gjenstår**
- ⏳ **L** Felles: «Se hvordan det virker» viser tre steg i bilder. Demovideoen kommer senere (se NOTATER.md).
- ⏳ **L** Bestemor og Bestefar: med 175 % tekst på en 320 px skjerm står lange ord som «Nysgjerrigper» tett inntil kanten av knappen. Alt er lesbart, og ingenting havner utenfor skjermen.
- ⏳ **M** Felles: ikonene under «Mer av jula kommer» er ChatGPTs strekikoner. De byttes ut når ikonfamilie C fra fase 11 er levert.

## Runde 8 – 2026-12-29 (jukeboksen: neonskilt, Tommy ønsker velkommen og Tommy på taket)
Versjon: «Jukeboksen» står nå som et gammelt neonskilt midt øverst i spilleren. Infoteksten under overskriften er fjernet. I stedet ønsker Tommy velkommen i snakkeboblen sin første gang siden åpnes, og boblen forsvinner når man velger en sang. Tommy på taket ligger ikke lenger inni 3D-modellen, så taket skjærer ikke gjennom ham. Han danser i takt og har noter rundt seg når det spilles.
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 76 ✓ og 0 ✗. `npm test` ga 218 ok.

**Rettet i denne runden**
- 🔧 **M** Felles (mobil, meldt av prosjekteier): Tommy på taket hakket og glitchet. Han var et flatt bilde inni 3D-modellen, og taket skar gjennom ham når jukeboksen svaiet. Nå står han over modellen. Bare transform og opacity animeres, også i regnbuen, lysene og likeveggen. Målt på mobil med fire ganger tregere prosessor: omtegninger av skjermen gikk ned fra 472 til 34 på fire sekunder, og layoutberegninger fra 257 til 15.
- 🔧 **L** Felles: infoteksten under overskriften er fjernet. Det er Tommy som forklarer nå. Skjermlesere får den samme forklaringen fra spilleren.

**Nytt i denne runden**
- ✅ Tante: Tommy ønsker henne velkommen til jukeboksen i snakkeboblen.
- ✅ Felles: «Jukeboksen» er et neonskilt midt i spilleren, med rosa neonrør i teksten og et blått rør rundt. Det flimrer litt innimellom, men står stille med rolig side eller redusert bevegelse.

## Runde 7 – 2026-12-29 (jukeboksen: spilleren øverst og 3D-jukeboks under)
Versjon: øverst på jukebokssiden ligger nå en vanlig musikkspiller. Den viser sangen som er valgt, og har framdrift du kan dra i, forrige, spill/pause og neste, lydstyrke og sanglista. Under spilleren står jukeboksen som en liten 3D-modell med tak, sider og bakside. Den har glassdomen med platevekslerne, tittelstrimler og høyttalergitter, og Tommy står på taket. Dra sidelengs for å snu den. Tastaturet, mynten, kreditten og køen er fjernet.
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 75 ✓ og 0 ✗. `npm test` ga 217 ok.

**Rettet i denne runden**
- 🔧 **M** Felles (mobil, meldt av prosjekteier): jukeboksen var for stor på mobilen og lite intuitiv. Kabinettet med strimler, tastatur, mynt og kø gjorde siden rundt 2 550 px høy på 390 px. Nå står spilleren øverst, og 3D-jukeboksen er rundt 400 px høy. Hele siden er rundt 2 230 px, og det meste av høyden er nå sanglista og allsangteksten.
- ✅ Søster (320 px): tastaturet som gikk over to rader, er fjernet.

**Nytt i denne runden**
- ✅ Tante: spilleren står øverst, og jukeboksen står under. Trykker hun på sangen som spiller, blir det pause. Trykker hun på spill, fortsetter den samme sangen.
- ✅ Felles: framdriftslinja kan dras eller styres med piltastene. Er nettet tregt og lengden på sangen ikke lastet ennå, hopper den dit så snart lengden er kjent.
- ✅ Felles: alle knapper og glidebrytere i spilleren er minst 44 px høye, og siden ruller ikke sidelengs på 320–1366 px.
- ✅ Rolig side og redusert bevegelse: 3D-jukeboksen svaier ikke, og Tommy danser ikke. Den kan fortsatt snus med fingeren.
- ✅ Skjermlesere: 3D-modellen er pynt og leses ikke opp. Alle knappene i spilleren har navn, og framdriftslinja leses som for eksempel «1:08 av 2:17».

## Runde 6 – 2026-12-28 (jukeboksen, nedtelleren og kikk-ruta)
Versjon: jukeboksen er nå en egen side med seks julesanger. Mekanikken henter platene, og siden har kø, kreditt, tastatur (A/B + tall) og allsangtekst med alle versene. Du finner den under Moro og kultur i menyen, eller via musikknappen og «Åpne jukeboksen». Nedtelleren viser bare «igjen til jul» eller «igjen til advent». I vinduet kan man velge advent eller jul og endre tidspunktet. Kikk-ruta i innloggingen har «Ok», og «Opprett konto» står rett under.
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 74 ✓ og 0 ✗. `npm test` ga 212 ok.

**Rettet i denne runden**
- 🔧 **M** Tante: jukeboksen var et lite vindu med tre sanger og uten tekst. Nå er den en egen side. Linjen som synges, lyser opp i takt med musikken, og allsangen kan vises i fullskjerm på TV-en.
- 🔧 **M** Onkel (mobil, meldt av prosjekteier med skjermbilde): kikk-ruta gikk fra kant til kant uten luft. Nå er den et kort med luft rundt. Knappen heter «Ok», og «Opprett konto» står rett under.
- 🔧 **L** Bestemor og Bestefar: nedtelleren hadde mye tekst og var skjev. Nå står det bare «igjen til jul», og flisene er like store. Målt: den står midt på skjermen med minst 12 px luft til overskriften på 320, 360, 390, 768 og 1280 px, og ved 160 % zoom.
- 🔧 **L** Bestemor: komponistnavnene på sangstripene var 12,5 px. Nå er de 13 px.

**Nytt i denne runden**
- ✅ Tante: «Deilig er jorden» starter når plata er hentet og nålen er senket (målt i nettleseren).
- ✅ Felles: alle knappene i jukeboksen er minst 44 × 44 px, og siden ruller ikke sidelengs på 320–1280 px.
- ✅ Rolig side og redusert bevegelse: mekanikken står stille, og platene byttes uten animasjon.
- ✅ Pappa: musikken kan fortsatt skrus av og på fra topplinja, og minispilleren styrer den samme spilleren som jukeboksen.
- ✅ **L** Søster (320 px): tastaturet i jukeboksen gikk over to rader. Tastaturet er fjernet i runde 7.
- 💬 Felles: skal sangene ha sang (vokal)? Det krever egne opptak (for eksempel familien eller et kor) eller lisens for innspillinger. Se svaret om opphavsrett i PR-en.

## Runde 5 – 2026-12-28 (menyen etter alternativ A fra Gemini)
Versjon: menyen er bygd om etter alternativ A, «Julehuset», fra fase 10. Øverst ligger Min konto. Så kommer Pynt med Handlelista, Merkelapper og tusjmal, Kappleiken og Nedtelling og merkedager, og fire grupper som er på vei. Deretter sideinnstillinger og hjelpemidler med store knapper og brytere, og nederst Hjelp fra Tommy og Personvern. «Tilbakestill» ligger under «Avansert».
Kjørt med `npm run brukertest`: alle 16 oppgavene ble fullført, med 73 ✓ og 0 ✗.

**Rettet i denne runden**
- 🔧 **H** Bestefar (140 % tekst) og Bestemor (150 % tekst): menyen ble bredere og høyere enn skjermen når teksten var forstørret. Lukkeknappen og bunnen av menyen havnet da utenfor skjermen. Nå tilpasser menyen seg skjermen ved alle tekststørrelser.
- 🔧 **M** Bestefar (140 % tekst): nedtelleren ble bredere enn skjermen og ble kuttet. Nå blir den kompakt, og på de smaleste skjermene vises bare dager, timer og minutter.
- 🔧 **L** Felles: «Tilbakestill» lå rett ved siden av «Lukk» nederst i menyen. Nå ligger den under «Avansert», så ingen trykker på den ved et uhell.

**Nytt i denne runden**
- ✅ Bestefar og Tante (mobil): Handlelista nås nå fra menyen med 2 trykk. Før lå den bare på forsiden på mobil.
- ✅ Onkel: Kappleiken ligger i menyen under Pynt, ikke nederst på forsiden.
- ⏳ **L** Felles: med 175 % tekst på mobil er bunnlinja litt for bred, så siden kan rulles litt sidelengs. Feilen fantes også før denne runden.

## Runde 4 – 2026-12-28 (meny, topplinje, nedteller og Nisselinsa)
Versjon: menyknapp øverst til venstre med Min konto, sideinnstillinger, hjelpemidler og hjelp. Topplinja er stor øverst og krymper når man ruller, og ordmerket fades rolig ut. Nedtelleren står midt under topplinja. På mobil åpner Nisselinsa som fullskjermkamera, med julekula midt nederst.
Kjørt med `npm run brukertest`. Etter rettingene fullførte alle 16 oppgavene: 73 ✓ og 0 ✗.

**Rettet i denne runden**
- 🔧 **H** Bestefar (140 % tekst): logoen la seg over menyknappen, så menyen ikke kunne åpnes. Nå vises bare logoen når teksten er forstørret og ordmerket ikke får plass. Sjekket fra 100 til 175 % tekst.
- 🔧 **M** Pappa (hansker): knappene i topplinja ble 36–42 px høye da verktøyene ble samlet. Nå er alle minst 48 px høye i begge variantene. Det er bare ikonene som krymper når man ruller.

**Nytt i denne runden**
- 💬 **L** Mamma, Onkel og Bror: Min konto tar nå 2 trykk (menyen, så Min konto) i stedet for 1. Det er prisen for en ryddigere topplinje. Sjekk i testen med ekte mennesker om familien finner den.
- ✅ Søster: kameraet åpner seg selv i fullskjerm, som i Snapchat, og funnene fra bildet blir lagret.
- ✅ Søster (320 px): alt får plass, med menyen til venstre og verktøyene til høyre.
- ⏳ **L** Alle (nettversjonen): Autoskann viser «Kommer snart», fordi appen ennå ikke kan kjenne igjen pynten selv utenfor Claude.
- ⏳ **L** Felles: i et 1024 px bredt vindu med 175 % tekst blir siden 180 px for bred. Feilen fantes også før denne runden.

## Runde 3 – 2026-12-28 (hele siden, kjørt flere ganger)
Versjon: «Min konto» helt til høyre i topplinjen, faner i Nissehuset, «Registrer deg her» for gjester, minispiller i én visning, fullskjermbilde i Samlingen, stort hus som kan snus.
Kjørt med `npm run brukertest`. Hver profil gjør oppgaven fra runde 2 og en ny oppgave på de nye delene, så testen dekker nå hele siden. Tre kjøringer før rettingene og tre etter ga samme resultat hver gang, så testen er stabil. **Etter rettingene fullførte alle 16 oppgavene uten at noen sjekk feilet.**

**Rettet i denne runden**
- 🔧 **H** Bestemor (150 % tekst): fullskjermbildet ble større enn skjermen og ble kuttet. Nå får bildet plass, mens teksten og lukkeknappen fortsatt er store.
- 🔧 **M** Pappa (hansker): forrige, neste, lydstyrke og «Flere sanger» i minispilleren var 44 px. Nå er de 48 px.
- 🔧 **L** Bror: «Kopier» og «Del invitasjon» i Nissehuset var 40 px høye, og «Aktivt» og «Velg hus» hadde 12–13 px tekst. Nå er knappene 44 px og teksten 14 px.
- To feil lå i selve testen, ikke i appen: menyen nederst ble regnet med i topplinjen, og bildet ble lagt inn etter at siden var lastet. Begge er rettet i testen.

**Bestått**
- ✅ **Mamma:** «Min konto» står helt til høyre i topplinjen. Tastaturet kommer ikke opp av seg selv, Nissehuset åpner på «Hjemmet», nissen hun velger, vises i topplinjen, og «Konto» har Logg ut.
- ✅ **Pappa:** ett trykk åpner minispilleren med alt synlig. Ett trykk skrur lyden av, ett til skrur den på, og trykk utenfor lukker.
- ✅ **Bestemor:** bildene i Samlingen har et forstørringsmerke, ett trykk gir fullskjerm og ett trykk lukker. Ingen bevegelse når hun har bedt om rolig side. Hjelpemidler åpner fra topplinjen.
- ✅ **Bestefar (140 % tekst):** topplinjen får plass, og «Min konto» synes. Nedtellingen til jul åpner.
- ✅ **Onkel:** gjesten ser «Registrer deg her», kan registrere seg med e-post og får beskjed om å sjekke e-posten. Før han logger ut som gjest, blir han advart om at pynten forsvinner.
- ✅ **Tante:** jukeboksen har tre sanger, og hun kan bytte sang. Fullskjerm-jukeboksen sier «kommer snart».
- ✅ **Søster (320 px):** alt får plass i topplinjen, minispilleren holder seg innenfor skjermen, og Kappleiken åpner.
- ✅ **Bror:** han kan trykke på huset, se det stort og snu det med fingeren.

**Fortsatt åpent**
- ⏳ **L** Søster: tallene i Kappleiken og «Kommer snart» i jukeboksen er 12 px.
- ⏳ **L** Pappa, Søster og Bror: småfunnene fra runde 2 (44 px i Finn fram, 13 px menytekst på 320 px, 44 ord på forsiden) står fortsatt.
- ⏳ Profilene kan ikke teste ekte e-post, Google-innlogging eller lyd på en ekte telefon. Det gjøres med testprotokollen.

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

### Produktbilde fra Nisselinsa – 2027-01-02
- ✅ **Søster:** ser produktbildet på kortet med en gang, og bytter til sitt eget bilde med ett trykk.
- ⏳ **Alle:** må prøves med ekte bilder på telefon. Testen bruker et tegnet rom.
- ⏳ **Søster (liten iPhone, 320×568):** topplinja i linsa dekker øvre halvdel av «1 forslag», «Finn flere» og «Legg til» i bildestripa. «Se over» virker. Feilen er eldre enn produktbildene, og er ikke rettet.
