import pyworld as pw,numpy as np,soundfile as sf,subprocess,sys
def lion(w,depth=.72,body=.86,excite=1.5,tempo=1.05,sr=24000,center=None):
    """depth: pitch factor. body<1: bigger chest and mouth. excite: how much wider the voice swings"""
    x=w.astype('float64');f,t=pw.harvest(x,sr,f0_floor=65,f0_ceil=480,frame_period=5);f=pw.stonemask(x,f,t,sr);sp=pw.cheaptrick(x,f,t,sr);ap=pw.d4c(x,f,t,sr);v=f>0;m=np.exp(np.mean(np.log(f[v])));c=center or m*depth
    g=f.copy();g[v]=c*np.exp(np.log(f[v]/m)*excite);g[v]=np.clip(g[v],68,360)
    n=sp.shape[1];ax=np.arange(n);S=np.empty_like(sp);A=np.empty_like(ap)
    for i in range(len(sp)):S[i]=np.exp(np.interp(ax/body,ax,np.log(sp[i]+1e-16)));A[i]=np.interp(ax/body,ax,ap[i])
    y=pw.synthesize(g,np.ascontiguousarray(S),np.ascontiguousarray(np.clip(A,1e-6,1-1e-6)),sr,5/tempo);return (y/max(1e-6,abs(y).max())*.8).astype('float32')
def fin(y,o,sr=24000):
    sf.write('/tmp/_l.wav',y,sr);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_l.wav','-af','silenceremove=start_periods=1:start_threshold=-45dB,equalizer=f=150:t=q:w=0.8:g=3,equalizer=f=3000:t=q:w=1:g=3,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120,loudnorm=I=-15:TP=-1.5','-ar','24000','-b:a','96k',o],check=True)
