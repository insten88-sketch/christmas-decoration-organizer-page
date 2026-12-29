# Jukeboksen: ni tradisjonelle julesanger som instrumentale versjoner (uten sang), arrangert for piano, strykere, fløyte, horn, harpe, kontrabass og pauker.
# Glade jul (Franz Xaver Gruber, 1818), Jeg er så glad hver julekveld (Peder Knudsen, 1859), Deilig er jorden (schlesisk folketone, 1842),
# Det kimer nå til julefest (C. Balle, 1850), Her kommer dine arme små (J.A.P. Schulz, 1786) og Deilig er den himmel blå (J.G. Meidell, 1853).
# Én runde per vers som vises i jukeboksen, så familien kan synge alle versene med teksten på skjermen.
# Oppbygging: innledning (tonika og dominant) -> vers 1 på piano med myke strykere -> vers med fløyte, strykere og harpe, vekselvis med piano
#   -> siste vers med horn, fullt orkester og pauker -> ritardando og sluttakkord. «Det kimer» får rørklokker på ener i innledning og siste vers.
# Bruk: python julesongar.py  (lager <navn>.mid), deretter for hver fil:
#   fluidsynth -ni -g .5 -R 1 -C 1 -r 44100 -F x.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 x.mid
#   ffmpeg -i x.wav -af "afade=t=out:st=<lengde-2>:d=2,loudnorm=I=-18:TP=-2" -b:a 96k ../audio/<navn>.mp3
import mido,random
random.seed(7);TPB=480
N={n:i for i,n in enumerate(['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'])}
N.update({'Db':1,'D#':3,'Gb':6,'G#':8,'A#':10,'Cb':11,'E#':5,'Fb':4,'B#':0})
def p(s):return N[s[:-1]]+12*(int(s[-1])+1)
q=lambda s:[(a,float(b)) for a,b in(x.split(':') for x in s.split())]
def hv(v,j=5):return int(max(1,min(127,v+random.randint(-j,j))))
def jit(t,j=.012):return max(0,t+random.uniform(-j,j))
def akkord(navn):
    r=navn[:2] if len(navn)>1 and navn[1] in '#b' else navn[:1];k=navn[len(r):]
    return N[r],{'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'maj7':[0,4,7,11],'dim':[0,3,6],'sus4':[0,5,7],'6':[0,4,7,9]}[k]
def bassrot(navn,lav=38):
    b=akkord(navn)[0]+36;return b+12 if b<lav else b
def stemming(navn,forrige,lav=53):
    # strykerakkorden flytter seg så lite som mulig fra forrige akkord (stemmeføring)
    r,iv=akkord(navn);pk=[(r+i)%12 for i in iv];best=None
    for i in range(len(pk)):
        v=[];x=lav+(pk[i]-lav)%12
        for j in range(len(pk)):
            y=lav+(pk[(i+j)%len(pk)]-lav)%12
            while v and y<=v[-1]:y+=12
            v.append(y)
        kost=sum(abs(a-b) for a,b in zip(v,forrige))+abs(len(v)-len(forrige))*3
        if best is None or kost<best[0]:best=(kost,v)
    return best[1]
def dominant(ch):
    return next((c for c,_ in ch if c.endswith('7') and not c.endswith('maj7') and not c.endswith('m7')),ch[0][0])

def lag(navn,mel,ch,takt,bpm,runder=2,opptakt=0,klokker=False):
    ev=[];slag=3 if takt in(3,6) else 4;pad=[57,60,64]
    def note(c,n,t,d,v,leg=.96):ev.append((t,2,'on',c,n,v));ev.append((t+d*leg,0,'off',c,n,0))
    def cc(c,t,nr,v):ev.append((t,1,'cc',c,nr,v))
    def tempo(t,b):ev.append((t,1,'tempo',0,0,b))
    def komp(t,c,d,del_):
        # del_: 0 innledning, 1 piano, 2 fløyte/harpe, 3 fullt
        nonlocal pad
        pad=stemming(c,pad);b=bassrot(c);r,iv=akkord(c)
        cc(0,t,64,0);cc(0,t+.06,64,100)                                     # pianopedal per akkord
        mønster=[0,7,12,12+iv[1],12,7] if takt==6 else [0,7,12,7]           # venstre hånd, brutte akkorder i åttendeler
        lv={0:44,1:54,2:44,3:50}[del_];k=0;i=0
        while k<d-.01:note(0,b+mønster[i%len(mønster)],jit(t+k),.5 if i else min(d,1.5),hv(lv+10 if i==0 else lv));k+=.5;i+=1
        for x in pad:note(1,x,t,d,hv({0:40,1:34,2:46,3:58}[del_],3),1.0)      # strykerteppe
        if del_ in(0,2,3):                                                  # harpe, brutt opp og ned
            h=pad+[pad[0]+12];h=[x+12 for x in h];seq=h+h[-2:0:-1];k=0;i=0
            while k<d-.01:note(6,seq[i%len(seq)],jit(t+k),.9,hv({0:56,2:58,3:46}[del_]));k+=.5;i+=1
        if del_ in(2,3):note(3,b,t,d,hv(62 if del_==2 else 78,3),.99)       # kontrabass
        if del_==3 and abs(((t-start)%slag))<.01:note(7,bassrot(c,40),t,.9,hv(70))   # pauker på taktslag 1
        if klokker and del_ in(0,3) and abs(((t-start)%slag))<.01:note(8,r+72 if r+72<=79 else r+60,t,slag,hv(62,4))   # rørklokker som kimer på ener
    def tone_under(n,c):
        r,iv=akkord(c);kand=[n-k for k in range(3,10) if (n-k-r)%12 in[(i%12) for i in iv]]
        return kand[0] if kand else None
    def melodi(t,del_,akk):
        for n,d in mel:
            if n!='r':
                x=p(n);c=next((a for s0,s1,a in akk if s0-.01<=t<s1-.01),akk[-1][2])
                if del_==1:
                    note(0,x,jit(t,.008),d,hv(84,4))
                    if d>=1 and tone_under(x,c):note(0,tone_under(x,c),jit(t,.008),d,hv(54,4))
                elif del_==2:
                    note(4,x+12,t,d,hv(86,4),.94);note(2,x,t,d,hv(64,3),1.0)
                else:
                    note(5,x,t,d,hv(96,4),.97);note(2,x+12,t,d,hv(74,3),1.0);note(4,x+12,t,d,hv(54,3),.94)
            t+=d
    lengde=sum(d for _,d in mel);assert abs(lengde-sum(b for _,b in ch))<.01,(navn,lengde,sum(b for _,b in ch))
    tonika=ch[1][0] if opptakt else ch[0][0];opp=ch[0][1] if opptakt else 0
    tempo(0,bpm);start=0
    cc(1,0,11,60);cc(1,slag,11,100)                                         # innledning: tonika, så dominant
    komp(0,tonika,slag,0);komp(slag,dominant(ch),slag-opp,0)
    t=2*slag-opp;start=t+opp
    deler=[1,3] if runder<3 else [1]+[2 if i%2==0 else 1 for i in range(runder-2)]+[3]
    for r in range(runder):
        del_=deler[min(r,len(deler)-1)];akk=[];s=t
        cc(1,t,11,[0,90,110,127][del_]);cc(2,t,11,[0,0,105,120][del_])
        for c,bb in ch:akk.append((s,s+bb,c));s+=bb
        for s0,s1,c in akk:komp(s0,c,s1-s0,del_)
        melodi(t,del_,akk);t=s
    for i,f in enumerate([.94,.86,.78]):tempo(t-slag+i*slag/3,bpm*f)       # ritardando i siste takt
    tempo(t,bpm*.72)
    c=ch[-1][0];r,iv=akkord(c);b=bassrot(c);pad=stemming(c,pad);slutt=slag*2
    cc(0,t,64,0);cc(0,t+.06,64,110)
    for i,x in enumerate([b-12 if b-12>=28 else b,b,b+7]+[y+12 for y in pad]):note(0,x,t+i*.07,slutt,hv(60))
    for x in pad:note(1,x,t,slutt,64,1.0);note(5,x,t,slutt,hv(70),1.0)
    note(4,pad[-1]+12,t,slutt,62,1.0);note(3,b,t,slutt,80,1.0)
    for i,x in enumerate(sorted(set([y+12 for y in pad]+[y+24 for y in pad]))):note(6,x,t+i*.12,slutt,hv(58))
    k=0;tp=bassrot(c,40)
    while k<slag*1.2:note(7,tp,t+k,.12,int(40+40*min(1,k/(slag*.6)))-(int(50*(k-slag*.6)/slag) if k>slag*.6 else 0));k+=.125
    t+=slutt
    m=mido.MidiFile(ticks_per_beat=TPB);tr=mido.MidiTrack();m.tracks.append(tr)
    # kanal: program, volum, panorering, romklang, chorus
    for c,(pr,vol,pan,rev,cho) in {0:(0,100,58,60,0),1:(48,80,76,92,30),2:(49,86,52,92,20),3:(43,88,64,60,0),4:(73,84,42,86,0),5:(60,92,72,80,0),6:(46,88,30,86,0),7:(47,92,64,72,0),8:(14,78,84,100,0)}.items():
        tr.append(mido.Message('program_change',channel=c,program=pr))
        for nr,v in((7,vol),(10,pan),(91,rev),(93,cho),(11,127)):tr.append(mido.Message('control_change',channel=c,control=nr,value=v))
    last=0;sek=0;bt=0;bp=bpm
    for a,_,typ,c,n,v in sorted(ev,key=lambda e:(e[0],e[1])):
        k=round(a*TPB)
        if typ=='tempo':tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(v),time=k-last));sek+=(a-bt)*60/bp;bt=a;bp=v
        elif typ=='cc':tr.append(mido.Message('control_change',channel=c,control=n,value=v,time=k-last))
        else:tr.append(mido.Message('note_on' if typ=='on' else 'note_off',channel=c,note=n,velocity=v,time=k-last))
        last=k
    sek+=(t-bt)*60/bp
    m.save(navn+'.mid');print(navn,'sekunder',round(sek,1))

