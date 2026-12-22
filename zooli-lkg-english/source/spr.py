import cv2,numpy as np,onnxruntime as ort,glob
I=ort.InferenceSession('../m/isnet.onnx')
def matte(a):
    x=cv2.resize(a,(1024,1024),interpolation=cv2.INTER_AREA)[...,::-1].astype('float32')/255-.5
    m=I.run(None,{I.get_inputs()[0].name:x.transpose(2,0,1)[None]})[0][0,0]; m=(m-m.min())/(m.max()-m.min()+1e-6); m=cv2.resize(m,(a.shape[1],a.shape[0]))
    # anything clearly not white belongs to the object even if the network misses it
    d=255-a.min(2).astype('int16'); sat=np.clip((d-22)/40,0,1); m=np.maximum(m*np.clip((d.astype('float32')+30*m)/10,0,1) if 0 else m,sat)
    return np.clip((m-.1)/.8,0,1)
def cells(f,c,r,names,mx=420,inset=.02):
    a=cv2.imread(glob.glob('raw/'+f+'*')[0]); H,W=a.shape[:2]
    if W>2000: a=cv2.resize(a,(2000,int(H*2000/W)),interpolation=cv2.INTER_AREA); H,W=a.shape[:2]
    # find the objects, assign to grid by centroid
    d=(255-a.min(2)>18).astype('uint8'); d=cv2.morphologyEx(d,cv2.MORPH_CLOSE,np.ones((25,25)))
    n,l,st,ce=cv2.connectedComponentsWithStats(d); box={}
    for i in range(1,n):
        if st[i,4]<900: continue
        k=(int(ce[i][1]*r/H),int(ce[i][0]*c/W)); b=st[i][:4]; q=box.get(k); x0,y0,x1,y1=b[0],b[1],b[0]+b[2],b[1]+b[3]
        box[k]=(x0,y0,x1,y1) if not q else (min(x0,q[0]),min(y0,q[1]),max(x1,q[2]),max(y1,q[3]))
    for i,nm in enumerate(names):
        k=divmod(i,c)
        if k not in box: print('missing',nm); continue
        x0,y0,x1,y1=box[k]; p=14; x0,y0,x1,y1=max(0,x0-p),max(0,y0-p),min(W,x1+p),min(H,y1+p); s=a[y0:y1,x0:x1]
        m=matte(s); ys,xs=np.where(m>.15); o=np.dstack([s,(m*255).astype('uint8')])[ys.min():ys.max()+1,xs.min():xs.max()+1]
        z=min(1,mx/max(o.shape[:2])); o=cv2.resize(o,None,fx=z,fy=z,interpolation=cv2.INTER_AREA) if z<1 else o
        cv2.imwrite(f'app/s/{nm}.webp',o,[cv2.IMWRITE_WEBP_QUALITY,86])
A='rabbit carrot monkey banana dog bone panda bamboo mouse cheese bee hive elephant nest bird bat cow cat ant butterfly'.split()
B='sun moon bed toothbrush pot book football school house bus car bag cricket fan tap pan cap shoes laddu gift'.split()
C='broom wheel slide engine carriage balloon pots bulb pencil_r pencil_b pencil_y pencil_g cup_r cup_b cup_y cup_g mushroom flower star rain'.split()
P='girl boy mother father grandma grandpa teacher baby clap wave tapfoot kite'.split()
T='sit stand walk run stop dance clapping wavearms raise toes bend stamp'.split()
if __name__=='__main__':
    cells('8dbd79',5,4,A);cells('700012',5,4,B);cells('7b19a6',5,4,C);cells('00a35e',4,3,P);cells('676b18',4,3,['a_'+x for x in T],mx=560)
    fs=[f'app/s/{x}.webp' for x in A+B+C+P+['a_'+x for x in T]]; T0=[]
    for f in fs:
        o=cv2.imread(f,-1); h=np.zeros((150,150,3),'uint8'); h[:]=(150,200,120)
        if o is None: T0.append(h);continue
        z=140/max(o.shape[:2]); o=cv2.resize(o,None,fx=z,fy=z,interpolation=cv2.INTER_AREA); al=o[...,3:]/255; y,x=(150-o.shape[0])//2,(150-o.shape[1])//2; r=h[y:y+o.shape[0],x:x+o.shape[1]]; r[:]=(o[...,:3]*al+r*(1-al)).astype('uint8'); T0.append(h)
    while len(T0)%12:T0.append(np.zeros((150,150,3),'uint8'))
    cv2.imwrite('spr.jpg',np.vstack([np.hstack(T0[i:i+12]) for i in range(0,len(T0),12)]))
