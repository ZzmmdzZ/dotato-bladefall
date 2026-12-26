from PIL import Image, ImageDraw, ImageFilter
from math import sin,cos,pi
from pathlib import Path
import numpy as np
from random import Random
import json
store=Path('site')
# Material ramps: ink, occlusion, local color, key, sparkle
ramps='''
coal 17112a 241c39 3e3151 685572 9481ab
iron 1b1633 303053 4e5b81 879bc0 d4f4ff
bone 301d38 825360 bf8d79 f9d4a7 fff8d5
gilt 4a2031 a74b26 e58828 ffd24d fff7ad
ice 142354 27439e 24a2e5 59f2ff f1ffff
moss 102237 133d41 157965 32c579 b5ff9b
leaf 132836 26543d 65a43d c1e74f fffabb
red 35132e 832030 dd3042 ff6b4a ffd288
flame 6c1234 c92a22 ff701c ffb829 fff8ad
blue 17163d 252970 4451c3 549afe a1e6ff
pink 3f113c 86205d f03987 ff8fb7 ffe6db
vio 251442 551e83 9135cd d181f7 ffe4ff
skin 612437 b44e47 e68a62 ffc582 fff0bd
snow 2a2b54 466293 869ed5 c5e3ff fffeff
wood 2c142e 623046 a65139 db9154 ffd98d
jade 18213c 184c5b 168896 32eed6 eaffff
'''
PAL={k:['#'+i for i in c] for k,*c in (r.split() for r in ramps.strip().splitlines())};K='#100d24';W='#fffee2'
def color(c):return PAL[c[:-1]][int(c[-1])] if c[0]!='#' else c
class Painter:
 def __init__(self,n):self.i=Image.new('RGBA',(n,n));self.d=ImageDraw.Draw(self.i);self.x=self.y=0
 def pt(self,t):return [(int(x+self.x),int(y+self.y)) for x,y in zip(t[::2],t[1::2])]
 def p(self,c,*v):self.d.polygon(self.pt(v),color(c))
 def l(self,c,*v,w=1):self.d.line(self.pt(v),color(c),width=w,joint='curve')
 def o(self,c,x,y,w,h):self.d.ellipse(self.pt([x-w,y-h,x+w,y+h]),color(c))
 def orb(self,c,x,y,w,h):
  for j in range(5):
   if j>min(w,h):break
   self.o(c+str(j),x-j//2,y-j//2,max(0,w-j-max(0,j-2)*int(w*.25)),max(0,h-j-max(0,j-2)*int(h*.25)))
  if min(w,h)>2:self.l(c+'4',x-1,y-h+2,x-2,y-h+3)
 def gem(self,c,x,y,r):
  self.p(K,x-r-1,y,x,y-r-2,x+r+1,y,x,y+r+2);self.p(c+'2',x-r,y,x,y-r-1,x+r,y,x,y+r+1);self.p(c+'4',x-r,y,x,y-r,x,y+1);self.l(W,x,y-1,x,y)
 def blade(self,c,x,y,a,b,r):
  t=((x-a)**2+(y-b)**2)**.5 or 1;u=round((y-b)/t*r);v=round((a-x)/t*r)
  self.p(c+'0',x+u,y+v,a,b,x-u,y-v,x,y+2);self.p(c+'2',x+u*.65,y+v*.65,a,b,x-u*.5,y-v*.5,x,y);self.p(c+'4',x+u*.65,y+v*.65,a,b,x,y);self.l(c+'3',a,b,(a+x)//2,(b+y)//2)
 def eyes(self,x,y,z,lit):
  for s in (-1,1):
   a=x+s*z;b=x+s*2
   self.p(K,a+s,y-3,b,y-1,b,y+2,a,y+2,a+s,y-1);self.l(lit+'3',a,y-1,a-s,y+1,b,y+1,w=2);self.l(W,a-s,y,a-2*s,y);self.l(K,a+s,y-3,b,y-1,w=2)
 def done(self):
  shadow=Image.new('RGBA',self.i.size,K);shadow.putalpha(self.i.getchannel('A').filter(ImageFilter.MaxFilter(3)));shadow.alpha_composite(self.i);return shadow
heroes=['medusa','axe','sniper','zeus','bristle']
styles=[['moss leaf gilt jade','jade moss snow leaf','ice blue snow ice','gilt red gilt jade'],['red iron gilt flame','red coal red pink','vio coal snow vio','red gilt gilt flame'],['wood moss gilt flame','blue iron jade pink','iron snow ice ice','vio red gilt flame'],['blue snow gilt ice','vio snow jade vio','red flame gilt flame','ice snow gilt gilt'],['wood bone iron flame','moss leaf jade leaf','blue ice snow ice','red gilt gilt flame']]
def hero(k,sk,f):
 c,h,g,j=styles[k][sk].split();a=Painter(64);p,l,o,b,d,m=a.p,a.l,a.o,a.blade,a.orb,a.gem
 run=4<=f<10;atk=f>=10;fly=round(sin(f*pi/2));beat=[0,1,0,-1][f%4] if not run else [0,-2,-1,0,-2,-1][f-4];walk=round(4*sin((f-4)*pi/3)) if run else 0
 wind=([0,-3,3,4,2,0][f-10] if atk else 0);a.y=beat;a.x=wind
 if sk>=2:
  for s in (-1,1):
   for i in range(4):
    b(g if sk==3 else j,30+s*13,32+i*3,30+s*(28-i*2),9+9*i+fly,5)
    l(j+'3',30+s*18,30+i*2,30+s*(27-i*2),13+9*i+fly)
 if sk==3:
  for z in range(9):
   x=int(30+cos(z*pi/8)*21);y=int(24-sin(z*pi/8)*21);b('gilt',x,y,x+round(cos(z*pi/8)*3),y-3,2)
 if k==0:
  # animated scaled tail, belly scutes
  l(K,28,53,14,53,8,48,9,42+fly,13,40+fly,w=9);l(c+'2',28,51,14,51,9,47,9,42+fly,13,40+fly,w=6);l(c+'3',21,50,13,49,8,45,10,41+fly,13,40+fly);m(g,13,40+fly,2)
  d(c,30,51,14,7);d(c,35,51,10,6);p(h+'2',26,37,37,37,35,43,42,51,40,55,29,55,23,48);p(h+'3',29,42,34,44,39,51,36,54,30,52);l(h+'1',26,46,35,46,38,48);l(h+'1',27,50,36,51,40,53)
 else:
  p(c+'0',21,30,37,31,43,53,31,48,15,55,18,49,7,51,15,45,9,44,16,40);p(c+'2',21,32,26,42,13,48,18,43,13,44);l(c+'3',12,48,18,42,16,42,22,37)
  for s in (1,-1):
   y=51-beat-(max(0,s*walk) if run else 0);x=29+s*(8+walk);l('coal1',29+s*6,40,x,y,w=8);d('iron' if k==1 else c,x,y,6,6);d('coal',x+1,y+4,7,3);l(g+'2',x-4,y-2,x+3,y-1,x+5,y-2,w=2);l(g+'4',x-4,y-3,x-1,y-2)
 d(c,29,36,13,13);p(c+'1',20,32,37,33,36,43,32,49,25,44);l(g+'3',23,36,32,41,39,35,w=2);l('wood0',21,41,34,44,40,42,w=4);l(g+'2',22,41,34,43,40,41);m(g,32,43,3)
 if k==0:
  for i,(x,y) in enumerate([(12,28),(18,14),(27,11),(40,13),(14,21),(10,34)]):
   y+=(-1)**i*fly;l(c+'0',23,31,x+4,y+5,x,y,w=8);l(c+'2',23,30,x+3,y+4,x,y,w=6);d(c,x,y,5,4);l(h+'3',x-4,y-1,x-1,y,w=2);l(K,x-4,y+2,x,y+3)
 if k==4:
  for i in range(7):b(h,20+i,32-i,4+3*i,32-i*5+fly,6)
 # pauldrons
 for s in (1,-1):
  x=30+s*13;y=32+(2 if s<0 else 0);d('iron' if k==1 else c,x,y,8,7)
  if k in [1,4] or sk>0:
   for i in range(2):b(g,x+3*s*i,y-3,x+s*(4+i*6),y-12+i*5,4)
  l(g+'1',x-6,y+1,x,y+4,x+6,y+1,w=3);l(g+'3',x-6,y,x,y+3,x+6,y);m(j,x,y,2)
 d(c if k in (0,1) else 'skin' if k!=4 else 'wood',31,23,13,12)
 if k==0:
  p(c+'1',16,23,20,13,32,10,44,15,47,23,38,18,32,22,26,19,20,30,17,31);p(g+'1',17,12,27,16,32,5,37,15,45,12,40,19,32,24,22,19);l(g+'3',18,13,27,17,32,7,37,17,44,13,w=2);l(g+'4',23,16,28,18,32,9);m(j,32,16,4);p(c+'2',25,20,31,23,41,20,42,25,38,30,33,32,27,28);a.eyes(34,24,7,h);l(K,33,29,37,29);l(h+'3',28,31,35,32,40,30);l(g+'3',21,29,28,35,35,36,40,32,w=2);m(j,32,36,3)
 elif k==1:
  p('coal0',17,25,14,19,17,9,26,6,24,3,35,6,44,10,47,18,41,16,39,17,31,14,24,17,22,23);p('coal2',16,17,20,10,26,9,25,5,36,9,42,13,31,10,24,14,24,12);l('iron2',18,15,22,11,27,10);a.eyes(34,22,8,j);p('coal1',20,24,27,29,32,26,39,27,43,24,43,31,37,38,37,35,31,39,29,35,22,32);p('coal2',23,27,29,30,34,29,40,29,36,34,30,33);l('bone3',31,30,38,30,40,28,w=2);l(K,23,29,29,33,35,35,38,33);l('red1',39,18,35,21,35,24);l('red3',34,23,33,26,37,25)
 elif k==2:
  d(h,28,17,15,11);p(h+'1',16,15,8,23,16,21,21,24,34,21,46,19,49,16,36,15,23,16);l(g+'3',14,19,22,18,33,18,44,16);b(g,18,14,10,4+fly,4);m(g,20,14,3)
  p('snow2',19,24,22,34,26,33,32,41,34,36,37,39,43,32,48,30,44,25);p('snow4',22,26,27,28,34,27,41,28,44,27,38,32,36,31,35,36,32,32,30,34)
  for x in [28,41]:d(g,x,22,7,6);d(j,x+1,22,5,4);l(W,x-1,22,x+1,20,w=2)
  o('skin2',35,27,4,2);l('skin3',33,26,36,26)
 elif k==3:
  p(h+'2',18,29,14,21,11,13,18,15,15,6,25,10,32,3,42,9,49,10,45,13,47,19,38,15,31,19,25,15);p(h+'4',14,15,19,17,18,9,25,12,32,5,42,11,37,11,40,14,30,11,23,16,21,14,21,22);m(g,32,14,3);a.eyes(34,22,8,j)
  p(h+'2',20,23,21,32,14,37,24,35,22,42,30,39,31,47,39,40,39,43,45,35,44,30,47,33,43,25,37,27,33,24,29,27,24,28);p(h+'4',19,35,27,28,33,26,38,28,43,26,46,31,39,30,41,33,35,40,36,35,32,41,31,34,26,38,28,32);l(h+'1',29,31,34,29,38,30)
 else:
  for u in range(4):b('wood',23+u*4,17,13+u*8,10-u%2*4,5)
  a.eyes(35,22,8,j);d('skin',38,29,8,5);o(K,36,29,1,2);o(K,42,29,1,2);b('bone',31,33,26,25,3);b('bone',43,34,48,26,3);l(g+'2',22,22,20,28,25,29,26,27,w=2)
 a.x=round(.5*wind);a.y+=fly if not run else 1
 if k==0:
  l('bone2',48,17,26+wind,38,43,55);p(g+'0',45,14,54,24,52,29,58,37,52,42,53,47,42,56,46,48,46,40,50,36,46,29,49,26);l(g+'3',46,16,52,24,49,28,55,36,49,42,50,46,43,54,w=2);l(g+'4',47,18,51,24,49,28,51,31);l(g+'2',20+wind,38,59,36,w=2);l(W,24+wind,37,57,36);b(j,54,36,61,36,4);m(j,53,36,3);d(c,24+wind,38,4,4);d(g,45,38,4,4)
 elif k==1:
  l(K,21,49,54,28,w=6);l('wood2',21,49,55,27,w=3);l(g+'3',21,48,55,26);d(g,20,50,4,3);p(K,45,18,57,12,56,21,61,27,61,39,54,48,41,50,47,43,49,34,43,31,49,26);p(h+'2',48,19,55,15,54,22,59,28,59,38,53,46,45,48,51,39,50,33,45,31,51,26);p(h+'3',57,28,60,29,58,38,52,45,45,48,54,38);l(h+'4',60,31,59,38,53,45,46,48,w=2);l(j+'3',52,23,55,30,53,36,55,37);m(j,51,29,4);d('red',30,44,5,4)
 elif k==2:
  l(K,14,47,37,41,58,38,w=10);l('wood2',14,46,38,40,w=6);l('iron2',32,41,60,37,w=6);l('iron4',34,39,59,35);l(K,37,35,50,33,w=6);l('iron2',37,34,50,32,w=3);d(g,50,32,4,4);o(j+'3',51,32,2,2);l(g+'2',46,37,47,41,w=3);l(g+'4',45,37,46,40);d('iron',58,37,4,5);o(K,59,38,2,3);d('wood',26,44,5,4);d('wood',40,44,4,4)
 elif k==3:
  d(g,16,37,6,6);d(j,13,38,5,5);d(g,47,37,6,6);p(j+'2',60,14,46,26,52,26,44,36,50,36,40,53,59,32,53,32,60,22,54,23);l(W,58,17,50,25,55,25,47,34,54,34,43,49,w=2);l(j+'4',8,28,14,33,10,33,16,42,11,42,19,50)
 else:
  d('wood',19,40,6,6);d(g,17,42,7,6);m(j,16,42,3);d('wood',44,40,6,5);l('wood0',40,50,54,32,w=6);l('wood3',40,49,54,31,w=3);d(g,53,30,7,7)
  for z in range(6):b(h,53+round(4*cos(z)),30+round(4*sin(z)),53+round(9*cos(z)),30+round(11*sin(z)),3)
  m(j,53,30,3)
 return a.done()

def make_heroes():
 sheet=Image.new('RGBA',(64*16,64*20));proof=Image.new('RGBA',(64*5,64*4),'#254450')
 for k in range(5):
  for sk in range(4):
   for f in range(16):
    im=hero(k,sk,f);sheet.paste(im,(64*f,64*(k*4+sk)))
    if f==0:proof.paste(im,(k*64,sk*64),im)
 sheet.save(store/'champions.webp',lossless=True);proof.resize((960,768),0).save('champ.png')
if __name__=='__main__':make_heroes()
