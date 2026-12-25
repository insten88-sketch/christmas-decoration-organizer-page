# Medley av frie melodier: Jingle Bells (J. Pierpont, 1857), Deck the Halls (walisisk folketone), Så går vi rundt om en enebærbusk (folkemelodi)
# Bruk: python musikk.py; fluidsynth -ni -g .55 -R 1 -C 0 -r 44100 -F jul.wav FluidR3_GM.sf2 jul.mid; ffmpeg -i jul.wav -b:a 96k ../audio/jul.mp3
import mido,random
random.seed(3);TPB=480;BPM=176;ev=[];N={n:i for i,n in enumerate(['C','C#','D','Eb','E','F','F#','G','Ab','A','Bb','B'])}
def p(s):return N[s[:-1]]+12*(int(s[-1])+1)
def add(ch,note,t,d,v):ev.append((t,1,ch,note,v));ev.append((t+d*.96,0,ch,note,0))
def hv(v,j=7):return int(max(1,min(127,v+random.randint(-j,j))))
CH={'G':'G2 B3 D4 G4','C':'C3 C4 E4 G4','D':'D3 A3 D4 F#4','D7':'D3 C4 D4 F#4','A7':'A2 C#4 E4 G4','G7':'G2 B3 D4 F4','Am':'A2 C4 E4 A4','E7':'E3 B3 D4 G#4','F':'F2 A3 C4 F4','Em':'E3 B3 E4 G4','A':'A2 A3 C#4 E4'}
N['G#']=8
def comp(t,ch,beats,meter,lv):
    q=[p(x) for x in CH[ch].split()]
    if meter==4:
        for b in range(0,beats,2):
            add(3,q[0]+(7 if b%4==2 and ch!='D7' else 0),t+b,.9,hv(72*lv))
            for x in q[1:]:add(2,x,t+b+1,.45,hv(52*lv))
        for x in q[1:]:add(4,x,t,beats,int(34*lv))
    else:
        add(3,q[0],t,1.4,hv(72*lv))
        for b in(1,2):
            for x in q[1:]:add(2,x,t+b,.45,hv(50*lv))
        for x in q[1:]:add(4,x,t,beats,int(34*lv))
def bells(t,beats,v=46):
    for b in range(beats*2):add(9,83,t+b/2,.3,hv(v if b%2==0 else int(v*.6)))
def mel(t,notes,lead,octv=0,v=96,harm=None):
    for n,d in notes:
        if n!='r':
            x=p(n)+octv
            for c,dv,o in lead:add(c,x+o,t,d,hv(int(v*dv),4))
        t+=d
    return t
L1=[(0,1,12),(1,.55,0)];L2=[(0,.75,12),(6,.8,0),(1,.4,0)];L3=[(7,.85,0),(0,.8,12)]
def song(t,m,chords,meter,lead,lv=1,v=96):
    s=t
    for c,b in chords:comp(t,c,b,meter,lv);t+=b
    e=mel(s,m,lead,v=v);bells(s,int(t-s));assert abs(e-t)<.01,(e-s,t-s);return t
