from lion import *
def soft(y,o,sr=24000,warm=3,bright=1.5):
    sf.write('/tmp/_m.wav',y,sr);subprocess.run(['ffmpeg','-v','error','-y','-i','/tmp/_m.wav','-af',f'silenceremove=start_periods=1:start_threshold=-45dB,highpass=f=70,equalizer=f=230:t=q:w=0.8:g={warm},equalizer=f=2600:t=q:w=1.2:g={bright},equalizer=f=5500:t=q:w=1:g=-2,acompressor=threshold=-22dB:ratio=2:attack=15:release=180:knee=6,loudnorm=I=-16:TP=-1.5','-ar','24000','-b:a','96k',o],check=True)
O=[('4A Friendly and warm','q_Kannada_2',.86,.94,1.45,1.02,3,1.5),('4B Friendly and smiling','q_Kannada_2',.92,.98,1.4,1.04,2,3),('4C Friendly and gentle','q_Kannada_0',.94,.94,1.55,1.0,3.5,1)]
if __name__=='__main__':
    for n,f,d,b,e,t,wa,br in O:
        w,_=sf.read(f+'.wav');soft(lion(w,d,b,e,t),n+'.mp3',warm=wa,bright=br);print(n)
