import cv2,numpy as np
c=cv2.imread('full.png').astype(np.float32);H,W=c.shape[:2];a=cv2.imread('her2.jpg')
def vert(x,y0,y1,R=170,keep=0):   # colour step across x, spread out on both sides
    L=cv2.GaussianBlur(c[y0:y1,x-14:x-4].mean(1,keepdims=True),(1,0),0,sigmaY=30);r=cv2.GaussianBlur(c[y0:y1,x+4:x+14].mean(1,keepdims=True),(1,0),0,sigmaY=30);d=r-L;k=np.linspace(0,1,R)[None,:,None]**1.6
    a=0.5 if not keep else (1 if keep>0 else 0);c[y0:y1,x-R:x]+=d*k*a;c[y0:y1,x:x+R]-=d*k[:,::-1]*(1-a)
def hor(y,x0,x1,R=190):
    T=cv2.GaussianBlur(c[y-14:y-4,x0:x1].mean(0,keepdims=True),(0,1),30);b=cv2.GaussianBlur(c[y+4:y+14,x0:x1].mean(0,keepdims=True),(0,1),30);d=b-T;k=np.linspace(0,1,R)[:,None,None]**1.4;m=np.ones((1,x1-x0,1),np.float32)
    if x0>0:m[:,:50]=np.linspace(0,1,50)[None,:,None]
    if x1<W:m[:,-50:]=np.linspace(1,0,50)[None,:,None]
    c[y-R:y,x0:x1]+=d*k*m
vert(1636,0,416);vert(480,0,416);vert(1734,430,520,60);hor(416,1500,W);hor(416,0,600)
cv2.imwrite('cur.png',c.clip(0,255).astype(np.uint8))
k=np.zeros((H,W),np.uint8);k[400:,376-100:376+80]=255;k[400:,1734-80:1734+100]=255;k[:470,380:560]=255;k[:480,1530:1800]=255;k[340:480,1540:]=255;k[340:470,:560]=255
k[:,0:1]=k[:,0:1];cv2.imwrite('topm.png',cv2.GaussianBlur(k,(0,0),6))
