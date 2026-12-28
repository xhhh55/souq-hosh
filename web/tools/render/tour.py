# صالة المول للمشي: صور كروية من محطات بنص الممر. مكان الواجهات واللوحات شفاف، والموقع يعبّيه ببضاعة المحل واسمه
import sys
sys.argv,_a=[sys.argv[0]],sys.argv
from mall import *
sys.argv=_a
N,PITCH,WW=10,5.0,4.4;Y0H,F1,F2,SP=3.4,5.0,9.1,12.6;LEN=54.0;Y1H=Y0H+LEN;HS,GAP=.62,.08;UP=2.6
NODES=[Y0H+.5+2.2+PITCH*j for j in range(8)];EYE=1.7
def hole(k,p,e):
    """الواجهة: الكاميرا تشوفها فتحة شفافة، والأرضية والجدران يشوفونها مضوية وتنعكس عليهم"""
    if 'H'+k in MT:return MT['H'+k]
    m=bpy.data.materials.new('H'+k);m.use_nodes=True;nt=m.node_tree;Q=nt.nodes;L=nt.links;Q.clear();o=Q.new('ShaderNodeOutputMaterial');x=Q.new('ShaderNodeMixShader');lp=Q.new('ShaderNodeLightPath');h=Q.new('ShaderNodeHoldout');em=Q.new('ShaderNodeEmission');em.inputs[1].default_value=e
    if p:t=Q.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p,check_existing=True);L.new(t.outputs[0],em.inputs[0])
    else:em.inputs[0].default_value=(.004,.004,.005,1)
    L.new(lp.outputs['Is Camera Ray'],x.inputs[0]);L.new(em.outputs[0],x.inputs[1]);L.new(h.outputs[0],x.inputs[2]);L.new(x.outputs[0],o.inputs[0]);MT['H'+k]=m;return m
def rail():
    """زجاج السياج: شفاف للكاميرا ويلمع شوية"""
    if 'rail' in MT:return MT['rail']
    m=bpy.data.materials.new('rail');m.use_nodes=True;nt=m.node_tree;Q=nt.nodes;Q.clear();o=Q.new('ShaderNodeOutputMaterial');t=Q.new('ShaderNodeBsdfTransparent');t.inputs[0].default_value=(1,1,1,1);nt.links.new(t.outputs[0],o.inputs[0]);MT['rail']=m;return m
def slot(n,sx,y,z,h,X,e,open_=True):
    q=((X,y+WW),(X,y)) if sx>0 else ((X,y),(X,y+WW));k=SH[n%len(SH)];g=h-HS-GAP;(ax,ay),(bx,by)=q;p=Z+f'ziru/mall/{k}.png'
    m=hole('w'+k,p,e) if open_ else mat('dim','#ffdcae',emit=1.1)
    card(m,[(ax,ay,z),(bx,by,z),(bx,by,z+g),(ax,ay,z+g)])
    card(hole('sign',None,1) if open_ else steel(),[(ax,ay,z+g+GAP),(bx,by,z+g+GAP),(bx,by,z+h),(ax,ay,z+h)])
    box(steel(),*sorted((X-sx*.03,X+sx*.05)),y,y+WW,z+g,z+g+GAP,tag='x')
