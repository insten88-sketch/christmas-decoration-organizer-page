import bpy,math,random,os,sys
from mathutils import Vector,Matrix,Euler,noise
R=random.Random(7)
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene;s.render.engine='CYCLES';c=s.cycles
    c.device='CPU';c.use_denoising=True
    try:c.denoiser='OPENIMAGEDENOISE'
    except Exception as e:print(e)
    c.max_bounces=8;c.transparent_max_bounces=8;c.use_adaptive_sampling=True;c.adaptive_threshold=.03;c.caustics_reflective=False;c.caustics_refractive=False
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
    return s
def world(strength=.6,name='interior.exr',rot=0,col=None):
    w=bpy.data.worlds.new('w');bpy.context.scene.world=w;w.use_nodes=True;n=w.node_tree.nodes;l=w.node_tree.links
    bg=n.get('Background') or n.new('ShaderNodeBackground');out=n.get('World Output') or n.new('ShaderNodeOutputWorld');l.new(bg.outputs[0],out.inputs[0])
    if col:bg.inputs[0].default_value=(*col,1)
    else:
        p=None
        for d,_,f in os.walk(os.path.dirname(bpy.__file__)):
            if name in f and 'world' in d:p=os.path.join(d,name)
        if p:
            t=n.new('ShaderNodeTexEnvironment');t.image=bpy.data.images.load(p);m=n.new('ShaderNodeMapping');c=n.new('ShaderNodeTexCoord');m.inputs['Rotation'].default_value[2]=rot
            l.new(c.outputs['Generated'],m.inputs[0]);l.new(m.outputs[0],t.inputs[0]);l.new(t.outputs[0],bg.inputs[0])
        else:
            t=n.new('ShaderNodeTexEnvironment');t.image=envimg(name=='night');m=n.new('ShaderNodeMapping');c=n.new('ShaderNodeTexCoord');m.inputs['Rotation'].default_value[2]=rot
            l.new(c.outputs['Generated'],m.inputs[0]);l.new(m.outputs[0],t.inputs[0]);l.new(t.outputs[0],bg.inputs[0])
    bg.inputs[1].default_value=strength
def envimg(night=False):
    import numpy as np
    W,H=1024,512;rs=np.random.RandomState(4);im=np.zeros((H,W,4),'f');im[...,3]=1;y=np.linspace(0,1,H)[:,None] # y=0 er gulv
    base=np.array([.10,.055,.03]) if night else np.array([.55,.48,.42]);fl=np.array([.05,.025,.012]) if night else np.array([.26,.16,.09])
    im[...,:3]=np.where(y[...,None]<.46,fl,base*(.6+.6*y[...,None]))
    def rect(x0,x1,y0,y1,c):im[int(y0*H):int(y1*H),int(x0*W):int(x1*W),:3]=c
    for wx in(.10,.56):
        c=(.25,.4,.9) if night else (9,10,11.5)
        for i in range(2):
            for k in range(3):rect(wx+i*.062,wx+i*.062+.055,.52+k*.085,.52+k*.085+.074,c)
    rect(.36,.44,.84,.9,(9,5.5,2.6));rect(.80,.9,.5,.62,(2.6,1.2,.45))
    for _ in range(230):
        t=rs.rand();x=.29+(rs.rand()-.5)*.13*(1-t)*2;yy=.40+t*.36;px,py=int(x*W),int(yy*H);im[py-1:py+2,px-1:px+2,:3]=(26,13,4.5) if night else (15,8,3)
    m=bpy.data.images.new('env',W,H,float_buffer=True,alpha=True);m.colorspace_settings.name='Linear Rec.709';m.pixels.foreach_set(im.ravel());m.pack();return m
def mat(name,color=(1,1,1),rough=.5,metal=0,coat=0,sheen=0,sss=0,emit=None,es=0,bump=None,var=None,trans=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;t=m.node_tree;n=t.nodes;l=t.links;b=n.get('Principled BSDF')
    b.inputs['Base Color'].default_value=(*color,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    b.inputs['Coat Weight'].default_value=coat;b.inputs['Coat Roughness'].default_value=.03;b.inputs['Sheen Weight'].default_value=sheen;b.inputs['Subsurface Weight'].default_value=sss;b.inputs['Subsurface Radius'].default_value=(.1,.04,.02);b.inputs['Transmission Weight'].default_value=trans
    if emit:b.inputs['Emission Color'].default_value=(*emit,1);b.inputs['Emission Strength'].default_value=es
    tc=n.new('ShaderNodeTexCoord')
    if bump:
        sc,st,det,stretch=bump;mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=sc;nz.inputs['Detail'].default_value=det;bp=n.new('ShaderNodeBump');bp.inputs['Strength'].default_value=st;bp.inputs['Distance'].default_value=.02
        l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],nz.inputs[0]);l.new(nz.outputs[0],bp.inputs['Height']);l.new(bp.outputs[0],b.inputs['Normal'])
    if var:
        sc,c2,stretch=var;mp=n.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch;nz=n.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=sc;nz.inputs['Detail'].default_value=6;mx=n.new('ShaderNodeMix');mx.data_type='RGBA'
        l.new(tc.outputs['Object'],mp.inputs[0]);l.new(mp.outputs[0],nz.inputs[0]);cr=n.new('ShaderNodeMapRange');cr.inputs[1].default_value=.35;cr.inputs[2].default_value=.65;l.new(nz.outputs[0],cr.inputs[0]);l.new(cr.outputs[0],mx.inputs[0])
        mx.inputs[6].default_value=(*color,1);mx.inputs[7].default_value=(*c2,1);l.new(mx.outputs[2],b.inputs['Base Color'])
    return m
