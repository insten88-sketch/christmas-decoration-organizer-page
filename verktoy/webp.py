from PIL import Image
import os,glob
os.chdir(os.path.dirname(os.path.abspath(__file__)));O='o/';I='../img/'
def sv(im,n,q=84):im.save(I+n+'.webp',quality=q,method=6,alpha_quality=90)
def crop(f,n,h,pad=4,q=86):
    if not os.path.exists(O+f):return
    i=Image.open(O+f).convert('RGBA');b=i.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox();i=i.crop((max(0,b[0]-pad),max(0,b[1]-pad),min(i.width,b[2]+pad),min(i.height,b[3]+pad)))
    if i.height>h:i=i.resize((round(i.width*h/i.height),h),Image.LANCZOS)
    sv(i,n,q);print(n,i.size)
for k in['red','gold','green','pearl']:crop(f'b-{k}.png','kule-'+k,300)
crop('gnome.png','nisse',420);crop('boxopen.png','eske-apen',520);crop('box.png','eske-lukket',300);crop('tag.png','lapp',360);crop('wreath.png','krans',900,q=80)
if os.path.exists(O+'garland.png'):
    i=Image.open(O+'garland.png').convert('RGBA');i=i.resize((round(i.width*236/i.height),236),Image.LANCZOS);X=Image.new('RGBA',(i.width*2,236));X.paste(i,(0,0));X.paste(i.transpose(Image.FLIP_LEFT_RIGHT),(i.width,0));sv(X,'girlander',78);print('girlander',i.size)
s=sorted(glob.glob(O+'seq*.png'))
if len(s)==14:
    fr=[Image.open(f).convert('RGBA') for f in s];B=[f.getchannel('A').point(lambda v:255 if v>10 else 0).getbbox() for f in fr];u=(min(x[0] for x in B)-4,min(x[1] for x in B)-4,max(x[2] for x in B)+4,max(x[3] for x in B)+4);fr=[f.crop(u) for f in fr];w,h=fr[0].size
    X=Image.new('RGBA',(w*14,h));[X.paste(f,(k*w,0)) for k,f in enumerate(fr)];sv(X,'eske-film',80);print('film',w,h)
for m in['dag','natt']:
    for v in 'wp':
        i=Image.open(f'{O}hero-{m}-{v}.png').convert('RGB');sv(i,f'{m}-{v}',82);print(m,v,i.size)
