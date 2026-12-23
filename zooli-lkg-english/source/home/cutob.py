import cv2,numpy as np
from rembg import remove,new_session
s=new_session('isnet-general-use')
for f,n in(('gift_1','gift'),('book_1','storybook'),('music_1','xylo'),('music2_1','gramo')):
    r=remove(cv2.imread(f'o_{f}.png'),session=s).copy();a=r[:,:,3];a[a<12]=0;r[:,:,3]=a;y,x=np.where(a>20);r=r[y.min():y.max()+1,x.min():x.max()+1];h,w=r.shape[:2];k=520/max(h,w);r=cv2.resize(r,(int(w*k),int(h*k)),interpolation=cv2.INTER_AREA);cv2.imwrite(f'cut_{n}.png',r);cv2.imwrite(f'../v2/app/i/h_{n}.webp',r,[cv2.IMWRITE_WEBP_QUALITY,88])
I=[]
for n in('gift','storybook','xylo','gramo'):
    r=cv2.imread(f'cut_{n}.png',-1).astype(np.float32);c=np.zeros((540,540,3),np.float32);c[:]=(120,190,110);h,w=r.shape[:2];m=r[:,:,3:]/255;c[:h,:w]=c[:h,:w]*(1-m)+r[:,:,:3]*m;I.append(c)
cv2.imwrite('/tmp/ct.jpg',np.hstack(I))
