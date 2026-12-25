import sys;sys.path.insert(0,'.');from lib import *
import numpy as np
mode,views=sys.argv[1],sys.argv[2:];night=mode=='natt'
reset();world(.16 if night else .55,'night' if night else 'dag',rot=1.0);s=bpy.context.scene
def floor():
    m=bpy.data.materials.new('floor');m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links;b=n['Principled BSDF'];tc=n.new('ShaderNodeTexCoord')
    br=n.new('ShaderNodeTexBrick');br.inputs['Scale'].default_value=1;br.inputs['Brick Width'].default_value=5.2;br.inputs['Row Height'].default_value=.52;br.inputs['Mortar Size'].default_value=.006;br.offset=.37;br.inputs['Color1'].default_value=(.235,.125,.058,1);br.inputs['Color2'].default_value=(.15,.076,.036,1);br.inputs['Mortar'].default_value=(.012,.007,.004,1)
    mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(.6,9,1);nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=2.2;nz.inputs['Detail'].default_value=9;nz.inputs['Distortion'].default_value=.6
    mx=n.new('ShaderNodeMix');mx.data_type='RGBA';mx.blend_type='MULTIPLY';mx.inputs[0].default_value=.85;rp=n.new('ShaderNodeMapRange');rp.inputs[1].default_value=.3;rp.inputs[2].default_value=.7;rp.inputs[3].default_value=.45;rp.inputs[4].default_value=1.25
    l.new(tc.outputs['Object'],br.inputs[0]);l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],nz.inputs[0]);l.new(nz.outputs[0],rp.inputs[0]);l.new(br.outputs[0],mx.inputs[6]);l.new(rp.outputs[0],mx.inputs[7]);l.new(mx.outputs[2],b.inputs['Base Color'])
    b.inputs['Roughness'].default_value=.36;bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.18;bp.inputs['Distance'].default_value=.02;l.new(rp.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    ob('floor',[(-14,-9,0),(14,-9,0),(14,8,0),(-14,8,0)],[(0,1,2,3)],m)
floor()
wall=mat('wall',(.62,.57,.5) if not night else (.36,.28,.2),.8);Y=6.5
def bx(x0,x1,y0,y1,z0,z1,m):return ob('bx',[(x,y,z) for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)],m)
wx0,wx1,wz0,wz1=-5.6,-1.5,1.7,6.6
for q in[(-14,wx0,0,10),(wx1,14,0,10),(wx0,wx1,0,wz0),(wx0,wx1,wz1,10)]:bx(q[0],q[1],Y,Y+.4,q[2],q[3],wall)
wt=mat('trim',(.85,.83,.79),.35);bx(-14,14,Y-.06,Y,0,.5,wt)
for x in(wx0,(wx0+wx1)/2,wx1):bx(x-.09,x+.09,Y-.08,Y+.2,wz0,wz1,wt)
for z in(wz0,(wz0*2+wz1)/3,(wz0+wz1*2)/3,wz1):bx(wx0,wx1,Y-.07,Y+.2,z-.08,z+.08,wt)
bx(wx0-.3,wx1+.3,Y-.5,Y+.1,wz0-.2,wz0-.05,wt)
# snølandskap utenfor vinduet
W,H=600,480;yy,xx=np.mgrid[0:H,0:W];t=yy/H;c0,c1=(np.array([.03,.06,.17]),np.array([.10,.17,.38])) if night else(np.array([.42,.62,.92]),np.array([.95,.90,.86]))
im=np.zeros((H,W,4),'f');im[...,:3]=c1*(1-t[...,None])+c0*t[...,None];im[...,3]=1;rs=np.random.RandomState(2)
for d in range(3):
    for _ in range(26):
        cx=rs.randint(0,W);h=rs.randint(120,230)*(1-.18*(2-d));b0=60+18*(2-d);mk=(yy>b0)&(yy<b0+h)&(abs(xx-cx)<(b0+h-yy)*.24*(1+.25*np.sin(yy*.32)));col=np.array([.35,.45,.55])*(1-.33*d)+np.array([.02,.06,.05])*d*.5;im[mk,:3]=col*(.16 if night else 1)
g=yy<70+10*np.sin(xx/60);im[g,:3]=(.12,.17,.33) if night else(.95,.96,1)
if night:
    for x in(430,452):im[78:92,x:x+13,:3]=(6,3,1)
tx=bpy.data.images.new('ute',W,H,float_buffer=True);tx.colorspace_settings.name='Linear Rec.709';tx.pixels.foreach_set(im.ravel());tx.pack()
m=bpy.data.materials.new('ute');m.use_nodes=True;n=m.node_tree.nodes;n.clear();e=n.new('ShaderNodeEmission');e.inputs[1].default_value=.9 if night else 3.2;ti=n.new('ShaderNodeTexImage');ti.image=tx;uo=n.new('ShaderNodeOutputMaterial');m.node_tree.links.new(ti.outputs[0],e.inputs[0]);m.node_tree.links.new(e.outputs[0],uo.inputs[0])
p=ob('ute',[(-10,10,-1),(3,10,-1),(3,10,9),(-10,10,9)],[(0,1,2,3)],m);uv=p.data.uv_layers.new();[setattr(uv.data[i],'uv',q) for i,q in enumerate([(0,0),(1,0),(1,1),(0,1)])]
# treet bak
nm=needles();tw=twigs(*nm);O=[mat('r',(.62,.008,.014),.05,.9,coat=1),mat('g',(.95,.58,.2),.16,1,coat=.6),mat('p',(.86,.8,.74),.32,.3,coat=1),mat('gr',(.012,.17,.085),.07,.85,coat=1)]
T=Vector((3.1,4.2,0));bu=mat('bulb',(1,.75,.4),.3,emit=(1,.58,.22),es=60 if night else 26);HH=6.4
for i in range(1050):
    t=i/1050;z=.7+t*HH;r=2.15*(1-t)**.85+.06;a=i*2.399+R.uniform(-.2,.2);d=Vector((math.cos(a),math.sin(a),-.28));x=d.normalized();up=Vector((0,0,1));zz=(up-x*up.dot(x)).normalized();y=zz.cross(x);sc=min(1.25,r*.75+.22);inst(tw[i%4],Matrix.Translation(T+Vector((math.cos(a)*max(0,r-sc*.95),math.sin(a)*max(0,r-sc*.95),z+R.uniform(-.1,.1))))@Matrix((x,y,zz)).transposed().to_4x4()@Matrix.Rotation(R.uniform(-.6,.6),4,'X')@Matrix.Scale(sc,4))
