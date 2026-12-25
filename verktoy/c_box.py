import sys;sys.path.insert(0,'.');from lib import *
which=sys.argv[1:]
def L(st=.8):
    reset();world(st*.62,rot=1.0);a=area((-3,-4,4.5),(0,0,0),2.4,105,(1,.93,.84));look(a,(0,0,.4));a=area((3.6,-1.5,2),(0,0,0),1.5,80,(1,.78,.56));look(a,(0,0,.4))
def fill(n=30,z=.74,seed=3):
    r=random.Random(seed);O=[mat('r',(.62,.008,.014),.05,.9,coat=1),mat('g',(.95,.58,.2),.16,1,coat=.6),mat('p',(.86,.8,.74),.32,.3,coat=1),mat('gr',(.012,.17,.085),.07,.85,coat=1)]
    pl=[]
    for k in range(4000):
        s=r.uniform(.11,.19);p=(r.uniform(-.70+s,.70-s),r.uniform(-.5+s,.5-s),z+r.uniform(-.1,.2))
        if all((Vector(p)-Vector(q)).length>(s+t)*.97 for q,t in pl):
            pl.append((p,s));bauble(O[len(pl)%4],s,p,(r.uniform(-1,1),r.uniform(-1,1),0))
        if len(pl)>=n:break
if 'closed' in which:
    L();box();cam((0,-6.4,1.75),(0,0,.5),88);shoot('o/box.png',640,560,96,True)
if 'open' in which:
    L();box(openA=138);fill();tw=twigs(*needles())
    for i in range(9):inst(tw[i%4],Matrix.Translation((R.uniform(-.5,.5),.2,.72))@Euler((R.uniform(-.4,.4),-.9+R.uniform(-.3,.3),R.uniform(0,6))).to_matrix().to_4x4()@Matrix.Scale(.6,4))
    cam((0,-6.6,2.9),(0,0,.62),70);shoot('o/boxopen.png',900,760,96,True)
if 'seq' in which:
    N=14
    for i in range(N):
        t=i/(N-1);t=t*t*(3-2*t);L();box(openA=(None if i==0 else 2+t*136),tape=True)
        if i>1:fill(26,.68)
        if i:
            l=bpy.data.lights.new('p','POINT');l.energy=26*t;l.color=(1,.72,.36);l.shadow_soft_size=.3;o=bpy.data.objects.new('p',l);bpy.context.collection.objects.link(o);o.location=(0,0,.95)
        cam((0,-6.6,2.9),(0,0,.72),66);shoot(f'o/seq{i:02d}.png',420,400,40,True)