def ob(name,verts,faces,m=None,smooth=False):
    me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces);me.update()
    if smooth:me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
    if m:me.materials.append(m)
    o=bpy.data.objects.new(name,me);bpy.context.collection.objects.link(o);return o
def inst(o,M):
    c=bpy.data.objects.new(o.name,o.data);bpy.context.collection.objects.link(c);c.matrix_world=M;return c
def sphere(r=1,m=None,loc=(0,0,0),seg=64):
    v=[];f=[];rg=seg//2
    for i in range(rg+1):
        a=math.pi*i/rg
        for j in range(seg):b=2*math.pi*j/seg;v.append((r*math.sin(a)*math.cos(b),r*math.sin(a)*math.sin(b),r*math.cos(a)))
    for i in range(rg):
        for j in range(seg):f.append((i*seg+j,(i+1)*seg+j,(i+1)*seg+(j+1)%seg,i*seg+(j+1)%seg))
    o=ob('s',v,f,m,True);o.location=loc;return o
def lathe(prof,m,seg=64):
    v=[];f=[];n=len(prof)
    for r,z in prof:
        for j in range(seg):b=2*math.pi*j/seg;v.append((r*math.cos(b),r*math.sin(b),z))
    for i in range(n-1):
        for j in range(seg):f.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    return ob('l',v,f,m,True)
def tube(pts,r,m,seg=10,cyc=False):
    cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';sp=cu.splines.new('POLY');sp.points.add(len(pts)-1)
    for p,q in zip(sp.points,pts):p.co=(*q,1)
    sp.use_cyclic_u=cyc;cu.bevel_depth=r;cu.bevel_resolution=3;cu.materials.append(m);o=bpy.data.objects.new('t',cu);bpy.context.collection.objects.link(o)
    sp.use_smooth=True;return o
_twigs=None
def twigs(m_needle,m_stem,n=4):
    """grankvister med ekte nåler, lengde 1 langs +X"""
    out=[]
    for k in range(n):
        v=[];f=[];mi=[]
        def needle(p,d,L,w):
            d=d.normalized();a=d.cross(Vector((0,0,1)));a=(a if a.length>.01 else Vector((1,0,0))).normalized();b=d.cross(a);i=len(v);c=Vector((0,0,-.12*L*R.random()))
            for t,s in((0,.6),(.35,1),(.75,.8)):
                q=p+d*L*t+c*t*t
                v.extend([q+a*w*s,q+b*w*s*.6,q-a*w*s,q-b*w*s*.6])
            v.append(p+d*L+c)
            for z in range(2):
                for j in range(4):f.append((i+z*4+j,i+z*4+(j+1)%4,i+z*4+4+(j+1)%4,i+z*4+4+j))
            for j in range(4):f.append((i+8+j,i+8+(j+1)%4,i+12))
        def stem(p0,p1,L0,cnt,w):
            ax=(p1-p0).normalized();s=ax.cross(Vector((0,0,1))).normalized();u=s.cross(ax)
            for z in range(cnt):
                t=z/cnt;ang=R.random()*math.tau;rad=(s*math.cos(ang)+u*(math.sin(ang)*.75+.12));taper=1-.35*t
                needle(p0.lerp(p1,t),ax*(.55+.5*R.random()+t*.4)+rad*(.75+.3*R.random()),L0*taper*(.75+.4*R.random()),w)
            i=len(v)
            for q,rr in((p0,.011),(p1,.004)):
                for j in range(5):an=j/5*math.tau;v.append(q+s*rr*math.cos(an)+u*rr*math.sin(an))
            for j in range(5):f.append((i+j,i+(j+1)%5,i+5+(j+1)%5,i+5+j));mi.append(len(f)-1)
        O=Vector((0,0,0));stem(O,Vector((1,0,.03)),.2,240,.0052)
        for z in range(5):
            t=.12+z*.15;sd=1 if z%2 else -1;L=.42*(1-t*.55);stem(Vector((t,0,.03*t)),Vector((t+L*.78,sd*L*.62,.03*t+R.uniform(-.03,.05))),.16,int(150*(1-t*.4)),.0046)
        o=ob('twig%d'%k,[tuple(x) for x in v],f,m_needle);o.data.materials.append(m_stem)
        for q in mi:o.data.polygons[q].material_index=1
        o.hide_render=True;out.append(o)
    return out