def build_hall():
    y0,y1=Y0H,Y1H;wh=mat('iw','#f4f1ec',rough=.6);ST=steel();TR=trimw()
    box(mat('ifl',tex='h_marble_mosul',tint='#ece6dc',rough=.10,size=4),-XW-4,XW+4,1.0,y1,-.2,0,tag='F')
    # ممشى أسود لمّاع بنص الصالة، يوصل للدرج
    box(mat('ifb','#0d0e10',rough=.12),-1.5,1.5,y0+.2,43.2,.0005,.004,tag='x')
    for sx in(-1,1):
        n=0
        for lv,(z,h,dp) in enumerate(((0,F1-.45,0),(F1,F2-F1-.45,UP),(F2,SP-F2-.3,UP))):
            X=sx*(XW+dp)
            for i in range(N):
                y=y0+.5+i*PITCH;slot(n*5+(sx>0)*3+lv*4,sx,y,z,h,X,1.55 if lv==0 else 1.2,lv<2);n+=1
                box(wh,*sorted((X-sx*.12,X+sx*.3)),y+WW,y+PITCH,z,z+h+.1,tag='x')
            box(wh,*sorted((X-sx*.12,X+sx*.3)),y0,y0+.5,z,z+h+.1,tag='x');box(wh,*sorted((X-sx*.12,X+sx*.3)),y0+.5+N*PITCH,y1,z,z+h+.1,tag='x')
        for z in(F1,F2):
            box(wh,*sorted((sx*XW,sx*(XW+3))),y0,y1,z-.45,z,tag='x');box(glow(5),*sorted((sx*(XW-.015),sx*(XW+.02))),y0,y1,z-.30,z-.24,tag='x')
            box(rail(),*sorted((sx*(XW+.06),sx*(XW+.075))),y0,y1,z,z+1.05,tag='x');box(ST,*sorted((sx*(XW+.03),sx*(XW+.10))),y0,y1,z+1.05,z+1.11,tag='x')
        box(wh,*sorted((sx*XW,sx*(XW+3))),y0,y1,SP-.3,SP,tag='x')
        for z,x in((F2-.46,XW+1.4),(SP-.31,XW+1.4)):
            for i in range(N+1):cyl(glow(18,k='d'),.09,z-.01,z,sx*x,y0+2.7+i*5,tag='x')
    R=XW+.2
    for i in range(12):
        y=y0+.2+i*(LEN-.4)/11;slab(wh,rib(R,R-.55,SP-.35),[],.9,T((0,y,0)),'x');slab(glow(6),rib(R-.55,R-.62,SP-.35),[],.06,T((0,y+.02,0)),'x')
    vs=[];Q=[(R*math.cos(math.pi*i/24),SP+R*math.sin(math.pi*i/24)) for i in range(25)]
    for x,z in Q:
        for y in(y0,y1):vs.append((x,y,z))
    me=bpy.data.meshes.new('v');me.from_pydata(vs,[],[(2*i,2*i+1,2*i+3,2*i+2) for i in range(24)]);link(me,mat('vault','#1b1d21',rough=.25),'x',True)
    for a in(30,60,90,120,150):x,z=(R-.1)*math.cos(D(a)),SP+(R-.1)*math.sin(D(a));box(wh,x-.07,x+.07,y0,y1,z-.07,z+.07,tag='x')
    # الصدر: الشعار على جدار أسود، وتحته الجسر والدرجين
    ew=mat('ew','#0c0c0d',rough=.4);box(ew,-XW-3,XW+3,y1,y1+.3,0,SP+R+1,tag='x')
    e=6.4/100;glyph(neon(),LG['mark'],e,-LG['mw']*e/2,F2+5.0,.12,T((0,y1-.12,0)),'neon')
    for x in(-1.05,1.05):esc(x,44,0,52.6,F1)
    box(wh,-XW,XW,52.6,y1,F1-.45,F1,tag='x');box(glow(5),-XW,-1.9,52.57,52.6,F1-.30,F1-.24,tag='x');box(glow(5),1.9,XW,52.57,52.6,F1-.30,F1-.24,tag='x')
    for a,b in((-XW,-1.8),(1.8,XW)):box(rail(),a,b,52.65,52.665,F1,F1+1.05,tag='x');box(ST,a,b,52.62,52.69,F1+1.05,F1+1.11,tag='x')
    # المدخل من جوّا: جدار أبيض بعگد زجاج، وبالليل برّا
    AH2=16.6;aw=12.4;ha=aw/2;top=lambda x:AH2-.3-ha+math.sqrt(max(0,(ha-.3)**2-x*x))
    slab(wh,rect(-XW-3,XW+3,-.1,SP+R+1),[A(0,-.12,aw,AH2,48)],.5,T((0,y0-.1,0)),'W');slab(glow(7,'#fff0c4','r'),A(0,-.1,aw-.02,AH2-.12,48),[A(0,-.12,aw-.12,AH2-.2,48)],.06,T((0,y0+.02,0)),'x')
    slab(ST,A(0,-.1,aw-.1,AH2-.2,48),[A(0,.12,aw-.4,AH2-.42,48)],.16,T((0,y0-.12,0)),'x')
    for z in(3.0,6.0,9.0):box(ST,-ha+.1,ha-.1,y0-.18,y0-.08,z-.045,z+.045,tag='x')
    for x in(-4.1,-2.05,0,2.05,4.1):box(ST,x-.045,x+.045,y0-.18,y0-.08,0,top(x),tag='x')
    for x in(-.22,.16):box(ST,x,x+.06,y0-.02,y0+.05,.9,2.6,.01,'x')
    box(mat('nite','#07080a',rough=.06,coat=.6),-ha,ha,y0-.30,y0-.26,0,AH2-.2,tag='x')
    mk=7.6;RZ=T((0,y0-.02,0))@Matrix.Rotation(math.pi,4,'Z');glyph(neon(),LG['mark'],mk/100,-LG['mw']*mk/200,3.6+mk,.06,RZ,'neon')
    # نخل عالي بين المحلات: الجذع گدام العمود، والسعف فوق اللوحات
    sl=mat('soil','#3a2d22',rough=1)
    for i,c in enumerate((0,2,4,6)):
        for sx in(-1,1):
            y=y0+.5+WW+.3+c*PITCH;x=sx*5.75;w=.62;box(TR,x-w,x+w,y-w,y+w,0,.5,.03,'x');box(sl,x-w+.1,x+w-.1,y-w+.1,y+w-.1,.45,.51,tag='x');date(x,y,7.3+.35*((i+(sx>0))%2),40+i*2+(sx>0),s=.92)
    # مصاطب حجر سودة بين النخل
    for c in(1,3,5):
        for sx in(-1,1):y=y0+.5+WW+.3+c*PITCH;box(mat('bnch','#141517',rough=.2),*sorted((sx*5.35,sx*5.95)),y-1.0,y+1.0,.06,.46,.03,'x')
    for y in(8,17,26,35,44,53):area((0,y,SP+5.5),(0,y,0),9,6,900,'#fff1de')
def scene_hall(w,h,spp):
    reset();s=setup(w,h,spp);build_hall();sky();b=next(n for n in s.world.node_tree.nodes if n.type=='BACKGROUND');b.inputs[1].default_value=.05
    s.view_settings.exposure=.55;s.view_settings.look='AgX - High Contrast';s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    c=bpy.data.cameras.new('c');o=bpy.data.objects.new('c',c);s.collection.objects.link(o);s.camera=o;c.type='PANO'
    try:c.panorama_type='EQUIRECTANGULAR'
    except Exception:c.cycles.panorama_type='EQUIRECTANGULAR'
    c.clip_start=.05;c.clip_end=300;o.rotation_euler=(D(90),0,0);return s,o
if __name__=='__main__':
    # tour.py w spp out node...
    w,spp,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3];os.makedirs(Z+'ziru/tour/'+out,exist_ok=True);s,o=scene_hall(w,w//2,spp)
    for j in map(int,sys.argv[4:]):
        t0=time.time();o.location=(0,NODES[j],EYE);shoot(Z+f'ziru/tour/{out}/{j}.png');print('DONE',j,round(time.time()-t0),flush=True)
