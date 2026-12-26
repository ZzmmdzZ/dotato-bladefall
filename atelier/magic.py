from units import *
from scipy.ndimage import gaussian_filter, zoom
from math import atan2
# Bake stylized high-contrast subeffects from signed fields; no fragment shading on device.
N=96;Y,X=np.mgrid[-48:48,-48:48];R=np.hypot(X,Y);A=np.arctan2(Y,X)
F=np.random.default_rng(32)
noise=sum(zoom(F.normal(size=(n,n)),96/n)*w for n,w in [(8,.46),(16,.3),(32,.25),(64,.12)])
keys='spark crit shot venom gold hex flame slash whorl ice void blaze rocks arc thunder shock heal vine gale eye quill sand ichor blood stain toxic dust seal danger barrier crown spawn loot mend snake shard ember cleave salts bomb curse'.split()
colors='flame red gilt leaf gilt vio red ice red ice vio flame wood ice blue ice moss leaf jade leaf gilt bone pink red red moss bone gilt red jade gilt red gilt moss leaf ice red red moss flame vio'.split()
def img(kind,col,f):
 rng=Random(775);rand=rng.random;t=f/10;v=1-(1-t)**2;loop=f*pi/5
 a=Painter(N);p,l,o,b,d,m=a.p,a.l,a.o,a.blade,a.orb,a.gem;a.x=a.y=N//2
 def field(q,alpha=1,c=col):
  q=np.nan_to_num(q);rgb=np.array([list(bytes.fromhex(z[1:])) for z in PAL[c]])[np.clip(np.int32(q*5),0,4)];op=np.clip((q-.02)*550,0,255)*alpha
  a.i.alpha_composite(Image.fromarray(np.dstack((rgb,op)).astype('uint8')))
 def sparks(n,g=1):
  for i in range(n):
   u=rand()*6.28;rr=(15+rand()*30)*v;dx,dy=rr*cos(u),rr*sin(u);sz=rand()*3.5+1;x=round(dx);y=round(dy+14*t*t*g);w=sz*(1-t)
   if w>.85:
    l(col+'2',x-dx*.26,y-dy*.26-2,x,y,w=2);l(W,x-dx*.16,y-dy*.16-1,x,y)
    if sz>4 and t<.6:l(W,x,y-2,x,y+2);l(W,x-1,y,x+1,y)
 if kind in ['spark','crit','shot','shock','loot']:
  sparks(33 if kind=='crit' else 18)
  for i in range(13):
   u=rand()*6.28;length=(15+rand()*30)*(1-t*.42);w=(rand()*5+1)*(1-t);x=length*cos(u);y=length*sin(u)
   if kind=='shot':x=abs(x);y*=.52
   if t<.65:b(col,v*x,v*y,x,y,w)
  u=abs(X)+abs(Y)*3;z=abs(X)*3+abs(Y)
  if kind=='crit':u=abs(Y+X*.64)*6+abs(X)*.56
  field(np.maximum(0,1.3-np.minimum(u,z)/max(1,31*(1-v)))+.8*np.maximum(0,1-R/15-t*2))
 elif kind=='shard':
  field(1.2-np.hypot(X-2,Y*1.25)/20+.35*noise)
  for i in range(8):
   u=2*pi*i/8+loop;b('ice',0,0,round(18*cos(u)),round(18*sin(u)),4)
  for j in range(6):
   x=-((8*j+2*f)%42);y=round(sin(4*j+loop)*7);m('blue',x,y,2)
  m('snow',3,0,7);l(W,-6,0,18,0,w=2)
 elif kind=='ember':
  field(1.25-np.abs(Y)/19+noise*.38)
  for j in range(3):
   u=4*j+f;q=1.3-np.abs(Y-10*np.sin(.18*X+u)*np.cos(X/33))/7;field(q,.8,'flame')
  l(W,-48,1,48,1,w=3);l('gilt4',-48,-1,48,-1,w=2)
 elif kind=='cleave':
  # Saw-toothed double axe sweep
  z=(A-loop*1.2)%(pi);q=1.26-np.abs(R-36+z*5)/(11-6*t)-z*.35+noise*.41
  field(q,1-t*.47);sparks(30)
  for j in range(2):
   u=j*pi+1.2*loop;C=cos(u);S=sin(u);b('gilt',C*37,S*37,C*33+S*17,S*33-C*17,7);m('flame',int(35*C),int(35*S),4)
 elif kind=='salts':
  for i in range(16):
   u=rand()*6.28;r=(20+24*rand())*v;x=round(cos(u)*r);y=round(sin(u)*r*.76+26*t*t-23*t)
   z=max(1,(1-t)*8*rand());d('moss',x,y,round(z+1),round(z+2));l('leaf3',x-1,y-2,x+1,y-3,w=2)
  field((1.2-R/42+noise*.92)*(R<43),1-t)
 elif kind=='bomb':
  y=-27+round(t*64);x=6-round(t*15)
  field(1.16-np.hypot(X-x,Y-y)/13+noise*.22);l('flame2',x+6,y-41,x,y,w=4);l('gilt4',x+3,y-21,x,y,w=2);d('coal',x,y,7,8);m('flame',x,y+2,4)
  for i in range(12):
   yy=y-((rand()*35+2*f)%28);xx=x+(rand()-.5)*13;l('gilt3',xx,yy,xx+1,yy+3)
 elif kind=='curse':
  u=A+loop;z=(u%(pi*.5));q=1.22-np.abs(R-34+z*5)/8-.59*z+noise*.27;field(q);sparks(12)
  d('vio',3,0,10,12);m('pink',2,0,7);l(W,0,-6,0,4,w=2)
 elif kind in ['venom','hex','gold','flame']:
  # right-facing comet on its own optical axis
  s=np.roll(noise,f*5,1);x=X-3+.85*s;y=Y+s*2
  q=1.34-np.hypot(x,y*1.2)/13
  field(np.maximum(q,(.87+x/51-abs(y+.14*x*np.sin(x*.25+loop))/12+s*.36)*(x<0)))
  for i in range(14):
   x=-int((rand()*46+f*3)%46);y=round((rand()-.5)*21);l(col+'3',x,y,x+3,y)
  if kind in ['venom','gold']:b('snow',8,0,21,0,6);l(W,-10,0,13,0)
 elif kind in ['whorl','slash','gale','void','vine','heal']:
  u=A+2.6*t-1.4*R/40
  for i in range(1 if kind=='slash' else 3):
   z=(u+i*2.094+.7+pi*2)%(pi*2);rr=R+(1.2+z)*np.roll(noise,3*f,1);r=19+22*v if kind!='slash' else 38-13*(1-v);width=(14 if i else 20)*(1-t)
   q=1.24-abs(rr-r+2*z)/max(1,width)-z*.47+noise*.13
   field(np.where(z<2.35,q,0))
  sparks(15,-1)
  if kind=='heal':
   for z in range(6):
    x=round(cos(z)*26);y=int(sin(z)*17-26*t+4);l('leaf3',x,y-4,x,y+4,w=3);l(W,x-3,y,x+3,y,w=2)
 elif kind in ['ice','rocks','quill','sand']:
  for i in range(25):
   u=i*6.28/25+rand()*.18;length=(25+rand()*20);x=length*cos(u);y=length*sin(u);w=rand()*4+2
   if f<9:
    z=min(1,.12+v);b(col,x*t*t,y*t*t,x*z,y*z,w*(1-t));l(W,x*z,y*z,x*(z-.09),y*(z-.09))
  sparks(20);field(.87-abs(R-35*v)/max(1,6-6*t)+noise*.44,1-t)
 elif kind in ['blaze','dust']:
  w=np.roll(noise,-3*f,0);q=np.zeros_like(noise)-2
  for n in range(24):
   u=rand()*6.28;r=rand()*28*v;cx=cos(u)*r;cy=sin(u)*r+6-t*(10+rand()*18);size=rand()*10+6
   q=np.maximum(q,1.2-np.hypot(X-cx,Y-cy)/size+.3*w-.85*t)
  field(q+.25*np.sin(6*A+2*R/12-4*t)*np.maximum(0,1-t*2),1-t*.55,'coal' if t>.65 else col);sparks(32)
 elif kind in ['mend','snake']:
  q=np.sin(X/9+loop)*(12 if kind=='snake' else 6)*np.cos(X/31);q2=np.cos(X/14+loop)*6*np.cos(X/31)
  field(np.maximum(1.24-np.abs(Y-q)/6,.92-np.abs(Y+q2)/4)+noise*.36)
  for z in range(6):
   x=int((z*16+f*2)%96-48);y=int(q[0,x+48]);o(W,x,y,1,1);l(col+'3',x-1,y-3,x,y+3)
  if kind=='snake':
   x=f*9-40;y=int(q[0,x+48]);d('moss',x,y,9,6);m('gilt',x+3,y-2,2);l('pink3',x+7,y,x+12,y)
 elif kind in ['arc','thunder']:
  rng.seed(981+f//2);vert=kind=='thunder'
  def bolt(x,y,vx,vy,count,level):
   last=(x,y)
   for i in range(1,count+1):
    px=x+vx*i/count+int((rand()-.5)*13)*(i<count);py=y+vy*i/count+int((rand()-.5)*14)*(i<count)
    l('blue2',*last,px,py,w=2+4*level);l('ice3',*last,px,py,w=1+3*level);l(W,*last,px,py,w=1+level)
    if level and i%2:bolt(px,py,(rand()-.5)*42,rand()*20,4,0)
    last=(px,py)
  if vert:bolt(3,-47,-3,68,8,1);a.y+=20;sparks(14)
  else:bolt(-48,0,96,0,10,1)
 elif kind=='eye':
  sy=max(1,16*sin(pi*(t+.05)));q=np.hypot(X*.72,Y*16/sy);field(np.maximum(1.15-abs(q-15)/4,1.1-q/16));sparks(22,0)
  p('leaf0',-38,0,-21,-sy*.85,-1,-sy,20,-sy*.83,38,0,20,sy*.75,-2,sy, -20,sy*.65);p('gilt3',-33,0,-10,-sy*.8,12,-sy*.8,32,0,10,sy*.85,-10,sy*.85);o('moss2',0,0,10,sy*.9);m('jade',0,0,8);p(K,0,-sy*.8,4,0,0,sy*.8,-4,0);o(W,-4,-3,2,2);l('leaf4',-43,-7,-34,-3,-19,-sy,-7,-sy-1,w=2);l('leaf4',43,-7,34,-3,19,-sy,7,-sy-1,w=2)
 elif kind in ['blood','ichor','toxic','stain']:
  for i in range(39):
   u=rand()*6.28;r=rand()*35+10;w=rand()**2*4+1;dx=r*cos(u);dy=r*sin(u);x=dx*v;y=dy*v*.84+31*t*t-18*t
   if kind=='stain':x*=.89;y=dy*v*.57;w*=1.3
   else:w*=1-t*.72
   if w>.6:
    if kind!='stain':l(col+'1',x-dx*(.24-.2*t),y-dy*.17-5*t,x,y,w=int(w)+1)
    o(col+'1',x,y,w,w*.76);o(col+'2',x-1,y-1,w*.66,w*.45)
    if w>2 and kind!='stain':l(col+'3',x-1,y-2,x,y-2)
  if kind=='stain':field(.75-R/30+noise*.59,.9)
 elif kind in ['seal','barrier','danger','spawn','crown']:
  z=A+loop*.1;wave=np.cos(z*10);rng.seed(117);u=np.roll(noise,3*f,0)
  q=np.maximum(.95-abs(R-42)*.57,.61-abs(R-34)*.6)+u*.3
  if kind=='barrier':q=np.maximum(q,.8-(45-R)/18+.15*np.sin(10*z)+noise*.28)*(R<45)
  if kind=='danger':q=np.maximum(q,(.26+u*.1)*(R<42))
  if kind=='spawn':q=np.maximum(q,.52-np.abs(R-34+v*26)/6)
  field(q,.97)
  for i in range(10):
   u=i*pi*.2+loop*.1;co=cos(u);si=sin(u);b(col,40*co,40*si,30*co,30*si,3)
   for z in range(3):
    u+=.14;r=39-rng.randint(0,4);l(col+'3',r*cos(u),r*sin(u),38*cos(u+.035),38*sin(u+.035))
  if kind in ['spawn','crown']:
   for i in range(13):
    x=round(35*cos(i));y=int((rand()*60-f*4)%55-30);l(col+'3',x,y,x,y+3);l(W,x-1,y+1,x+1,y+1)
 # precompute radiance as a small number of alpha steps
 px=np.array(a.i);mask=px[:,:,3].astype(float)/255
 if kind not in ['stain','blood','toxic','dust','ichor']:
  energy=mask*np.amax(px[:,:,:3],axis=2)/255
  glow=gaussian_filter(energy,2.2)*.85+gaussian_filter(energy,6)*.45
  glow=np.clip(glow*13,0,10).astype('uint8')*19
  light=Image.new('RGBA',a.i.size,PAL[col][2]);light.putalpha(Image.fromarray(glow));light.alpha_composite(a.i);return light
 return a.i
if __name__=='__main__':
 sheet=Image.new('RGBA',(960,96*len(keys)));proof=Image.new('RGBA',(96*7,96*6),'#203046')
 for n,(key,pal) in enumerate(zip(keys,colors)):
  for f in range(10):
   im=img(key,pal,f);sheet.paste(im,(96*f,96*n))
   if f==3:proof.paste(im,(n%7*96,n//7*96),im)
 sheet.crop((0,0,960,96*17)).save(store/'arc.webp',lossless=True);sheet.crop((0,96*17,960,96*35)).save(store/'nova.webp',lossless=True);sheet.crop((0,96*35,960,96*41)).save(store/'divine.webp',lossless=True);proof.resize((1008,864),0).save('magic.png');print(len(keys),len(colors))
