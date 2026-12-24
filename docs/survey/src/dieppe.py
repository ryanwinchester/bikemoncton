"""Dieppe major streets. Run: python3 docs/survey/src/dieppe.py  (writes docs/survey/dieppe.json)"""
import sys, os, re; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,H+'/../../../tools']; sys.dont_write_bytecode=True
from importlib import import_module
W=import_module('survey-write'); M=W.M
B=[]; seen=set()
def V(i,f,t,*,src,date,conf,**k): return W.B(i,f,t,src=src,date=date,conf=conf,**k)
def h(i,f,t,m,c,rf,rc,note,conf,*,src,date): return W.B(i,f,t,src=src,date=date,conf=conf,cladding={'main':{'mat':m,'col':c}},roof={'form':rf,'col':rc},**({'note':note} if note else {}))
L=import_module('dieppe_landmarks'); L.add(B,h,V)
A=import_module('dieppe_amirault'); A.add(B,h,V)
K=import_module('dieppe_kv'); K.add(B,h,V)
extra={}
try: X=import_module('dieppe_web'); X.add(B,h,V,L); extra=X.EXTRA
except ModuleNotFoundError: pass
out={}
for b in B:
    if b['osm'] in out: print('twice',b['osm'],b['type'],'| kept',out[b['osm']]['type'])
    else: out[b['osm']]=b
S={'Rue Amirault':A.ROAD,**K.STREETS}
for k,v in extra.get('streets',{}).items(): S[k]={**S.get(k,{}),**v}
cov={'seen':len(out),'total':extra.get('total',1498),'years':'KartaView 2017-04, 2019-06, 2019-11; Mapillary 2015-09; web pages to 2026','gaps':extra.get('gaps',[])}
W.save('dieppe',cov,list(out.values()),{'streets':S,'place_1604':L.PLACE1604,'monuments':L.MONUMENTS,'missing_in_map':L.NEW})