for i in range(330):
    t=(i/330)**1.15;r=2.15*(1-t)**.85+.1;a=i*2.399;sphere(.03,bu,T+Vector((math.cos(a)*r,math.sin(a)*r,.6+t*HH)),12)
for i in range(70):
    t=(i/70)**1.2;r=2.1*(1-t)**.85+.06;a=i*2.399+1;bauble(O[i%4],R.uniform(.11,.17),T+Vector((math.cos(a)*r,math.sin(a)*r,.5+t*HH)))
# esken i fokus
f0=set(bpy.data.objects);box(openA=138)
pl=[];r=random.Random(5)
for k in range(5000):
    q=r.uniform(.12,.19);p=(r.uniform(-.70+q,.70-q),r.uniform(-.5+q,.5-q),.76+r.uniform(-.12,.2))
    if all((Vector(p)-Vector(u)).length>(q+v)*.97 for u,v in pl):pl.append((p,q));bauble(O[len(pl)%4],q,p,(r.uniform(-1,1),r.uniform(-1,1),0))
    if len(pl)>=30:break
for i in range(8):inst(tw[i%4],Matrix.Translation((R.uniform(-.55,.55),.3,.74))@Euler((R.uniform(-.4,.4),-.95+R.uniform(-.3,.3),R.uniform(0,6))).to_matrix().to_4x4()@Matrix.Scale(.62,4))
E0=bpy.data.objects.new('box',None);bpy.context.collection.objects.link(E0)
bpy.context.view_layer.update()
for o in set(bpy.data.objects)-f0-{E0}:
    if not o.parent and not o.hide_render:o.parent=E0
E0.location=(1.55,0,0);E0.rotation_euler=(0,0,.24);E0.scale=(1.12,)*3
G=gnome();G.location=(3.42,.35,0);G.rotation_euler=(0,0,-.28);G.scale=(.86,)*3
for p,q,k in[((.15,-1.15),.26,0),((-.32,-.62),.19,1),((.62,-1.72),.17,2),((2.75,-1.05),.24,1),((3.35,-.75),.17,0),((2.3,-1.5),.15,3),((-1.2,-.2),.21,3),((4.1,.1),.2,2)]:bauble(O[k],q,(p[0],p[1],q),(R.uniform(.9,1.9),0,R.uniform(0,6)))
# granbar og lyslenke på gulvet
for i in range(26):
    a=R.uniform(-.5,.5);x=-3.4+i*.33;put=Matrix.Translation((x,-2.55-R.uniform(0,.35)+.10*abs(x-.8)*0,.07+R.uniform(0,.12)))@Euler((R.uniform(-.4,.4),R.uniform(-.15,.02),a+(0 if i%2 else math.pi))).to_matrix().to_4x4()@Matrix.Scale(R.uniform(.7,.95),4);inst(tw[i%4],put)
wire=mat('wire',(.02,.05,.025),.5);pts=[(-2.6+i*.075+.12*math.sin(i*.7),-1.05-.55*math.sin(i*.12)-.12*math.cos(i*.5),.02+.02*abs(math.sin(i*.9))) for i in range(64)]
tube(pts,.011,wire)
for i in range(1,64,4):q=pts[i];o=sphere(.034,bu,(q[0]+.03,q[1]+.02,.05),16);o.scale=(1,1,1.4)
if night:
    a=area((-1.5,-5,4.2),(0,0,0),1.6,190,(1,.78,.52));look(a,(1.8,0,.6));a=area((4.6,-4,2.6),(0,0,0),1.2,95,(1,.74,.5));look(a,(3.2,0,.8));a=area((5.5,1,4),(0,0,0),1.5,120,(1,.6,.3));look(a,(2,0,.5));a=area((-3.5,5.9,4),(0,0,0),3.2,70,(.35,.5,1));look(a,(0,-1,0))
else:
    a=area((-3.5,5.9,4.4),(0,0,0),4,620,(1,.97,.93));look(a,(1,-1,0));a=area((-3,-6,5),(0,0,0),4,420,(1,.96,.92));look(a,(1.5,0,.5))
s.view_settings.exposure=.15 if night else .1
if 'w' in views:cam((-.15,-7.6,1.75),(.55,0,1.28),40,fstop=.23,focus=(1.55,-.55,.6));shoot(f'o/hero-{mode}-w.png',1840,1086,56)
if 'p' in views:cam((1.35,-8.2,1.9),(1.75,0,1.95),44,fstop=.23,focus=(1.55,-.55,.6));bpy.context.scene.camera.data.sensor_fit='VERTICAL';bpy.context.scene.camera.data.lens=34;shoot(f'o/hero-{mode}-p.png',960,1530,56)
