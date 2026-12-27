# Jukeboksen: tre tradisjonelle julesanger med frie melodier, arrangert som spilledåse, celesta og strykere.
# Glade jul (Franz Xaver Gruber, 1818), Jeg er så glad hver julekveld (Peder Knudsen, 1859), Deilig er jorden (schlesisk folketone, 1842).
# Bruk: python julesongar.py  (lager <navn>.mid), deretter for hver fil:
#   fluidsynth -ni -g .55 -R 1 -C 0 -r 44100 -F x.wav /usr/share/sounds/sf2/FluidR3_GM.sf2 x.mid
#   ffmpeg -i x.wav -af "afade=t=out:st=<lengde-3>:d=3" -b:a 96k ../audio/<navn>.mp3
import mido,random
random.seed(7);TPB=480
N={n:i for i,n in enumerate(['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'])}
N.update({'Db':1,'D#':3,'Gb':6,'G#':8,'A#':10,'Cb':11,'E#':5,'Fb':4,'B#':0})
def p(s):return N[s[:-1]]+12*(int(s[-1])+1)
q=lambda s:[(a,float(b)) for a,b in(x.split(':') for x in s.split())]
def hv(v,j=6):return int(max(1,min(127,v+random.randint(-j,j))))
def akkord(navn):
    # rot i bassen (oktav 2-3) og tre eller fire toner rundt midtre C
    r=navn[:2] if len(navn)>1 and navn[1] in '#b' else navn[:1];k=navn[len(r):]
    iv={'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'maj7':[0,4,7,11],'dim':[0,3,6],'sus4':[0,5,7],'6':[0,4,7,9]}[k]
    b=N[r]+36
    if b<40:b+=12
    topp=sorted(((N[r]+i-60)%12)+60 for i in iv)
    return b,[x if x>=55 else x+12 for x in topp]

def lag(navn,mel,ch,takt,bpm,runder=2,opptakt=0):
    ev=[]
    def add(c,n,t,d,v):ev.append((t,1,c,n,v));ev.append((t+d*.96,0,c,n,0))
    def komp(t,c,slag,lv):
        b,tn=akkord(c)
        for x in tn:add(4,x,t,slag,int(30*lv))          # strykere holder akkorden
        if takt==6:                                     # 6/8: vuggende brutte akkorder i åttendeler
            mønster=[b,tn[0],tn[1],tn[-1],tn[1],tn[0]];k=0
            while k<slag-.01:add(2 if k else 3,mønster[int(k*2)%6] if k else b,t+k,.5 if k else min(1.4,slag),hv(58*lv if k else 70*lv));k+=.5
        else:
            add(3,b,t,min(slag,1.8),hv(70*lv))
            k=1
            while k<slag-.01:
                for x in tn:add(2,x,t+k,.45,hv(44*lv))
                k+=1
    def melodi(t,lead,lv):
        for n,d in mel:
            if n!='r':
                for c,dv,o in lead:add(c,p(n)+o,t,d,hv(int(96*dv*lv),4))
            t+=d
        return t
    L1=[(7,.85,12),(1,.55,0)];L2=[(6,.8,0),(4,.35,12),(1,.4,12)]   # spilledåse+celesta, så fløyte med strykere
    lengde=sum(d for _,d in mel);assert abs(lengde-sum(b for _,b in ch))<.01,(navn,lengde,sum(b for _,b in ch))
    t=0
    b,tn=akkord(ch[-1][0] if opptakt else ch[0][0])                # kort innledning: grunnakkord i spilledåsen
    slag=3 if takt in(3,6) else 4
    for i,x in enumerate(tn+[tn[0]+12]):add(7,x+12,t+i*.5,1.5,hv(60))
    t=slag
    for r in range(runder):
        lv=.85 if r==0 else 1
        s=t
        for c,bb in ch:komp(t,c,bb,lv);t+=bb
        melodi(s,L1 if r%2==0 else L2,lv)
    b,tn=akkord(ch[-1][0])
    for x in tn:add(4,x,t,slag*2,30)
    add(3,b,t,slag*2,64);add(7,tn[0]+24,t,slag*2,70)
    t+=slag*2
    m=mido.MidiFile(ticks_per_beat=TPB);tr=mido.MidiTrack();m.tracks.append(tr)
    tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(bpm)))
    # 1 celesta, 2 pizzicato, 3 kontrabass pizz, 4 strykere, 6 fløyte, 7 spilledåse
    for c,pr,vol,pan in[(1,8,78,54),(2,45,70,40),(3,32,84,64),(4,48,56,84),(6,73,70,58),(7,10,96,64)]:
        tr.append(mido.Message('program_change',channel=c,program=pr));tr.append(mido.Message('control_change',channel=c,control=7,value=vol))
        tr.append(mido.Message('control_change',channel=c,control=10,value=pan));tr.append(mido.Message('control_change',channel=c,control=91,value=85))
    last=0
    for a,on,c,n,v in sorted(ev,key=lambda e:(e[0],e[1])):
        k=round(a*TPB);tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=n,velocity=v,time=k-last));last=k
    m.save(navn+'.mid');print(navn,'sekunder',round(t*60/bpm,1))

