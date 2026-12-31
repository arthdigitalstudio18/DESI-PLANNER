import math
from PIL import Image, ImageDraw
N,S,SS=24,150,3
def mix(a,b,t): return tuple(a[i]+(b[i]-a[i])*t for i in range(3))
PAL={"pink":((255,236,214),(236,112,150),(150,28,72)),"cream":((255,240,205),(255,248,232),(214,170,120)),"gold":((255,240,190),(230,185,100),(140,95,35))}
def frame(f,pal):
    base,mid,tip=PAL[pal]; t=f/N; W=S*SS; polys=[]
    spin=t*math.pi/4; bloom=math.sin(t*2*math.pi)*.09
    tilt=math.radians(40); ct,st=math.cos(tilt),math.sin(tilt)
    def proj(x,y,z):
        y2=y*ct+z*st; z2=z*ct-y*st   # y2 depth (away), z2 up
        k=4/(4+y2); return (W/2+x*k*W*.43, W*.57-z2*k*W*.43), y2
    for count,off,elev,curl,L,wd in [(8,0,.08,.55,1.08,.29),(8,.5,.55,.5,.93,.27),(8,0,1.0,.42,.72,.2),(5,.3,1.12,.3,.42,.13)]:
        for p in range(count):
            az=(p+off)/count*2*math.pi+spin; ca,sa=math.cos(az),math.sin(az)
            def pt(u,v):
                r=.1; z=0; th=elev+bloom
                for k in range(1,9):
                    a=elev+bloom+curl*(u*k/8)**1.5; r+=math.cos(a)*L*u/8; z+=math.sin(a)*L*u/8
                w=wd*max(0,math.sin(math.pi*u**.75))**.8*(1-u**6*.5) if u<1 else 0
                z+=v*v*w*.55; q=v*w
                return (r*ca-q*sa, r*sa+q*ca, z)
            U,V=22,8
            g=[[pt(i/U,j/V*2-1) for j in range(V+1)] for i in range(U+1)]
            for i in range(U):
                for j in range(V):
                    q=[g[i][j],g[i+1][j],g[i+1][j+1],g[i][j+1]]
                    a=[q[2][k]-q[0][k] for k in range(3)]; b=[q[3][k]-q[1][k] for k in range(3)]
                    n=(a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]); m=math.hypot(*n) or 1
                    lit=abs(n[0]*-.45+n[1]*-.55+n[2]*.7)/m
                    u=(i+.5)/U
                    c=mix(base,mid,min(1,u*1.8)) if u<.55 else mix(mid,tip,(u-.55)/.45)
                    c=tuple(min(255,int(x*(.6+.48*lit))) for x in c)
                    if j in (0,V-1): c=tuple(int(x) for x in mix(c,(255,235,215),.28))
                    pr=[proj(*v) for v in q]
                    polys.append((sum(d for _,d in pr)/4,[s for s,_ in pr],c))
    for k in range(19):  # golden seed heart
        r=.17*math.sqrt(k/19); a=k*2.4+spin
        s,d=proj(r*math.cos(a),r*math.sin(a),.36); x,y=s; e=W*.022
        polys.append((d-.45,[(x+e*math.cos(i*.785),y+e*math.sin(i*.785)) for i in range(8)],(255,206,84) if k%2 else (214,150,40)))
    im=Image.new("RGBA",(W,W)); dr=ImageDraw.Draw(im)
    for _,pts,c in sorted(polys,key=lambda p:-p[0]): dr.polygon(pts,fill=c+(255,),outline=c+(255,))
    return im.resize((S,S),Image.LANCZOS)
box=(0,14,S,116)
for pal in PAL:
    fr=[frame(f,pal) for f in range(N)]
    sheet=Image.new("RGBA",(S*N,102))
    for i,x in enumerate(fr): sheet.paste(x.crop(box),(i*S,0))
    sheet.save(f"img/lotus-{pal}.webp",quality=82)
    if pal=="pink":
        fr[0].save("/home/claude/lotus.png")
        for n in (192,512):
            ic=Image.new("RGBA",(n,n),"#4A1022"); fl=frame(0,pal).resize((int(n*.86),)*2,Image.LANCZOS)
            ic.alpha_composite(fl,(int(n*.07),int(n*.05))); ic.convert("RGB").save(f"icon-{n}.png")