def needles():
    return mat('needle',(.012,.05,.018),.42,var=(9,(.035,.105,.03),(1,1,1)),sss=.04),mat('stem',(.12,.06,.03),.8)
def bauble(m,r=.3,loc=(0,0,0),rot=(0,0,0),gold=None,loop=True):
    gold=gold or bpy.data.materials.get('gold') or mat('gold',(.83,.55,.2),.22,1)
    e=bpy.data.objects.new('b',None);bpy.context.collection.objects.link(e);p=[sphere(r,m)]
    cap=lathe([(r*.001,r*1.16),(r*.13,r*1.16),(r*.17,r*1.13),(r*.18,r*1.02),(r*.2,r*.975)],gold,48);p.append(cap)
    if loop:
        q=[(r*.085*math.cos(a),0,r*1.24+r*.09*math.sin(a)) for a in [i/20*math.tau for i in range(20)]];p.append(tube(q,r*.016,gold,cyc=True))
    for o in p:o.parent=e
    e.location=loc;e.rotation_euler=rot;return e
def area(loc,rot,size,power,col=(1,1,1)):
    l=bpy.data.lights.new('a','AREA');l.size=size;l.energy=power;l.color=col;o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;return o
def look(o,t):o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(loc,tgt,lens=60,fstop=None,focus=None,ortho=None):
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;look(o,tgt);c.lens=lens
    if ortho:c.type='ORTHO';c.ortho_scale=ortho
    if fstop:c.dof.use_dof=True;c.dof.aperture_fstop=fstop;c.dof.focus_distance=(Vector(focus or tgt)-Vector(loc)).length
    bpy.context.scene.camera=o;return o
def shoot(path,w,h,smp=96,alpha=False):
    s=bpy.context.scene;s.render.resolution_x=w;s.render.resolution_y=h;s.render.resolution_percentage=int(os.environ.get('PCT','100'));s.cycles.samples=int(os.environ.get('SMP',smp));s.render.film_transparent=alpha
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA' if alpha else 'RGB';s.render.filepath=os.path.abspath(path);bpy.ops.render.render(write_still=True);print('OK',path,flush=True)
def cardboard():
    m=mat('card',(.46,.29,.155),.82,bump=(26,.14,5,(1,1,9)),var=(5,(.40,.245,.125),(1,1,4)));return m
def box(w=1.5,d=1.1,h=.95,openA=None,m=None,tape=True,th=.02):
    """pappeske med front mot -Y. openA=None: lukket, ellers klaffvinkel i grader"""
    m=m or cardboard();edge=mat('edge',(.33,.2,.1),.9)
    def slab(sz,loc,rot=(0,0,0),piv=None):
        x,y,z=[q/2 for q in sz];v=[(a,b,c) for a in(-x,x) for b in(-y,y) for c in(-z,z)];f=[(0,1,3,2),(4,6,7,5),(0,4,5,1),(2,3,7,6),(0,2,6,4),(1,5,7,3)]
        o=ob('sl',v,f,m);bv=o.modifiers.new('b','BEVEL');bv.width=.007;bv.segments=3;o.location=loc;return o
    slab((w,th,h),(0,-d/2,h/2));slab((w,th,h),(0,d/2,h/2));slab((th,d,h),(-w/2,0,h/2));slab((th,d,h),(w/2,0,h/2));slab((w,d,th),(0,0,th/2))
    a=0 if openA is None else math.radians(openA);fl=[]
    def flap(sz,hinge,axis,sgn,off,ang):
        o=slab(sz,(0,0,0));o.data.transform(Matrix.Translation(off));o.location=hinge;o.rotation_euler=[0,0,0];o.rotation_euler[axis]=sgn*ang;fl.append(o)
    g=.004
    flap((w-.01,d/2-g,th),(0,-d/2,h+th*1.6),0,1,(0,d/4,0),a*1.24);flap((w-.01,d/2-g,th),(0,d/2,h+th*1.6),0,-1,(0,-d/4,0),a)
    flap((w*.36,d-.03,th),(-w/2,0,h+th*.5),1,-1,(w*.18,0,0),a*1.02);flap((w*.36,d-.03,th),(w/2,0,h+th*.5),1,1,(-w*.18,0,0),a*1.02)
    if openA is None and tape:
        t=mat('tape',(.62,.45,.27),.22,coat=.6,bump=(40,.05,2,(1,8,1)))
        o=ob('tp',[(-.15,-d/2-.012,h-.24),(.15,-d/2-.012,h-.24),(.15,-d/2-.012,h+th*2.35),(-.15,-d/2-.012,h+th*2.35),(.15,d/2+.012,h+th*2.35),(-.15,d/2+.012,h+th*2.35)],[(0,1,2,3),(3,2,4,5)],t)
    return fl

