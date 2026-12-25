import sys;sys.path.insert(0,'.');from lib import *
which=sys.argv[1:]
def studio(st=1):
    s=reset();world(st,rot=1.2);area((-3,-3,4),(0,0,0),2.2,70,(1,.93,.84));look(bpy.context.collection.objects[-1],(0,0,0));area((3.5,-1,2.2),(0,0,0),1.6,40,(1,.8,.6));look(bpy.context.collection.objects[-1],(0,0,0));area((0,3,3),(0,0,0),2,60,(.85,.92,1));look(bpy.context.collection.objects[-1],(0,0,.2));return s
if 'baubles' in which:
    for n,c,ro,me,sp in[('red',(.62,.008,.014),.05,.9,0),('gold',(.95,.58,.2),.17,1,0),('pearl',(.86,.8,.74),.34,.25,0),('green',(.012,.17,.085),.07,.85,0)]:
        studio();m=mat('m',c,ro,me,coat=1);b=bauble(m,.5,(0,0,-.06));cam((0,-5,.35),(0,0,.02),92);shoot(f'o/b-{n}.png',480,560,128,True)
if 'tag' in which:
    s=studio(.7);k=mat('kraft',(.66,.47,.29),.85,bump=(60,.12,6,(1,1,1)),var=(30,(.60,.41,.24),(1,1,1)))
    import bmesh;w,h=1.6,1.04;c=.2;P=[(-w/2+.05,-h/2),(w/2-.05,-h/2),(w/2,-h/2+.05),(w/2,h/2-.05),(w/2-.05,h/2),(-w/2+.05,h/2),(-w/2-.22,h/2-.3),(-w/2-.22,-h/2+.3)]
    o=ob('tag',[(x,y,0) for x,y in P],[tuple(range(8))],k);so=o.modifiers.new('s','SOLIDIFY');so.thickness=.012
    g=mat('gold',(.83,.55,.2),.25,1);t=[(-w/2-.08+.062*math.cos(a),.062*math.sin(a),.012) for a in[i/40*math.tau for i in range(40)]];tube(t,.018,g,cyc=True);dk=mat('dk',(.02,.015,.01),1);d=lathe([(.0001,.008),(.05,.008)],dk);d.location=(-w/2-.08,0,0)
    tw=mat('twine',(.6,.02,.02),.9,bump=(80,.6,2,(1,1,1)),var=(60,(.85,.8,.75),(1,1,1)));import math as M
    for sg in(-1,1):tube([(-w/2-.08-x*.62,sg*(.0+.2*M.sin(x*M.pi*.55))+.015*M.sin(x*9),.03+.05*M.sin(x*3)) for x in[i/40 for i in range(41)]],.0135,tw)
    cam((-.12,0,6),(-.12,0,0),50,ortho=2.35);shoot('o/tag.png',1000,560,96,True)
if 'gnome' in which:
    s=studio(.62);gnome()
    cam((.0,-7.2,1.75),(.05,0,1.1),75);shoot('o/gnome.png',620,760,128,True)
