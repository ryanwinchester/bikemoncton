import sys,math
# place: cx,cz,E0,N0,a,b,c,d
F={'down':(300,0,2633449.3572,7455636.7850,.999795,.021773,.021773,-.999796),
'west':(-1500,900,2631669.0528,7454698.0394,.999946,.021477,.021481,-.999799),
'dieppe':(2500,800,2635666.6069,7454885.2462,.999922,.022130,.022133,-.999791),
'riv':(-800,3000,2632414.3531,7452613.5431,1.000287,.021588,.021599,-.999796)}
def fit(x): return 'west' if x<-600 else 'down' if x<1500 else 'dieppe'
def toM(x,z,f):
    cx,cz,E,N,a,b,c,d=F[f];return E+a*(x-cx)+b*(z-cz),N+c*(x-cx)+d*(z-cz)
def inv(e,n,f):
    cx,cz,E,N,a,b,c,d=F[f];u,v=e-E,n-N;D=a*d-b*c;return (d*u-b*v)/D+cx,(a*v-c*u)/D+cz
W,H=1540,780
def view(x,z,s,f=None): # s px per metre
    f=f or fit(x);e,n=toM(x,z,f);w,h=W/s/2,H/s/2
    return f"https://geonb.snb.ca/arcgis/rest/services/GeoNB_Basemap_Imagery/MapServer/export?bbox={e-w:.2f},{n-h:.2f},{e+w:.2f},{n+h:.2f}&bboxSR=2953&imageSR=2953&size={W},{H}&format=png&f=image"
def px(x,z,s,pts,f=None):
    f=f or fit(x);e,n=toM(x,z,f)
    return [tuple(round(v,1) for v in inv(e+(p-W/2)/s,n-(q-H/2)/s,f)) for p,q in pts]
if __name__=='__main__':
    x,z,s=map(float,sys.argv[1:4]);a=sys.argv[4:]
    if not a: print(view(x,z,s))
    else:
        for p in a:
            q=tuple(map(float,p.split(',')));print(p,px(x,z,s,[q])[0])
