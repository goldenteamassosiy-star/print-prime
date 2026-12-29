# Print Prime ishlaridan showreel: haqiqiy dizaynlar, build/reel5.py
import subprocess,json
import numpy as np
from PIL import Image
S='site/';W,H,F=1280,720,25
TEAL,IND,MINT=(72,178,164),(46,49,145),(201,235,229)
C={};load=lambda i:C.setdefault(i,Image.open(f'{S}img/{i:03d}.webp').convert('RGB'))
eo=lambda t:1-(1-min(1,max(0,t)))**4
def full(i,t,k,z0=1.0,z1=1.14,cx=.5,cy=.5):
    im=load(i);iw,ih=im.size;z=z0+(z1-z0)*t+(1-eo(k/7))*.3;s=max(W/iw,H/ih)*z;w,h=W/s,H/s
    x=min(max(cx*iw-w/2,0),iw-w);y=min(max(cy*ih-h/2,0),ih-h);return im.transform((W,H),Image.AFFINE,(w/W,0,x,0,h/H,y),Image.BICUBIC)
def row(ids,bg,t,k,n,prev):
    cv=Image.new('RGB',(W,H),bg)
    if prev is not None and k<6: # yangi fon pastdan ko'tariladi
        e=eo(k/6);b=prev.copy();b.paste(cv,(0,int(H*(1-e))));cv=b
    m=len(ids);gap=26;hh=min(600,int((W-gap*(m+1))/sum(load(i).width/load(i).height for i in ids)));ws=[int(load(i).width/load(i).height*hh) for i in ids];x=(W-sum(ws)-gap*(m-1))//2
    for j,i in enumerate(ids):
        a=eo((k-3-j*2)/11);out=eo(0) if k<n-6 else ((k-n+6)/6)**3
        y=(H-hh)//2+int((1-a)*(H if j%2 else -H))-int(out*H*(1 if j%2 else -1))+int((.5-t)*24*(1 if j%2 else -1))
        cv.paste(load(i).resize((ws[j],hh),Image.LANCZOS),(x,y));x+=ws[j]+gap
    return cv
def dog(i,k):
    im=load(i);bg=im.getpixel((6,im.height//2));cv=Image.new('RGB',(W,H),bg);s=int(H*(1.05-.05*eo(k/3)));q=im.resize((s,s),Image.LANCZOS);cv.paste(q,((W-s)//2,(H-s)//2));return cv
def end(k,prev):
    cv=Image.new('RGB',(W,H),MINT)
    if k<6:b=prev.copy();b.paste(cv,(0,int(H*(1-eo(k/6)))));cv=b
    L=Image.open('/tmp/logo.png');z=.8+.12*eo((k-4)/14);L=L.resize((int(L.width*z),int(L.height*z)),Image.LANCZOS)
    if k>3:cv.paste(L,((W-L.width)//2,(H-L.height)//2+int((1-eo((k-4)/12))*90)),L)
    return cv
cuts=[('row',44,[41,54,51,59],IND),('dogs',60,list(range(66,76))),('full',20,86,1,1.14,.5,.5),('full',18,83,1.3,1.05,.45,.5),('full',16,79,1,1.15,.5,.5),
('row',46,[111,112,113,114,115],TEAL),('full',20,153,1.0,1.12,.5,.5),('full',18,159,1.25,1.05,.5,.5),('full',20,154,1.0,1.15,.5,.55),('row',42,[104,106,109],MINT),('full',20,139,1.0,1.12,.5,.5),('full',18,91,1.15,1.0,.5,.5),('end',38)]
if __name__=='__main__':
    enc=lambda ext,a:subprocess.Popen(['ffmpeg','-y','-loglevel','error','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(F),'-i','-',*a,'-pix_fmt','yuv420p',S+'video/reel.'+ext],stdin=subprocess.PIPE)
    P=[enc('mp4',['-c:v','libx264','-preset','medium','-crf','24','-movflags','+faststart']),enc('webm',['-c:v','libvpx-vp9','-crf','36','-b:v','0','-deadline','realtime','-cpu-used','6','-row-mt','1'])]
    prev=None;n=0
    for c in cuts:
        hold=prev
        for k in range(c[1]):
            t=k/c[1]
            im=row(c[2],c[3],t,k,c[1],hold) if c[0]=='row' else dog(c[2][k//6],k%6) if c[0]=='dogs' else full(c[2],t,k,*c[3:]) if c[0]=='full' else end(k,hold)
            if n==24: im.save(S+'video/reel.jpg',quality=84)
            for p in P:p.stdin.write(im.tobytes())
            prev=im;n+=1
    for p in P:p.stdin.close();p.wait()
    th=lambda c:{'row':lambda:c[2][0],'dogs':lambda:c[2][1],'full':lambda:c[2],'end':lambda:0}[c[0]]()
    print(n/F,json.dumps([[c[1],th(c)] for c in cuts]))