# Notene er kontrollert mot Norsk salmebok 2013 (nr. 47 og 48) og minst to andre utgaver; «Jeg er så glad» mot tre utgaver som er samstemte.
# (melodi, akkorder, takt, tempo i fjerdedeler per minutt, opptakt, runder)
SANGER={
 'glade-jul':('F4:.75 G4:.25 F4:.5 D4:1.5 F4:.75 G4:.25 F4:.5 D4:1.5 C5:1 C5:.5 A4:1 A4:.5 Bb4:1 Bb4:.5 F4:1.5 G4:1 G4:.5 Bb4:.75 A4:.25 G4:.5 F4:.75 G4:.25 F4:.5 D4:1.5 G4:1 G4:.5 Bb4:.75 A4:.25 G4:.5 F4:.75 G4:.25 F4:.5 D4:1.5 C5:.75 C5:.25 C5:.5 Eb5:.5 C5:.5 A4:.5 Bb4:1.5 D5:1.5 Bb4:.75 F4:.25 D4:.5 F4:.75 Eb4:.25 C4:.5 Bb3:3',
  [('Bb',3),('Bb',3),('F7',3),('Bb',3),('Eb',3),('Bb',3),('Eb',3),('Bb',3),('F7',3),('Bb',3),('Bb',1.5),('F7',1.5),('Bb',3)],6,72,0,3),
 'jeg-er-sa-glad':('D4:.5 G4:1 G4:.5 B4:.75 A4:.25 G4:.5 F#4:1 G4:.5 A4:1 D4:.5 A4:1 B4:.5 C5:.75 B4:.25 A4:.5 B4:2 r:.5 D4:.5 G4:1 G4:.5 B4:.75 A4:.25 G4:.5 F#4:1 E4:.5 C5:1 A4:.5 G4:1 G4:.5 F#4:.75 E4:.25 F#4:.5 G4:2.5',
  [('D7',.5),('G',3),('D7',3),('D7',3),('G',2.5),('D7',.5),('G',3),('D7',1),('Am',2),('G',1.5),('D7',1.5),('G',2.5)],6,80,1,3),
 'deilig-er-jorden':('D4:2 D4:1 D4:1 E4:1 C#4:1 D4:2 F#4:1 F#4:1 F#4:1 F#4:1 G4:1 E4:1 F#4:2 A4:2 D5:1 B4:1 A4:2 G4:1 F#4:1 G4:2 F#4:2 E4:4 A4:2 B4:1 A4:1 A4:1 F#4:1 G4:2 G4:2 A4:1 G4:1 G4:1 E4:1 F#4:1 F#4:1 F#4:1 F#4:1 A4:1 G4:1 F#4:2 E4:2 D4:4',
  [('D',2),('Bm',2),('Em',1),('A7',1),('D',2),('D',2),('Bm',2),('Em',1),('A7',1),('D',2),('D',2),('G',2),('D',2),('A7',1),('D',1),('Em',1),('A7',1),('D',2),('A',4),('F#m',2),('Bm',2),('B7',2),('Em',2),('A7',4),('A7',2),('D',2),('Bm',2),('D',1),('Em',1),('D',2),('A7',2),('D',4)],4,92,0,2)}
for navn,(mel,ch,takt,bpm,opptakt,runder) in SANGER.items():lag(navn,q(mel),ch,takt,bpm,runder,opptakt)
