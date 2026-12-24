# list.json (chosen photos) -> site/img (2400px and 1000px), one/ (1500px for the single file), photos.json
import json,os,sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image,ImageOps,ImageEnhance
L=json.load(open('list.json'))
def do(p):
    im=ImageOps.exif_transpose(Image.open(p.pop('src'))).convert('RGB')
    if 'crop' in p: w,h=im.size;a=p.pop('crop');im=im.crop((int(a[0]*w),int(a[1]*h),int(a[2]*w),int(a[3]*h)))
    im=ImageEnhance.Color(im).enhance(.88)   # one quiet grade, so photos from many people sit together
    def out(f,m,q):
        k=min(1,m/max(im.size));r=im.resize((round(im.width*k),round(im.height*k)),Image.LANCZOS);r.save(f,quality=q,method=4);return r.size
    n=p['id'];p['w'],p['h']=out(f'site/img/{n}.webp',2400,82);p['sw'],_=out(f'site/img/{n}-s.webp',1000,80);out(f'one/{n}.webp',1500,80);return p
with ThreadPoolExecutor(4) as x: R=list(x.map(do,L))
json.dump(R,open('photos.json','w'),indent=1,ensure_ascii=False);print(len(R))
