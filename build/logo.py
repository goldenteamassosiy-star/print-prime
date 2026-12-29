# Print Prime logosini PNG'dan SVG'ga o'tkazadi
import numpy as np, potrace
from PIL import Image
im=Image.open('/tmp/claude-0/-home-user/2ed691cb-0d8c-57db-ab32-e90682cee002/images/1.png').convert('RGB').resize((2560,2560),Image.LANCZOS)
a=np.asarray(im).astype(float);d=lambda c:np.sqrt(((a-np.array(c))**2).sum(2))
teal,ind,plum=d((72,178,164)),d((46,49,145)),d((67,58,99))
dark=np.minimum(ind,plum)<teal
split=int(2560*.64)
yy,xx=np.mgrid[0:2560,0:2560]
isplum=dark&(plum<ind)
# siyohrang bo'lak faqat chap yuqorida, chegaradagi shovqinni olib tashlaymiz
isplum&=(xx<1300)&(yy<1060)
def path(m,tol=.9):
    out=[]
    f=lambda p:f'{p.x/4:.1f} {p.y/4:.1f}'
    for c in potrace.Bitmap(~m).trace(turdsize=400,alphamax=1.0,opttolerance=tol):
        s='M'+f(c.start_point)
        for g in c.segments: s+=('L'+f(g.c)+'L'+f(g.end_point)) if g.is_corner else ('C'+f(g.c1)+' '+f(g.c2)+' '+f(g.end_point))
        out.append(s+'Z')
    return ''.join(out)
mark=dark&(yy<split);word=dark&(yy>=split)
from collections import deque
P=path(isplum);I=path(mark&~isplum);W=path(word)
for n,m in (('mark',mark),('word',word)):
    y,x=np.where(m);print(n,x.min()/4,y.min()/4,x.max()/4,y.max()/4)
mk=f'<path fill="#433a63" fill-rule="evenodd" d="{P}"/><path fill="#2e3191" fill-rule="evenodd" d="{I}"/>'
wd=f'<path fill="#2e3191" fill-rule="evenodd" d="{W}"/>'
open('site/logo-mark.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="112 112 418 278">{mk}</svg>')
open('site/logo.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="112 112 418 416">{mk}{wd}</svg>')
# yotiq variant: belgi chapda, yozuv o'ngda
open('site/logo-row.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="112 112 1010 278">{mk}<g transform="translate(405 -378) scale(1.32)">{wd}</g></svg>')
