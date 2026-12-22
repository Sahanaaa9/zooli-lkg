import cv2,numpy as np,glob,os
os.makedirs('app/st',exist_ok=True)
def runs(m,lo):
    o=[];s=None
    for i,v in enumerate(list(m)+[False]):
        if v and s is None:s=i
        if not v and s is not None:
            if i-s>lo:o.append((s,i))
            s=None
    return o
def cut(f,name,c,r):
    a=cv2.imread(glob.glob('raw/'+f+'*')[0]);H,W=a.shape[:2];g=a.min(2)
    # content rows/cols: gutters are near-white lines
    ys=runs((g<235).mean(1)>.12,60); n=0
    for y0,y1 in ys:
        s=g[y0:y1]; xs=runs((s<235).mean(0)>.12,60)
        if len(xs)!=c or len(ys)!=r: print('CHECK',name,len(ys),len(xs)); 
        for x0,x1 in xs:
            n+=1; q=a[y0+7:y1-7,x0+7:x1-7]; z=1000/q.shape[1]; q=cv2.resize(q,None,fx=z,fy=z,interpolation=cv2.INTER_AREA if z<1 else cv2.INTER_CUBIC)
            cv2.imwrite(f'app/st/{name}{n}.webp',q,[cv2.IMWRITE_WEBP_QUALITY,80])
    print(name,n,q.shape)
for f,n,c,r in [('3afa6','greet',2,2),('c835b','clap',2,2),('cedfb','rani',3,2),('96fca','rahim',3,2),('e2af5','run',2,2),('03d50','day',3,2),('80dff','rain',2,2),('e0d0c','bee',3,2),('4a954','free',2,2),('ba336','train',3,2),('748bc','hol',4,2),('697ac','latha',3,2),('c34a6','magic',3,1)]: cut(f,n,c,r)
