# مشاهد الأقسام على خلفية بيضا مطفية، والقطع بألوانها الحقيقية بلا صبغ
import sets
from sets import *
P0,S0=sets.paint,sets.studio
N='#e4e1dc'
sets.paint=lambda c,rough=.82,k=None:P0(N,rough,(k and k[:2]) or None)
sets.studio=lambda c,floor=None:S0(N,'#dcd8d1')
W1=sets.world
sets.world=lambda c,k:W1('#efe9e2' if c=='#c9b4d6' else c,k)
sets.tone=lambda *a,**k:None
if __name__=='__main__':
    v,W,HH,spp,out=sys.argv[1],*map(int,sys.argv[2:5]),sys.argv[5];os.makedirs(Z+'ziru/sets/'+out,exist_ok=True)
    for k in sys.argv[6:]:
        t0=time.time()
        try:sets.go(k,v,W,HH,spp,Z+f'ziru/sets/{out}/{k}_{v}.png');print('DONE',k,round(time.time()-t0),flush=True)
        except Exception as e:
            import traceback;traceback.print_exc();print('ERR',k,e,flush=True)