q=lambda s:[(a,float(b)) for a,b in(x.split(':') for x in s.split())]
JB=q('B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 B4:1 A4:1 A4:1 B4:1 A4:2 D5:2 B4:1 B4:1 B4:2 B4:1 B4:1 B4:2 B4:1 D5:1 G4:1.5 A4:.5 B4:4 C5:1 C5:1 C5:1.5 C5:.5 C5:1 B4:1 B4:1 B4:.5 B4:.5 D5:1 D5:1 C5:1 A4:1 G4:4')
JBc=[('G',4),('G',4),('G',4),('G',4),('C',4),('G',4),('A7',4),('D7',4),('G',4),('G',4),('G',4),('G',4),('C',4),('G',4),('D7',4),('G',4)]
JV=q('D4:1 B4:1 A4:1 G4:1 D4:3 D4:.5 D4:.5 D4:1 B4:1 A4:1 G4:1 E4:4 E4:1 C5:1 B4:1 A4:1 F#4:4 D5:1 D5:1 C5:1 A4:1 B4:4 D4:1 B4:1 A4:1 G4:1 D4:4 D4:1 B4:1 A4:1 G4:1 E4:3 E4:1 E4:1 C5:1 B4:1 A4:1 D5:1 D5:1 D5:1 D5:1 E5:1 D5:1 C5:1 A4:1 G4:2 D5:2')
JVc=[('G',4),('G',4),('G',4),('C',4),('Am',4),('D7',4),('D7',4),('G',4),('G',4),('G',4),('G',4),('C',4),('Am',4),('D7',4),('D7',4),('G',4)]
DA='D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 A4:.5 B4:.5 C5:.5 A4:.5 B4:1.5 A4:.5 G4:1 F#4:1 G4:2 '
DB='A4:1.5 B4:.5 C5:1 A4:1 B4:1.5 C5:.5 D5:1 A4:1 B4:.5 C#5:.5 D5:1 E5:.5 F#5:.5 G5:1 F#5:1 E5:1 D5:2 '
DC='D5:1.5 C5:.5 B4:1 A4:1 G4:1 A4:1 B4:1 G4:1 E5:.5 E5:.5 E5:.5 E5:.5 D5:1.5 C5:.5 B4:1 A4:1 G4:2'
DH=q(DA+DA+DB+DC);Dg=[('G',4),('G',4),('D7',2),('G',2),('D7',2),('G',2)]
DHc=Dg+Dg+[('D7',4),('G',4),('A7',2),('D',2),('A7',2),('D',2)]+[('G',4),('G',4),('C',2),('G',2),('D7',2),('G',2)]
EB=q('G4:1 G4:1 G4:1 G4:1 B4:1 D5:1 D5:1 B4:1 G4:1 G4:1.5 r:1.5 A4:1 A4:1 A4:1 A4:1 F#4:1 E4:1 F#4:1 E4:1 D4:1 D4:1.5 r:1.5 G4:1 G4:1 G4:1 G4:1 B4:1 D5:1 D5:1 B4:1 G4:1 G4:1.5 r:1.5 A4:1.5 A4:.5 A4:1 D4:1 E4:1 F#4:1 G4:2 r:1 G4:1.5 r:1.5')
EBc=[('G',3)]*4+[('D7',3)]*4+[('G',3)]*4+[('D7',3)]*2+[('G',3)]*2
t=0;bells(0,4);comp(0,'G',4,4,.7);t=4
t=song(t,JV,JVc,4,L1,.85,88);t=song(t,JB,JBc,4,L2,1,98)
t=song(t,EB,EBc,3,L3,.8,88)
t=song(t,DH,DHc,4,L1,.9,92);t=song(t,DH,DHc,4,L2,1,96)
t=song(t,JB,JBc,4,L3,.95,94)
print('takter',t,'sek',t*60/BPM)
m=mido.MidiFile(ticks_per_beat=TPB);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=mido.bpm2tempo(BPM)))
# 0 glockenspiel, 1 celesta, 2 pizzicato, 3 kontrabass pizz, 4 strykere, 6 fløyte, 7 spilledåse
for c,pr,vol,pan in[(0,9,70,74),(1,8,84,54),(2,45,78,40),(3,32,88,64),(4,48,58,84),(6,73,66,58),(7,10,96,64)]:
    tr.append(mido.Message('program_change',channel=c,program=pr));tr.append(mido.Message('control_change',channel=c,control=7,value=vol));tr.append(mido.Message('control_change',channel=c,control=10,value=pan));tr.append(mido.Message('control_change',channel=c,control=91,value=80))
tr.append(mido.Message('control_change',channel=9,control=7,value=64));tr.append(mido.Message('control_change',channel=9,control=91,value=90))
last=0
for a,on,c,n,v in sorted(ev,key=lambda e:(e[0],e[1])):
    k=round(a*TPB);tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=n,velocity=v,time=k-last));last=k
m.save('jul.mid');open('len','w').write(str(t*60/BPM))
