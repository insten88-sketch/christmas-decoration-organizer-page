import sys;sys.path.insert(0,'.');from lib import *
which=sys.argv[1:]
def orn():
    return[mat('r',(.62,.008,.014),.05,.9,coat=1),mat('g',(.95,.58,.2),.16,1,coat=.6),mat('p',(.86,.8,.74),.32,.3,coat=1),mat('rm',(.33,.006,.01),.42,.35)]
def put(tw,p,ax,up,s,roll):
    x=ax.normalized();z=(up-x*up.dot(x)).normalized();y=z.cross(x);M=Matrix((x,y,z)).transposed().to_4x4();inst(R.choice(tw),Matrix.Translation(p)@M@Matrix.Rotation(roll,4,'X')@Matrix.Scale(s,4))
def bulbs(ps,s=.022):
    e=mat('bulb',(1,.75,.4),.3,emit=(1,.62,.25),es=26)
    for p in ps:o=sphere(s,e,p,16);o.scale=(1,1,1.5)
def lights():
    world(.8,rot=.6);a=area((-3,-5,4),(0,0,0),2.5,210,(1,.94,.86));look(a,(0,0,0));a=area((4,-3,1),(0,0,0),1.5,80,(1,.75,.5));look(a,(0,0,0));a=area((0,3,3),(0,0,0),3,120,(.8,.9,1));look(a,(0,0,0))
if 'wreath' in which:
    reset();lights();tw=twigs(*needles());O=orn();Rr=1.55
    for i in range(190):
        a=i/190*math.tau+R.uniform(-.03,.03);c=Vector((math.cos(a),0,math.sin(a)));t=Vector((-math.sin(a),0,math.cos(a)));side=[-1,0,1][i%3];r=Rr+side*.10+R.uniform(-.04,.04)
        put(tw,c*r+Vector((0,R.uniform(-.13,.12),0)),t*1+c*(side*.62+R.uniform(-.16,.16))+Vector((0,R.uniform(-.45,.1),0)),Vector((0,-1,0)),R.uniform(.46,.66),R.uniform(-.5,.5))
    for i in range(19):
        a=i/19*math.tau+.1+R.uniform(-.06,.06);r=Rr+R.uniform(-.13,.13);m=O[[0,1,0,2,3,1][i%6]];s=R.uniform(.1,.2);b=bauble(m,s,(r*math.cos(a),-.36-R.uniform(0,.06),r*math.sin(a)),(R.uniform(-.6,.6),R.uniform(-2,2),0))
    ber=mat('ber',(.5,.006,.008),.18,coat=1)
    for i in range(15):
        a=i/15*math.tau+.3;r=Rr+R.uniform(-.2,.2)
        for j in range(4):sphere(R.uniform(.032,.042),ber,(r*math.cos(a)+R.uniform(-.07,.07),-.36+R.uniform(-.05,.05),r*math.sin(a)+R.uniform(-.07,.07)),20)
    bulbs([((Rr+R.uniform(-.28,.28))*math.cos(a),-.33,(Rr+R.uniform(-.28,.28))*math.sin(a)) for a in[i/34*math.tau+R.uniform(-.05,.05) for i in range(34)]])
    cam((0,-12,0),(0,0,0),50,ortho=4.5);shoot('o/wreath.png',1100,1100,96,True)
if 'garland' in which:
    reset();lights();tw=twigs(*needles());O=orn();W=4.2
    f=lambda x:-.34*(1-abs((x/W*3+1)%2-1)**2.2) # tre buer
    for i in range(250):
        x=-W+2*W*i/249;p=Vector((x,R.uniform(-.1,.1),f(x)+R.uniform(-.05,.05)));sl=(f(x+.05)-f(x-.05))/.1;side=[-1,0,1][i%3]
        put(tw,p,Vector((1,R.uniform(-.4,.1),sl+side*.55+R.uniform(-.2,.2)))*(1 if i%2 else 1),Vector((0,-1,0)),R.uniform(.46,.64),R.uniform(-.5,.5))
    for i in range(20):
        x=-W+.2+(2*W-.4)*i/19;b=bauble(O[[0,1,2,3][i%4]],R.uniform(.085,.15),(x,-.34,f(x)+R.uniform(-.14,.1)),(R.uniform(-.4,.4),R.uniform(-1,1),0))
    bulbs([(-W+2*W*i/44,-.32,f(-W+2*W*i/44)+R.uniform(-.2,.2)) for i in range(45)])
    cam((0,-12,-.1),(0,0,-.1),50,ortho=8.1);shoot('o/garland.png',2000,360,96,True)
