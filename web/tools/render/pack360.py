# تجهيز صور الصالة للموقع: تلوين، تعبئة حواف الفتحات حتى ما تطلع حواف غامقة، وحفظ بمقاسين. pack360.py SRC node...
import sys,os,numpy as np
from PIL import Image
from post import grade
O='/home/user/souq-hosh/img/360/';os.makedirs(O,exist_ok=True)
def fill(rgb,a):
    """اللون يمتد لداخل الفتحة من أقرب حافة"""
    lv=[(rgb*a[...,None],a)]
    while min(lv[-1][1].shape)>4:
        c,w=lv[-1];h,k=c.shape[0]//2*2,c.shape[1]//2*2;c=c[:h,:k];w=w[:h,:k];lv.append((c.reshape(h//2,2,k//2,2,3).mean((1,3)),w.reshape(h//2,2,k//2,2).mean((1,3))))
    out=lv[-1][0]/np.maximum(lv[-1][1][...,None],1e-4)
    for c,w in lv[-2::-1]:
        up=out.repeat(2,0).repeat(2,1);up=np.pad(up,((0,max(0,c.shape[0]-up.shape[0])),(0,max(0,c.shape[1]-up.shape[1])),(0,0)),'edge')[:c.shape[0],:c.shape[1]];out=c+up*(1-w[...,None])
    return out
src=sys.argv[1]
for n in sys.argv[2:]:
    im=Image.open(f'tour/{src}/{n}.png').convert('RGBA');a=np.asarray(im).astype(np.float32)/255;al=np.clip((a[...,3]-.03)/.94,0,1)
    g=np.asarray(grade(im)).astype(np.float32)/255;rgb=np.clip(fill(g,al),0,1)
    x=Image.fromarray((np.dstack([rgb,al])*255+.5).astype(np.uint8),'RGBA')
    for p,w in(('w',5120),('t',4096)):
        y=x if x.width<=w else x.resize((w,w//2),Image.LANCZOS)
        y.save(f'{O}{p}{n}.webp',quality=76 if p=='w' else 72,method=5,alpha_quality=90,exact=True);print(p,n,y.size,os.path.getsize(f'{O}{p}{n}.webp')//1024,'KB',flush=True)