# Notene er kontrollert mot Norsk salmebok 2013 (nr. 47 og 48) og minst to andre utgaver; «Jeg er så glad» mot tre utgaver som er samstemte.
# (melodi, akkorder, takt, tempo i fjerdedeler per minutt, opptakt, runder)
SANGER={
 'glade-jul':('F4:.75 G4:.25 F4:.5 D4:1.5 F4:.75 G4:.25 F4:.5 D4:1.5 C5:1 C5:.5 A4:1 A4:.5 Bb4:1 Bb4:.5 F4:1.5 G4:1 G4:.5 Bb4:.75 A4:.25 G4:.5 F4:.75 G4:.25 F4:.5 D4:1.5 G4:1 G4:.5 Bb4:.75 A4:.25 G4:.5 F4:.75 G4:.25 F4:.5 D4:1.5 C5:.75 C5:.25 C5:.5 Eb5:.5 C5:.5 A4:.5 Bb4:1.5 D5:1.5 Bb4:.75 F4:.25 D4:.5 F4:.75 Eb4:.25 C4:.5 Bb3:3',
  [('Bb',3),('Bb',3),('F7',3),('Bb',3),('Eb',3),('Bb',3),('Eb',3),('Bb',3),('F7',3),('Bb',3),('Bb',1.5),('F7',1.5),('Bb',3)],6,72,0,4),
 'jeg-er-sa-glad':('D4:.5 G4:1 G4:.5 B4:.75 A4:.25 G4:.5 F#4:1 G4:.5 A4:1 D4:.5 A4:1 B4:.5 C5:.75 B4:.25 A4:.5 B4:2 r:.5 D4:.5 G4:1 G4:.5 B4:.75 A4:.25 G4:.5 F#4:1 E4:.5 C5:1 A4:.5 G4:1 G4:.5 F#4:.75 E4:.25 F#4:.5 G4:2.5',
  [('D7',.5),('G',3),('D7',3),('D7',3),('G',2.5),('D7',.5),('G',3),('D7',1),('Am',2),('G',1.5),('D7',1.5),('G',2.5)],6,80,1,9),
 'deilig-er-jorden':('D4:2 D4:1 D4:1 E4:1 C#4:1 D4:2 F#4:1 F#4:1 F#4:1 F#4:1 G4:1 E4:1 F#4:2 A4:2 D5:1 B4:1 A4:2 G4:1 F#4:1 G4:2 F#4:2 E4:4 A4:2 B4:1 A4:1 A4:1 F#4:1 G4:2 G4:2 A4:1 G4:1 G4:1 E4:1 F#4:1 F#4:1 F#4:1 F#4:1 A4:1 G4:1 F#4:2 E4:2 D4:4',
  [('D',2),('Bm',2),('Em',1),('A7',1),('D',2),('D',2),('Bm',2),('Em',1),('A7',1),('D',2),('D',2),('G',2),('D',2),('A7',1),('D',1),('Em',1),('A7',1),('D',2),('A',4),('F#m',2),('Bm',2),('B7',2),('Em',2),('A7',4),('A7',2),('D',2),('Bm',2),('D',1),('Em',1),('D',2),('A7',2),('D',4)],4,92,0,3),
 # De tre nye er lest av fra «Julens Melodier» (Wilhelm Hansen, digitalisert av Det Kgl. Bibliotek), s. 9, 11 og 12. Akkordene er våre egne.
 'det-kimer':('F#4:1 F#4:2 F#4:1 D4:2 F#4:1 A4:1.5 B4:.5 A4:1 F#4:2 F#4:1 G4:2 E4:1 F#4:2 D4:.5 E4:.5 F#4:1.5 G4:.5 F#4:1 E4:2 E4:1 E4:1 F#4:1 G4:1 F#4:2 F#4:1 E4:1 F#4:1 G4:1 F#4:2 A4:1 D5:2 F#4:1 E4:1.5 F#4:.5 G4:1 D4:2 C#4:.5 E4:.5 D4:2',
  [('D',1),('D',3),('D',3),('A',3),('D',3),('G',2),('A7',1),('D',3),('D',3),('A',3),('A',1),('D',1),('A7',1),('D',3),('A',1),('D',1),('A7',1),('D',3),('G',2),('D',1),('A',1.5),('A7',1.5),('D',2),('A7',1),('D',2)],3,104,1,5,True),
 'her-kommer':('G4:.5 A4:.5 B4:1 B4:1 C5:1 C5:1 B4:1.5 A4:.5 G4:1 G4:1 D5:1 D5:1 E5:1 E5:1 D5:1.5 C5:.5 B4:1 B4:.5 A4:.5 G4:1 G4:1 C5:1 C5:1 A4:1 A4:1 D5:1 B4:1 C5:1 A4:1 B4:1 G4:1 E4:2 F#4:2 G4:3',
  [('D7',1),('G',2),('C',2),('G',1.5),('D7',.5),('G',2),('G',2),('C',2),('D',2),('G',1),('B7',1),('Em',2),('Am',2),('D',2),('D7',1),('G',1),('C',1),('D7',1),('G',1),('Em',1),('C',2),('D7',2),('G',3)],4,84,1,5),
 'himmel-blaa':('D4:1 E4:1 F#4:1 G4:1 A4:1 D5:1 A4:2 B4:1.5 A4:.5 G4:1 F#4:1 A4:1 A4:1 E4:2 E4:1.5 F#4:.5 G4:1 E4:1 F#4:1.5 G4:.5 A4:1 F#4:1 E4:1.5 F#4:.5 G4:1 E4:1 F#4:1.5 G4:.5 A4:1 F#4:1 A4:1 D5:1 A4:1 F#4:1 G4:1 E4:1 F#4:2 A4:1 D5:1 A4:1 F#4:1 G4:2 E4:2 D4:3 r:1',
  [('D',3),('G',1),('D',4),('G',1.5),('D',.5),('A7',1),('D',1),('D',2),('A',2),('A',2),('A7',2),('D',4),('A',2),('A7',2),('D',4),('D',4),('Em',1),('A7',1),('D',2),('D',4),('G',2),('A7',2),('D',4)],4,88,0,4),
 # Nye i 2026: «Kimer, I klokker» (Lobe den Herren, Stralsund 1665/Halle 1741, notert etter Mutopia-utgaven), «Det hev ei rosa sprunge»
 # (Speyer 1599, sats av M. Praetorius 1609) og «Eg synger julekvad» (In dulci jubilo, lest av fra «Julens Melodier» s. 22). Akkordene er våre egne.
 'kimer-klokker':('G4:1 G4:1 D5:1 B4:1.5 A4:.5 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:3 G4:3 G4:1 G4:1 D5:1 B4:1.5 A4:.5 G4:1 F#4:1 E4:1 D4:1 E4:1 F#4:1 G4:1 A4:3 G4:3 D5:1 D5:1 D5:1 E5:3 B4:1 C5:1 D5:1 D5:1.5 C5:.5 B4:1 A4:3 D4:1 E4:1 F#4:1 G4:1 A4:1 B4:1 A4:3 G4:3',
  [('G',3),('Em',3),('D',3),('Am',1),('D',1),('G',1),('D7',3),('G',3),('G',3),('Em',3),('D',3),('Am',1),('D',1),('G',1),('D7',3),('G',3),('G',3),('C',3),('G',1),('Am',1),('D',1),('G',1.5),('D7',.5),('Em',1),('D',3),('G',1),('C',1),('D',1),('Em',1),('D',1),('G',1),('Am',1),('D7',2),('G',3)],3,112,0,3,True),
 'rosa-sprunge':('C5:2 C5:1 C5:1 D5:1 C5:1 C5:2 A4:2 Bb4:2 A4:1 G4:2 F4:2 E4:1 F4:2 C5:2 C5:1 C5:1 D5:1 C5:1 C5:2 A4:2 Bb4:2 A4:1 G4:2 F4:2 E4:1 F4:2 r:1 A4:1 G4:1 E4:1 F4:1 D4:1 C4:2 r:1 C5:1 C5:1 C5:1 D5:1 C5:1 C5:2 A4:2 Bb4:2 A4:1 G4:2 F4:2 E4:1 F4:2',
  [('F',2),('F',2),('Bb',1),('F',1),('C',2),('Dm',2),('Bb',2),('F',1),('C',1),('Gm',1),('Csus4',2),('C',1),('F',4),('F',2),('Bb',1),('F',1),('C',2),('Dm',2),('Bb',2),('F',1),('C',1),('Gm',1),('Csus4',2),('C',1),('F',4),('C',2),('F',1),('Bb',1),('C',3),('F',1),('C',1),('F',1),('Bb',1),('F',1),('C',2),('Dm',2),('Gm',2),('F',1),('Gm',1),('C',1),('Csus4',2),('C7',1),('F',2)],4,76,2,3),
 'julekvad':('G4:1 G4:2 G4:1 B4:2 C5:1 D5:2 E5:1 D5:2 G4:1 G4:2 G4:1 B4:2 C5:1 D5:2 E5:1 D5:2 D5:1 D5:2 E5:1 D5:2 C5:1 B4:3 G4:2 G4:1 A4:2 A4:1 B4:2 A4:1 G4:2 A4:1 B4:2 B4:1 D5:2 E5:1 D5:2 C5:1 B4:3 G4:2 G4:1 A4:2 A4:1 B4:2 A4:1 G4:2 A4:1 B4:3 E4:2 E4:1 F#4:2 F#4:1 G4:3 D5:3 B4:2 B4:1 A4:2 A4:1 G4:5',
  [('G',1),('G',3),('G',2),('C',1),('G',2),('C',1),('G',3),('G',3),('G',2),('Am',1),('G',2),('C',1),('G',2),('D7',1),('G',2),('C',1),('G',2),('Am',1),('Em',3),('C',3),('D',3),('G',2),('D',1),('Em',2),('D',1),('G',3),('G',2),('C',1),('G',2),('Am',1),('Em',3),('C',3),('D',3),('G',2),('D',1),('C',2),('D7',1),('G',3),('C',3),('D',3),('Em',3),('Bm',3),('G',3),('D7',3),('G',5)],3,120,1,4)}
for navn,(mel,ch,takt,bpm,opptakt,runder,*kl) in SANGER.items():lag(navn,q(mel),ch,takt,bpm,runder,opptakt,bool(kl and kl[0]))
