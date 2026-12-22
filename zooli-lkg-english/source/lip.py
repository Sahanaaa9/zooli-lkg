import cv2,numpy as np,glob,sys
c=cv2.VideoCapture(glob.glob('vid/08d4*')[0]);F=[]
while 1:
    ok,f=c.read()
    if not ok:break
    F.append(f[:,360:920])
f0=F[0];g=lambda a:cv2.cvtColor(a,cv2.COLOR_BGR2GRAY)
X0,Y0,X1,Y1=170,200,390,360
R=[]
# align on the beak ridge + glasses bridge + cheeks (everything above the opening)
m=np.zeros((720,560),'uint8');cv2.rectangle(m,(150,205),(410,248),255,-1)
sub=(140,195,420,300);x0,y0,x1,y1=sub
for i in range(0,192):
    W=np.eye(2,3,dtype='float32')
    try: cc,W=cv2.findTransformECC(g(f0)[y0:y1,x0:x1],g(F[i])[y0:y1,x0:x1],W,cv2.MOTION_EUCLIDEAN,(3,60,1e-4),m[y0:y1,x0:x1],5)
    except cv2.error: continue
    ang=np.degrees(np.arctan2(W[1,0],W[0,0])); a=cv2.warpAffine(F[i][y0-40:y1+80,x0:x1] if 0 else F[i],np.float32([[W[0,0],W[0,1],W[0,2]+x0-W[0,0]*x0-W[0,1]*y0],[W[1,0],W[1,1],W[1,2]+y0-W[1,0]*x0-W[1,1]*y0]]),(560,720),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP)
    b=a[262:345,245:315]; h=cv2.cvtColor(b,cv2.COLOR_BGR2HSV); dark=(h[...,2]<75)|(((h[...,0]>165)|(h[...,0]<6))&(h[...,1]>95)&(h[...,2]>90))
    ys=np.where(dark[:,20:50].sum(1)>4)[0]; op=ys.max() if len(ys) else 0
    R.append((i,cc,ang,W[0,2],W[1,2],int(dark.sum()),op,a))
if __name__=='__main__':
    ok=[r for r in R if abs(r[2])<2.6 and r[1]>.93]; ok.sort(key=lambda r:r[5]); print(len(ok),[(r[0],r[5],int(r[6]),round(float(r[2]),1)) for r in ok][::4])
    T=[]
    for r in ok[::max(1,len(ok)//24)]:
        a=r[7][200:360,190:370].copy();cv2.putText(a,f'{r[0]} {r[5]}',(2,14),0,.45,(0,0,255),1);T.append(a)
    while len(T)%9:T.append(T[0]*0)
    cv2.imwrite('x.jpg',np.vstack([np.hstack(T[i:i+9]) for i in range(0,len(T),9)]))
