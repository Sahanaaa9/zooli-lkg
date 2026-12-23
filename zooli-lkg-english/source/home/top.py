import cv2,numpy as np,math
rng=np.random.default_rng(7);a=cv2.imread('her2.jpg');SX,TY,W,H=368,416,2112,1184
c=np.zeros((H,W,3),np.float32)
sky=[(0,(236,196,158)),(.5,(238,205,205)),(1,(205,205,240))] # bgr: soft blue to pink morning
for y in range(TY+60):
    u=y/(TY+60);k=0 if u<.5 else 1;f=(u-sky[k][0])/.5;c[y]=np.array(sky[k][1])*(1-f)+np.array(sky[k+1][1])*f
c[TY:TY+768,SX:SX+1376]=a
L=a[:,1:SX+1][:,::-1];R=a[:,-SX-1:-1][:,::-1];c[TY:TY+768,:SX]=L;c[TY:TY+768,SX+1376:]=R
# left sun, soft clouds
yy,xx=np.mgrid[0:H,0:W].astype(np.float32);g=np.exp(-(((xx-SX-40)/520)**2+((yy-TY-150)/360)**2))[:,:,None];top=(yy<TY)[:,:,None];c=np.where(top,c*(1-.55*g)+np.array([170,225,255])*.55*g,c)
ed=cv2.GaussianBlur(np.concatenate([c[TY+2:TY+6].mean(0)[None]]*8),(0,0),60)[4]
for x in (0,):
    k=np.clip((np.arange(TY)/TY-.45)/.55,0,1)[:,None,None]**1.5;t=np.where((np.arange(W)<W*.5)[:,None],np.array([214,196,226.]),np.array([222,188,196.]));t=cv2.GaussianBlur(t[None].repeat(3,0).astype(np.float32),(0,0),250)[1];c[:TY]=c[:TY]*(1-k)+t[None]*k
for x,y,r in((160,170,60),(330,250,45),(1860,140,70),(1990,250,50),(1700,60,40)):
    for i in range(9):cv2.ellipse(c,(int(x+rng.normal(0,r)),int(y+rng.normal(0,r*.22))),(int(r*.6),int(r*.34)),0,0,360,(243,232,246),-1,cv2.LINE_AA)
s=cv2.GaussianBlur(c,(0,0),6);m=np.zeros((H,W,1),np.float32);m[:TY-1]=1;c=c*(1-m)+s*m
# branches going up out of the picture
P=lambda x,y:(int(SX+x),int(TY+y))
def br(p,w0,w1,col):
    p=np.array(p,float);n=60
    for i in range(n):
        t=i/(n-1);q=((1-t)**2)*p[0]+2*t*(1-t)*p[1]+t*t*p[2];cv2.circle(c,P(*q),int(w0*(1-t)+w1*t),col,-1,cv2.LINE_AA)
B=(58,72,96);B2=(70,92,124)
for p,w0,w1 in(((560,14),(520,-110),(400,-190),),34,10),(((640,12),(620,-130),(560,-290)),40,10),(((740,12),(750,-140),(720,-320)),44,10),(((820,12),(880,-120),(900,-280)),36,10),(((900,12),(990,-60),(1070,-150)),28,8),(((480,10),(400,-60),(300,-90)),24,8):
    br(p,w0,w1,B);br([(x-6,y) for x,y in p],w0*.45,w1*.4,B2)
# leaves: clumps in the painting's own greens, warm on the sun side
def clump(x,y,r):
    u=np.clip((x-240)/900,0,1);lit=np.array([70,190,205])*(1-u)+np.array([72,150,112])*u;dark=np.array([40,95,84])*(1-u)+np.array([44,82,52])*u
    n=int(r*3.2)
    for i in range(n):
        q=rng.random()*6.283;d=r*math.sqrt(rng.random());px,py=x+math.cos(q)*d,y+math.sin(q)*d*.8
        if py>14:continue
        f=np.clip(.5-(py-y)/r*.45-(px-x)/r*.25+rng.normal(0,.16),0,1);cv2.circle(c,P(px,py),int(4+rng.random()*7),tuple(float(v) for v in dark*(1-f)+lit*f),-1,cv2.LINE_AA)
for i in range(230):
    q=rng.random()*6.283;d=math.sqrt(rng.random());x=690+math.cos(q)*d*430;y=-70+math.sin(q)*d*270
    if y>-5 or (abs(x-690)<200 and y>-60 and rng.random()<.6):continue
    clump(x,y,34+rng.random()*34)
cv2.imwrite('top0.png',c.clip(0,255).astype(np.uint8))
