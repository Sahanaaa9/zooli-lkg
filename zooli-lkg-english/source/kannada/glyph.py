# thin centre lines of the Kannada letters, from a very light cut of a font
import numpy as np,cv2,json,sys
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
import uharfbuzz as hb
L='ಅಆಇಈಉಊಋಎಏಐಒಓಔ'
LET=list(L)+['ಅಂ','ಅಃ']+list('ಕಖಗಘಙಚಛಜಝಞಟಠಡಢಣತಥದಧನಪಫಬಭಮಯರಲವಶಷಸಹಳ')
if __name__=='__main__':
    f=TTFont('f/nk.ttf');print([ (a.axisTag,a.minValue,a.maxValue) for a in f['fvar'].axes]);t=instantiateVariableFont(f,{'wght':100,'wdth':100});t.save('f/thin.ttf')
    import freetype
    face=hb.Face(hb.Blob.from_file_path('f/thin.ttf'));font=hb.Font(face);ft=freetype.Face('f/thin.ttf');S=600;ft.set_pixel_sizes(0,S);up=face.upem
    T=[]
    for c in LET:
        b=hb.Buffer();b.add_str(c);b.guess_segment_properties();hb.shape(font,b,{});im=np.zeros((900,1500),'uint8');x=60
        for g,p in zip(b.glyph_infos,b.glyph_positions):
            ft.load_glyph(g.codepoint,freetype.FT_LOAD_RENDER|freetype.FT_LOAD_NO_HINTING);bm=ft.glyph.bitmap
            if bm.width:
                a=np.array(bm.buffer,'uint8').reshape(bm.rows,bm.pitch)[:,:bm.width];X=int(x+ft.glyph.bitmap_left+p.x_offset*S/up);Y=int(650-ft.glyph.bitmap_top-p.y_offset*S/up);im[Y:Y+bm.rows,X:X+bm.width]=np.maximum(im[Y:Y+bm.rows,X:X+bm.width],a)
            x+=p.x_advance*S/up
        ys,xs=np.where(im>100);cv2.imwrite(f'f/g_{LET.index(c):02d}.png',im[ys.min()-20:ys.max()+20,max(0,xs.min()-20):xs.max()+20]);
        q=255-im[ys.min()-20:ys.max()+20,max(0,xs.min()-20):xs.max()+20];z=min(230/q.shape[0],230/q.shape[1]);q=cv2.resize(q,None,fx=z,fy=z,interpolation=cv2.INTER_AREA);w=np.full((240,240),255,'uint8');w[5:5+q.shape[0],5:5+q.shape[1]]=q;T.append(w)
    while len(T)%10:T.append(T[0]*0+255)
    cv2.imwrite('x.jpg',np.vstack([np.hstack(T[i:i+10]) for i in range(0,len(T),10)]));print(len(LET))
