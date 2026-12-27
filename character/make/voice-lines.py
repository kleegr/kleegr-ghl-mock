import soundfile as sf,numpy as np,subprocess,json,base64,os
from kokoro_onnx import Kokoro
k=Kokoro('kokoro.onnx','voices.bin')
L=dict(hi="Hi! Hello!",good="Good to see you.",what="So tell me, what do you do?",sec="One second.",wa="You see here? That's your WhatsApp.",wa2="A customer writes, he gets an answer. Even when you're busy.",money="And here? Sixteen and a half thousand dollars, still open.",money2="Come, let's go get it.",el="An electrician? Wait, wait.",el2="Okay! Now we can talk. Is it just you, or do you have a team?",ask="Can I take your picture?",cnt="Three. Two. One.",look="Look at that! Very nice.",gone="Only you see it. In a minute, it's gone.",no="No problem! I'll remember your smile.")
V=dict(man=('am_michael',1.08),light=('am_puck',1.10))
os.makedirs('/home/user/char/voice',exist_ok=True)
for w,(v,sp) in V.items():
    out={}
    for n,t in L.items():
        a,sr=k.create(t,voice=v,speed=(.72 if n=='cnt' else sp),lang='en-us'); a=a/np.abs(a).max()*.86
        nz=np.where(np.abs(a)>.012)[0]; a=a[max(0,nz[0]-900):nz[-1]+2400]
        f=f'/home/user/char/voice/{w}-{n}'; sf.write(f+'.wav',a,sr); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f+'.wav','-ac','1','-b:a','48k',f+'.mp3'],check=True)
        out[n]=dict(t=t,s=round(len(a)/sr,2),d=base64.b64encode(open(f+'.mp3','rb').read()).decode())
    json.dump(out,open(f'/home/user/char/voice/{w}.json','w')); print(w,{n:x['s'] for n,x in out.items()},os.path.getsize(f'/home/user/char/voice/{w}.json')//1024,'KB')
