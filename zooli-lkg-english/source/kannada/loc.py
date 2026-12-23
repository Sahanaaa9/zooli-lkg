import cv2,numpy as np,shutil,cairosvg,io
from PIL import Image,ImageDraw,ImageFont
A='../app/'
def sv(im,f,q=88):cv2.imwrite(A+f,im,[cv2.IMWRITE_WEBP_QUALITY,q])
# spot the difference: no cloud, blue flower, no butterfly
a=cv2.imread('art/ball.webp');b=a.copy();H,W=a.shape[:2]
def wipe(x0,y0,x1,y1):
    m=np.zeros((H,W),'uint8');r=a[y0:y1,x0:x1].astype(int);bg=np.median(np.concatenate([r[0],r[-1],r[:,0],r[:,-1]]),0);d=np.abs(r-bg).max(2)>10;m[y0:y1,x0:x1]=cv2.dilate(d.astype('uint8')*255,np.ones((9,9)));return cv2.inpaint(b,m,5,cv2.INPAINT_TELEA)
b=wipe(720,60,930,180);b=wipe(1100,315,1215,415)
r=b[540:700,140:250];h=cv2.cvtColor(r,cv2.COLOR_BGR2HSV);m=((h[...,0]<9)|(h[...,0]>168))&(h[...,1]>110)&(h[...,2]>90);h[...,0][m]=112;b[540:700,140:250]=np.where(m[...,None],cv2.cvtColor(h,cv2.COLOR_HSV2BGR),r)
sv(a,'sc/kball1.webp',86);sv(b,'sc/kball2.webp',86);cv2.imwrite('/tmp/ball.jpg',np.vstack([a,b]))
# shapes
def svg(s,f,n=360):open(A+f,'wb').write(b'') ;Image.open(io.BytesIO(cairosvg.svg2png(bytestring=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">{s}</svg>'.encode(),output_width=n))).save(A+f,quality=92)
st='stroke-width="5" stroke-linejoin="round"'
C=f'<circle cx="50" cy="50" r="42" fill="#ff7a5c" stroke="#b83a22" {st}/><path d="M22 40Q30 20 50 18" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>';Q=f'<rect x="10" y="10" width="80" height="80" rx="7" fill="#58a9ee" stroke="#1f5f9f" {st}/><path d="M21 38V25Q21 21 25 21H42" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>';T=f'<path d="M50 9L93 88H7Z" fill="#ffc83a" stroke="#b97c06" {st}/><path d="M34 58L45 37" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>'
svg(C,'s/k_circle.webp');svg(Q,'s/k_square.webp');svg(T,'s/k_triangle.webp')
svg(f'<g transform="translate(26 0) scale(.48)">{T}</g><g transform="translate(0 50) scale(.48)">{C}</g><g transform="translate(51 50) scale(.48)">{Q}</g>','s/k_shapes.webp')
shutil.copy(A+'r/k_n_palace.webp',A+'s/k_palace.webp');shutil.copy(A+'r/k_mango.webp',A+'s/mango.webp')
def put(c,f,x,y,w,rot=0):
    o=Image.open(A+f).convert('RGBA');o=o.resize((w,round(o.height*w/o.width)),Image.LANCZOS)
    if rot:o=o.rotate(rot,expand=1,resample=3)
    c.alpha_composite(o,(int(x),int(y)))
c=Image.new('RGBA',(420,420));put(c,'s/balloon.webp',10,0,130,8);put(c,'s/balloon.webp',240,0,130,-8);put(c,'s/elephant.webp',55,130,300);c.save(A+'s/k_balloonele.webp',quality=88)
c=Image.new('RGBA',(420,420));put(c,'s/k_tree.webp',5,20,410);d=ImageDraw.Draw(c);import glob;F=[f for f in glob.glob('f/*') if f.endswith('.ttf')];print(F)
from PIL import features;print('raqm',features.check('raqm'))
ft=ImageFont.truetype('f/bt.ttf',84)
for ch,x,y,k in [('ಅ',95,150,'#ffe27a'),('ಕ',205,95,'#fff'),('ಮ',315,150,'#ffb9d2'),('ರ',205,205,'#bdf0ff')]:d.text((x,y),ch,font=ft,fill=k,anchor='mm',stroke_width=6,stroke_fill='#24501c')
c.save(A+'s/k_lettertree.webp',quality=88)
c=Image.new('RGBA',(420,470));put(c,'r/k_n_star.webp',10,70,400);put(c,'r/peta.webp',55,0,200,8);c=c.crop(c.getbbox());c.save(A+'r/k_n_king.webp',quality=88)
o=Image.new('RGBA',(1500,380),(150,200,140,255));x=0
for f in ['s/k_circle','s/k_shapes','s/k_balloonele','s/k_lettertree','r/k_n_king','s/mango','s/k_sky','r/k_n_light']:
    i=Image.open(A+f+'.webp').convert('RGBA');i.thumbnail((185,300));o.alpha_composite(i,(x,20));x+=187
o.convert('RGB').save('/tmp/loc.jpg')