def gnome():
    before=set(bpy.data.objects)
    felt=mat('felt',(.36,.008,.012),1,sheen=.25,bump=(55,.55,8,(1,1,1)),var=(18,(.27,.005,.008),(1,1,1)));grey=mat('grey',(.16,.17,.18),1,sheen=.6,bump=(60,.5,8,(1,1,1)));skin=mat('skin',(.78,.42,.3),.5,sss=.4);wh=mat('beard',(.86,.83,.78),.55,sss=.15)
    lathe([(.001,0),(.5,0),(.6,.1),(.62,.3),(.52,.62),(.34,.95),(.2,1.1),(.001,1.12)],grey)
    prof=[];N=34
    v=[];f=[];seg=56
    for i in range(N+1):
        t=i/N;r=.60*(1-t)**1.05+.012;cx=.42*max(0,t-.55)**1.3*1.6;z=.86+t*1.55-.55*max(0,t-.72)**1.4*2.2
        r+=.018*math.sin(t*38)*(1 if .1<t<.95 else 0)*(1-t*.4)
        for j in range(seg):b=j/seg*math.tau;q=1+.05*noise.noise(Vector((math.cos(b)*2,math.sin(b)*2,t*7)));v.append((cx+r*q*math.cos(b),r*q*math.sin(b)*.95,z))
    for i in range(N):
        for j in range(seg):f.append((i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j))
    ob('hat',v,f,felt,True)
    fur=mat('fur',(.9,.88,.84),.7,sss=.1)
    def strands(n,gen,m,w0):
        v=[];f=[]
        for _ in range(n):
            pts=gen();i=len(v);K=len(pts)
            for z,p in enumerate(pts):
                w=w0*(1-(z/(K-1))**2*.92)
                for j in range(3):a=j/3*math.tau;v.append((p[0]+w*math.cos(a),p[1]+w*math.sin(a),p[2]))
            for z in range(K-1):
                for j in range(3):f.append((i+z*3+j,i+z*3+(j+1)%3,i+z*3+3+(j+1)%3,i+z*3+3+j))
        ob('hair',v,f,m,True)
    def beard():
        a=R.uniform(-1.25,1.25);layer=R.random();x0=.42*math.sin(a);y0=-.50*math.cos(a)-.03-.1*layer;z0=.95+R.uniform(-.1,.06);L=(1.02-.62*abs(a/1.25)**1.6)*R.uniform(.82,1.06);ph=R.random()*6;am=R.uniform(.012,.05);lk=round(a*5)/5
        o=[]
        for i in range(15):
            t=i/14;c=1-.5*t*t;o.append((x0*c*(1+.35*math.sin(t*2.6))+am*math.sin(t*8+lk*9+ph*.25)*t,y0-.17*math.sin(t*2.7)*(.6+layer*.6)+am*.6*math.cos(t*7+ph)*t,z0-L*t))
        return o
    strands(11000,beard,wh,.0034)
    def brim():
        b=R.random()*math.tau;r=.63;x,y=r*math.cos(b),r*1.0*math.sin(b);z=.97+R.uniform(-.08,.08);d=Vector((math.cos(b)+R.uniform(-.6,.6),math.sin(b)+R.uniform(-.6,.6),R.uniform(-.8,.8))).normalized();L=R.uniform(.07,.13);g=R.uniform(-.03,.03);return[(x+d.x*L*t,y+d.y*L*t,z+d.z*L*t+g*t*t) for t in(0,.3,.6,1)]
    strands(13000,brim,fur,.0046)
    e=Vector((v[-seg//2][0]-.0,0,v[-1][2]))
    def pom():
        d=Vector((R.gauss(0,1),R.gauss(0,1),R.gauss(0,1))).normalized();L=R.uniform(.1,.15);return[tuple(e+d*L*t+Vector((0,0,-.02*t*t))) for t in(0,.4,.7,1)]
    strands(3800,pom,fur,.0045)
    sphere(.145,skin,(0,-.74,.85))
    for x in(-.27,.27):o=sphere(.2,mat('boot',(.05,.02,.012),.45),(x,-.36,.1));o.scale=(.9,1.35,.62)
    e0=bpy.data.objects.new('gn',None);bpy.context.collection.objects.link(e0)
    for o in set(bpy.data.objects)-before-{e0}:
        if not o.parent:o.parent=e0
    return e0
