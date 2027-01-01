# Lager luemaskene til garderoben: finner den røde lua i hvert nissebilde og lagrer den som en myk alfamaske.
# Kjør: python3 verktoy/luemasker.py  (leser og skriver konto/nisser/). Øynene (OY) brukes til å luke bort kinn og munn.
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
D=os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),'konto','nisser')+os.sep
O=D
N=['01-bestemor','02-bestefar','03-mor','04-far','05-tenaring','06-barn']
OY={'a':[((88,87),(118,90)),((81,89),(112,92)),((77,90),(108,90)),((89,86.5),(111.5,86)),((73,90),(106,88)),((79.5,91.6),(112,91.8))],
    'h':[((238,174),(286,174)),((237,126),(265,129)),((216,136),(258,132)),((234,112),(265,108)),((226,124),(265,120)),((223,201),(280,201))]}
YL={'a':[150,125,160,165,125,80],'h':[262,172,228,272,166,142]}
def hsv(a):
    h=np.asarray(Image.fromarray(a[...,:3]).convert('HSV')).astype(float);return h[...,0]*360/255,h[...,1]/255,h[...,2]/255
for t,fn in (('a','avatar-192x192.png'),('h','helfigur-504x700.webp')):
    for i,n in enumerate(N):
        a=np.asarray(Image.open(D+f'nisse-{n}-{fn}').convert('RGBA'));h,s,v=hsv(a)
        m=((h<=9)|(h>=340))&(s>0.52)&(v>0.24)&(a[...,3]>40);m[YL[t][i]:]=False
        m=nd.binary_closing(m,iterations=2);m=nd.binary_fill_holes(m)
        lab,k=nd.label(m);(x1,y1),(x2,y2)=OY[t][i];d=x2-x1;ey=min(y1,y2);keep=np.zeros_like(m)
        for j in range(1,k+1):
            ys,xs=np.nonzero(lab==j)
            if len(xs)<(12 if t=='a' else 40):continue
            ansikt=ys.min()>ey-6 and x1-0.9*d<xs.mean()<x2+0.9*d
            if not ansikt:keep|=lab==j
        al=Image.fromarray((keep*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.7))
        out=Image.new('LA',al.size,(255,0));out.putalpha(al)
        out.save(f'{O}/nisse-{n}-lue-{"avatar" if t=="a" else "helfigur"}.png',optimize=True)
print('luemasker laget i',D)
