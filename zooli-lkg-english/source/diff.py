import cv2,numpy as np,glob
rd=lambda f:cv2.resize(cv2.imread(glob.glob(f'raw/{f}*')[0]),(1280,720),interpolation=cv2.INTER_AREA)
wr=lambda n,a:cv2.imwrite(f'app/sc/{n}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,82])
k=1280/960
def mask(a,box,test,grow=3,soft=2):
    x0,y0,x1,y1=[int(v*k) for v in box]; h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV); m=np.zeros(a.shape[:2],'uint8'); s=h[y0:y1,x0:x1]; m[y0:y1,x0:x1]=test(s[...,0].astype(int),s[...,1].astype(int),s[...,2].astype(int)).astype('uint8')*255
    if grow: m=cv2.dilate(m,np.ones((grow,grow)))
    return m
def hue(a,m,to,sat=1,val=1):
    h=cv2.cvtColor(a,cv2.COLOR_BGR2HSV).astype('float32'); h[...,0]=to(h[...,0]); h[...,1]=np.clip(h[...,1]*sat,0,255); h[...,2]=np.clip(h[...,2]*val,0,255)
    b=cv2.cvtColor(h.astype('uint8'),cv2.COLOR_HSV2BGR); w=cv2.GaussianBlur(m,(0,0),1.2)[...,None]/255.; return (b*w+a*(1-w)).astype('uint8')
for f,n in [('5891a2','family'),('aa245f','living'),('ea4609','fair'),('647fb8','tiger'),('f4facc','bike')]: wr(n,rd(f))
t=rd('647fb8')
# 1 butterfly gone: smooth sky fill from its surroundings
def erase(a,poly):
    m=np.zeros(a.shape[:2],'uint8'); cv2.fillPoly(m,[np.int32([[x*k,y*k] for x,y in poly])],255); m=cv2.dilate(m,np.ones((27,27)))
    s=cv2.inpaint(cv2.resize(a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),cv2.resize(m,None,fx=.25,fy=.25,interpolation=cv2.INTER_NEAREST),5,cv2.INPAINT_TELEA)
    s=cv2.GaussianBlur(s,(0,0),4); b=cv2.resize(s,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_CUBIC); w=cv2.GaussianBlur(m,(0,0),5)[...,None]/255.
    nz=np.random.default_rng(1).normal(0,1.6,a.shape[:2])[...,None]; return np.clip(b*w+nz*w+a*(1-w),0,255).astype('uint8')
t2=erase(t,[(185,38),(215,40),(240,85),(312,72),(320,90),(285,135),(262,150),(240,195),(215,192),(200,165),(145,170),(142,150),(180,118)])
t2=hue(t2,mask(t2,(765,345,905,470),lambda h,s,v:((h>150)|(h<6))&(s>60)),lambda h:np.full_like(h,24),1.35,1.05)
t2=hue(t2,mask(t2,(70,385,195,462),lambda h,s,v:((h>165)|(h<8))&(s>110)),lambda h:np.full_like(h,112),1,1.02)
wr('tiger2',t2)
b=rd('f4facc'); b2=erase(b,[(70,60),(160,25),(215,22),(250,55),(312,95),(310,112),(180,118),(75,95)])
b2=hue(b2,mask(b2,(300,100,405,220),lambda h,s,v:((h>165)|(h<8))&(s>90)),lambda h:np.full_like(h,140),.9,1)
b2=hue(b2,mask(b2,(0,320,245,540),lambda h,s,v:(h>14)&(h<29)&(s>150)&(v>150)),lambda h:np.full_like(h,170),.62,1.04)
wr('bike2',b2); cv2.imwrite('x.jpg',cv2.resize(np.vstack([np.hstack([t,t2]),np.hstack([b,b2])]),None,fx=.6,fy=.6,interpolation=cv2.INTER_AREA))
# map art
for i,f in enumerate(['a964a7','db5fe6','5941ec','801d63','34d07b','38f9ed','9aec0a'],1):
    a=cv2.imread(glob.glob(f'raw/{f}*')[0]); cv2.imwrite(f'app/i/w{i}.jpg',cv2.resize(a,(1350,1800),interpolation=cv2.INTER_AREA),[cv2.IMWRITE_JPEG_QUALITY,80])
