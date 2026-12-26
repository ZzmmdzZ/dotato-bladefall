from PIL import Image,ImageDraw,ImageFilter
from math import sin,cos,pi,hypot
from pathlib import Path
from random import Random
import numpy as np
from scipy.ndimage import zoom
S=544;Y,X=np.mgrid[-272:272,-272:272];R=np.hypot(X,Y);A=np.arctan2(Y,X);out=Path('site')
themes=['193641 255246 347054 54884e 8eaf4f c7e95b 51e6e0','1b2942 233d53 266570 41838a 61b0ab 96e3bd ff7958','221b3a 33304f 45445d 555e67 90a45a b2f62c e3ff6a','221e39 373856 4c4f6a 606581 788ca0 bbab9e 9aeafe','1a1d36 343149 514457 74596b 936e63 c99464 ffb958','172338 283a52 3a5163 4c697a 62929e 8fcbcc 43ffdc','261932 472039 672a38 883c39 bb5534 ff9742 ff5c1b','202048 33366e 454d88 596bb0 6bacba a1d9df 71ffff','161634 292244 453365 605088 896fb8 dd95ff f651fc','302136 463041 704047 995b46 d78636 f4d14f 61ffcb']
def rgb(c):return np.array(list(bytes.fromhex(c)),float)
def blend(a,b,t):return tuple(np.int32(np.array(a)*(1-t)+np.array(b)*t))
def noise(r,n):return zoom(r.normal(size=(n,n)),S/n,order=2)
def ground(k):
 rng=np.random.default_rng(k+392);rr=Random(k*831);ri=rr.randint;pick=rr.choice
 pal=np.array([rgb(z)for z in themes[k].split()]);c0,c1,c2,c3,c4,c5,light=pal
 cloud=noise(rng,11);n=noise(rng,32);hi=noise(rng,168);n2=noise(rng,79);grain=noise(rng,300)
 river=np.sin(Y/60)*35+11*np.cos(Y/30);u=abs(X+river+6*n);v=abs(Y+np.sin(X/47)*36+n*5);brick=k in (3,4,5,7,8,9)
 if k==0:path=np.minimum(u,v)<32+n2*1.8
 if k==1:path=(abs(X+river+3*n)>124+hi*3)|(np.abs(Y-16*n)<20)|(np.abs(Y-145)<20)|(abs(Y+145)<20)
 if k==2:path=abs(R-134+15*n+5*n2)<31
 if k==3:path=abs(X+Y)<46+n*8
 if k==4:path=(abs(X)%128<48)|(abs(Y)%128<48)
 if k==5:path=(R<134+n*12)|(np.minimum(u,v)<30)
 if k==6:path=(abs(cloud+n*.25+n2*.12)>.29)|(R<104)
 if k==7:path=(abs(Y-X)<28)|(abs(Y+X)<28)|(R<80)
 if k==8:path=np.sin(4*A+R*.018+n*.2)>.1
 if k==9:path=(abs(X)<72)|(abs(Y)<72)|(abs(R-154)<35)
 path|=R<85+n*5+hi*2
 field=cloud*.58+n*.6+n2*.26+hi*.2+grain*.1
 f=np.digitize(field,[-1.3,-.6,-.1,.48,1.12,1.9]);g=np.array([blend(c1,c2,.2),blend(c1,c2,.49),blend(c1,c2,.7),blend(c1,c2,.92),blend(c2,c3,.4),blend(c2,c3,.68),blend(c3,c4,.18)])[f].astype('uint8')
 rocks=np.clip(np.floor((field+1.3)*2.25),0,6)
 if brick or k in [0,1]:
  xx=X+np.floor_divide(Y,14)*14; seam=((xx%28)==0)|((Y%14)==0)|((xx%28==1)&(Y%14<2));ledge=(xx%28==2)|(Y%14==1)
  rocks+=np.sin(xx//28*37+Y//14*61)*.75;rocks[seam]-=2;rocks[ledge]+=1
 rock=blend(c2,[125,133,146],.4);stone=np.clip(np.array(rock)[None,None,:]+(rocks[:,:,None]-3)*3.1,0,255)
 g[path]=stone[path];
 if k in [1,6]:
  pool=~path;wave=np.sin(Y*2+.6*n2+hi*.6+np.sin(X*.1));water=blend(c1,light,.22 if k==6 else .2);g[pool]=np.clip(np.array(water)+(n[pool,None]+wave[pool,None]*.55)*9,0,254);edge=pool&np.roll(path,3,0);g[edge]=blend(c2,light,.55);g[pool&((hi+wave)>2.3)]=blend(water,light,.5)
 im=Image.fromarray(g);dr=ImageDraw.Draw(im);pl=dr.polygon;ln=dr.line;box=dr.rectangle;dot=dr.point
 def moss(x,y,col,w=6):
  for _ in range(w):
   i=ri(x-w,x+w);j=ri(y-w//2,y+w//2);ln((i,j,i+ri(1,4),j),col)
 for _ in range(470):
  x,y=ri(20,520),ri(20,520);s=ri(4,18)
  if path[y,x] and k!=6:
   co=g[y,x];u=blend(co,c0,.28);m=blend(co,c5,.11);pts=[(x,y-1),(x+3,y-3),(x+s-1,y-3),(x+s+2,y),(x+s,y+3),(x+2,y+3)];pl(pts,blend(co,c4,.08),u);ln(pts[:3],m)
   if s>9:ln((x+6,y-3,x+4,y,x+6,y+1),u)
  elif k not in [1,6]:
   moss(x,y,blend(g[y,x],c0,.23),ri(3,10))
   for a in range(ri(2,6)):
    f1=ri(-4,5);u=ri(2,5);ln((x+f1,y,x+f1*1.5,y-u),blend(g[y,x],c4,.47));dot((x+f1*1.5,y-u),blend(c4,c5,.35))
   if s<6 and R[y,x]>101:
    for j in range(3):dot((x+ri(-5,5),y-ri(1,6)),pick(['#fffab3','#ffd352','#ff99a2']))
 # Cracked guardian carved into pavement. Artwork is different in each realm.
 plate=Image.new('RGBA',im.size);p=ImageDraw.Draw(plate);lo=blend(c0,rock,.21);md=blend(rock,c0,.26);li=blend(rock,c5,.33)
 def shape(v,c):p.polygon([(272+x,272+y) for x,y in v],c)
 for i in range(20):
  w=pi*.1;pts=[(r*cos(i*w+a),r*sin(i*w+a)) for r,a in [(68,.012),(78,.012),(80,w/2),(78,w-.012),(68,w-.012)]];shape(pts,lo);shape([(x,y-2)for x,y in pts],pick([md,md,blend(md,li,.24)]));u=i*w+w/2
  if i%2==0:shape([(cos(u+a)*r,sin(u+a)*r-2) for r,a in [(69,0),(73,.055),(78,0),(73,-.055)]],li)
 def relief(side,v,c):shape([(side*x,y)for x,y in v],c)
 for side in [-1,1]:
  def tile(c,*t):relief(side,list(zip(t[0::2],t[1::2])),c)
  if k in [0,3,6,9]:
   tile(lo,0,-34,23,-26,31,-30,47,-50,52,-33,47,-11,32,3,27,24,13,29,12,41,0,53)
   tile(md,0,-33,24,-24,29,0,21,22,10,25,8,37,0,47);tile(li,0,-33,26,-24,30,-16,18,-19,8,-18)
   tile(md,28,-19,44,-38,48,-27,43,-14,31,-4);tile(li,28,-18,46,-45,38,-22)
   tile(lo,5,3,11,-7,28,-9,18,6,12,10);tile(tuple(light.astype(int)),10,1,16,-4,25,-6,16,2);tile(li,24,17,12,19,13,26)
   tile(lo,0,7,6,20,0,17);tile(lo,5,30,7,30,6,38)
  elif k in [2,5,8]:
   tile(lo,0,-53,15,-23,34,-37,28,-13,58,-8,38,13,45,29,20,22,0,52);tile(li,0,-50,11,-18,0,8);tile(md,0,47,7,14,22,8,13,28);tile(md,13,-5,31,-20,26,-8,49,-4,20,8);tile(tuple(light.astype(int)),0,-13,7,0,0,11)
  else:
   for z in range(3):
    tile(lo,0,-40+z*22,26,-24+z*22,54,-37+z*22,40,-12+z*22,0,5+z*22);tile(md,0,-37+z*22,31,-17+z*22,48,-28+z*22,39,-15+z*22,0,z*22);tile(li,0,-40+z*22,31,-19+z*22,18,-22+z*22,0,-34+z*22)
   tile(lo,0,-24,19,-4,0,34);tile(tuple(light.astype(int)),0,-13,10,-3,0,18)
 for i in range(28):
  x,y=ri(212,332),ri(212,332);p.line((x,y,x-6,y+8,x-2,y+9,x-5,y+13),lo)
 alpha=np.asarray(plate)[:,:,3]*np.clip(.48+.1*n+.08*n2+.11*hi,.03,.72);im.paste(plate,(0,0),Image.fromarray(alpha.astype('uint8')))
 for _ in range(100):
  u=rr.random()*6.28;v=ri(60,90);x=272+int(cos(u)*v);y=272+int(sin(u)*v)
  if n[y,x]>.25:moss(x,y,blend(c1,c3,.45),ri(2,6));moss(x,y-2,blend(c2,c4,.4),ri(1,4))
 # parapets, lanterns and thick canopy frame
 for z in range(4):
  dr=ImageDraw.Draw(im);box,ln=dr.rectangle,dr.line;box((0,0,S,23),tuple(map(int,c0)))
  for x in range(0,S,18):
   y=ri(25,28);box((x,18,x+16,y+1),blend(c0,c1,.2));box((x,17,x+15,y-3),blend(c1,c3,rr.random()*.6));ln((x+1,18,x+15,18),blend(c3,c4,.35));ln((x+3,y-4,x+14,y-4),blend(c2,c0,.54));moss(x,26,blend(c0,c2,.43),ri(2,6))
  for x in range(10,540,49):
   y=ri(2,12)
   if k in [0,1,2,3,7,9]:
    for j in range(18):
     i=x+ri(-22,22);j1=ri(-5,9)+y;r=ri(4,10)
     for a1,cc in enumerate([c0,c1,c2,c3]):
      h1=j1-2*a1;dr.ellipse((i-r,h1-r*.7,i+r,h1+r*.7),tuple(map(int,cc)))
     moss(i,j1-8,blend(c3,c4,.65),r);moss(i,j1-10,blend(c4,c5,.3),3)
   else:
    for i in range(7):
     dx=x+ri(-19,19);dy=ri(11,27);dr.polygon([(dx-5,1),(dx+3,0),(dx+4,13),(dx,dy)],blend(c2,c3,rr.random()));ln((dx+2,1,dx,dy),blend(c4,light,.24))
  for x in range(42,S,92):
   box((x-9,10,x+9,29),blend(c0,c1,.25));box((x-7,10,x+7,26),blend(c1,c3,.63));box((x-5,11,x+5,23),blend(c0,c1,.44));ln((x-7,25,x+6,25),blend(c4,light,.49));ln((x,11,x,19),tuple(map(int,light)),width=5);ln((x,9,x,15),'#ffffdf',width=3)
  im=im.transpose(Image.Transpose.ROTATE_90)
 fade=np.clip((np.maximum(abs(X),abs(Y))-167)/94,0,1)*.32;g=np.asarray(im)*(1-fade[:,:,None]);im=Image.fromarray(g.astype('uint8'));im.save(out/f'grove{k}.webp',lossless=True,method=4);return im
if __name__=='__main__':
 pr=Image.new('RGB',(1088,544));
 for k in range(10):
  im=ground(k)
  if k<8:pr.paste(im.resize((272,272),0),(k%4*272,k//4*272))
 pr.save('realms.png')
