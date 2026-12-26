from world import *
from PIL import ImageOps
W,H=672,352;rr=Random(378);ri=rr.randint;pick=rr.choice;f=rr.random
img=Image.new('RGB',(W,H));dr=ImageDraw.Draw(img);P,L,B,O=dr.polygon,dr.line,dr.rectangle,dr.ellipse
stops=[(0,'172450'),(53,'5548a8'),(92,'bf66b1'),(130,'f99188'),(168,'ffe09a'),(196,'fff4b0'),(209,'eb7980'),(277,'714e97'),(350,'16182f')]
for (y,c),(z,d) in zip(stops,stops[1:]):
 for i in range(y,z):L((0,i,W,i),blend(rgb(c),rgb(d),(i-y)//2*2/(z-y)))
for i in range(250):
 x=ri(0,W);y=ri(0,121);L((x,y,x+ri(0,1),y),pick(['#b2b2f5','#695ac1','#ded2fc']))
 if i<24:L((x-1,y,x+1,y),'#fedeff');L((x,y-2,x,y+2),'#fedeff')
for j in range(68):
 x=ri(-45,W);y=ri(25,179);w=ri(12,60);c=blend(img.getpixel((max(x,0),y)),(248,136,163),.48);e=blend(c,(255,217,160),.62)
 if abs(x-340)<95:continue
 for i in range(10):
  u=x+ri(-w,w);z=ri(2,13);h1=y-ri(0,z);O((u-z*2,h1-z,u+z*2,h1+3),c)
  L((x-w-ri(0,17),y+i//3,x+w+ri(0,32),y+i//3),c);L((u-z,y+3,u+z,y+3),e)
# ember sun and cloud streaks
Y,X=np.mgrid[0:H,0:W];D=np.hypot(X-330,Y-148);px=np.array(img,dtype=float);a=np.exp(-(D/103)**2)*.81;px=px*(1-a[:,:,None])+np.array([255,180,100])*a[:,:,None];img=Image.fromarray(px.astype('uint8'));dr=ImageDraw.Draw(img);P,L,B,O=dr.polygon,dr.line,dr.rectangle,dr.ellipse
for r,c in [(72,'#ffb070'),(68,'#ffdf96'),(64,'#fff4ba')]:O((330-r,148-r,330+r,148+r),c)
for i in range(42):
 x=ri(190,394);y=ri(82,178);L((x,y,x+ri(10,92),y),pick(['#fff6ae','#ffd490']))
for x,y in [(148,35),(202,82),(515,28),(282,51)]:
 L((x,y,x+40,y-24),'#af8ada');L((x,y,x+16,y-10),'#ffc49f');L((x-2,y,x+2,y),'#fffbcf');L((x,y-2,x,y+2),'#fffbcf')
# Backlit jagged mountain ridges
for layer,col in enumerate(['#b05994','#814181','#543a7d','#29335c']):
 rng=np.random.default_rng(layer+9);h0=173+layer*16-67*np.abs(np.cos(np.arange(W)*.0046))**2
 base=h0+zoom(rng.normal(size=21),W/21)*11+zoom(rng.normal(size=96),7)*5+rng.normal(size=W)*1.2
 for x,h in enumerate(base):
  y=int(h);L((x,y,x,219),col)
  if base[x]-base[max(0,x-3)]>1:L((x,y,x,y+ri(1,10)),blend(rgb(col[1:]),(255,150,145),.32))
 for i in range(80):
  x=ri(2,668);y=int(base[x]+ri(2,19));z=ri(4,15);P((x-z*.24,y,x,y-z,x+z*.25,y),col)
# towers with shingled roofs, finials, firelit lancets
for x0,y0,z in [(99,174,1.22),(538,176,1.35),(241,187,.75),(424,184,.78)]:
 def tower(x,y,w,h):
  t=round(y-h);hue='#3d306b' if z>1 else '#633873';roof='#202455' if z>1 else '#462d65'
  B((x-w,t,x+w,y),hue);B((x,t,x+w,y),'#32275c');B((x-w,t,x-w+2,y),'#9f5882');L((x+w,t,x+w,y),'#110f34');L((x+(w if x<330 else -w),t,x+(w if x<330 else -w),y),'#ffa16d')
  for j in range(t+5,y-5,13):
   L((x-w,j+6,x+w,j+6),roof);L((x-w-1,j+5,x+w+1,j+5),'#764876');
   for u in range(x-w+2,x+w-1,4):L((u,j,u,j+3),pick(['#ffcf79','#ffc275','#171543','#dd735a']),width=1+int(w>9))
  t1=t-3*w-ri(2,12);P((x-w-4,t+2,x-w+2,t-6,x,t1,x+w-1,t-4,x+w+4,t+2),roof);P((x-w-3,t+1,x-w+2,t-6,x,t1,x-2,t-4),'#724475');L((x-w-4,t+2,x+w+4,t+2),'#c86673');L((x,t1-6,x,t1+6),'#231639');L((x,t1-7,x,t1-6),'#ffe4a8');P((x+1,t1-6,x+9,t1-7,x+17,t1-3,x+9,t1-4,x+1,t1-2),'#da375f');L((x+1,t1-6,x+9,t1-7,x+16,t1-4),'#ff8474')
 for j in range(9):
  x=x0+ri(-35,35);y=y0-5;w=ri(3,7);tower(x,y,w,int(z*ri(13,40)))
 tower(x0,y0,int(z*10),int(62*z));tower(x0+21,y0,7,int(39*z));tower(x0-16,y0,6,int(34*z));tower(x0+4,y0,6,int(25*z));
 for u in range(-55,55):
  x=x0+u;y=y0-15+int((abs(u)/14)**2)+ri(0,4);L((x,y,x,219),'#222044');L((x,y,x,y+ri(1,26)),pick(['#503771','#3c2c58','#2a2959']))
 for j in range(41):
  x=x0+ri(-45,45);r=ri(3,9);y=y0+ri(-14,7);O((x-r,y-r,x+r,y+r),'#282354');L((x-r+1,y-r+2,x+r-1,y-r+1),'#a84d70')
# lake, shattered sun reflections
for y in range(213,H):
 q=min(1,(y-213)/95);L((0,y,W,y),blend((226,123,151),(20,28,63),q**.56))
 for j in range(28):
  x=ri(0,W);u=abs(330-x);c=pick(['#fff8aa','#faa777','#ffbf99']) if u<ri(10,85) else pick(['#ec96c9','#804e99','#79539d']);L((x,y,x+ri(2,35),y),blend(img.getpixel((1,y)),rgb(c[1:]),f()*.95))
# foreground ruins and banks
for sx in [-1,1]:
 for j in range(3):
  base=228+j*36;left=336+sx*(105-14*j);col=['#332659','#212045','#12162e'][j]
  for i in range(255):
   x=left+sx*i;y=base-int(i*.32+5*sin(i*.07)+2*sin(i*.24))+ri(-2,2);L((x,y,x,360),col)
   if f()<.28:
    z=ri(9,29);P((x-4,y,x,y-z,x+5,y),col)
 for j in (0,1):
  x=336+sx*(170+j*99);y=203-j*57
  for i in range(-12,13):L((x+i,y,x+i,322),'#231934' if (i*sx)>0 else '#453057')
  for u in range(y,303,20):B((x-13,u,x+13,u+2),'#100f29');L((x-13,u+3,x+13,u+3),'#6a4463')
  for i in range(12):L((x+ri(-11,11),y,x+ri(-9,9),y-ri(0,11)),'#281e42')
  for u in range(4):
   B((x-17+u*2,y-10-u*4,x+17-u*2,y-7-u*4),'#0d132b');L((x-16+u*2,y-10-u*4,x+16-u*2,y-10-u*4),'#875464')
  for i in range(4):
   x1=x+ri(-6,6);z=ri(10,27);P((x1-6,y-22,x1-6,y-31,x1-2,y-30,x1+4,y-z-23,x1+3,y-36,x1+7,y-22),'#fa593a');O((x1-3,y-33,x1+3,y-23),'#ffe657')
# Receding ruined bridge
P((244,245,415,245,575,350,83,350),'#292442')
for y,w in [(245,88),(251,102),(260,119),(275,151),(298,186),(330,224)]:
 for x in range(330-w,330+w,31):
  z=ri(-2,2);B((x,y+z,x+30,y+18+z),'#181632');P((x+3,y+z,x+29,y+z,x+31,y+5+z,x+26,y+13+z,x-2,y+13+z),pick(['#47315c','#493052','#362950']));L((x+3,y+z,x+28,y+z),'#96617c')
# canopy and edge flowers
for side in (1,-1):
 for i in range(255):
  x=ri(0,256);y=205+int((x/256)**1.3*138)+ri(-12,115);x=x if side==1 else 672-x
  if y>364:continue
  r=ri(7,25)
  for j,col in enumerate(['#0a1127','#15233f','#183955','#22636c']):
   yy=y-j*3;O((x-r,yy-r*.7,x+r,yy+r*.7),col);L((x-r+3,int(yy-r*.6),x+r-6,int(yy-r*.6)),col)
  for z in range(26):
   i=x+ri(-r,r);u=y-int(r*.65)+ri(-11,5);L((i,u,i+ri(1,6),u-1),pick(['#216875','#329178','#376778','#174059']))
  if f()<.42:
   for z in range(4):
    i=x+ri(-r,r);u=y-int(r*.65)+ri(-13,1);O((i-1,u-1,i+1,u+1),pick(['#ffcd6d','#ff8872','#e55380']));L((i,u,i+1,u-1),'#ffe88b')
# Glowing fireflies in the near plane
for i in range(148):
 x=ri(2,665);y=ri(145,325);L((x,y,x+1,y-1),'#ffa349');
 if i%5==0:L((x-1,y,x+1,y),'#fff491');L((x,y-2,x,y+2),'#fff295')
img.save(out/'realm.webp',lossless=True)
# Hand cut stone on the podium, tiled rim and inlaid glyphs
p=Image.new('RGBA',(176,50));d=ImageDraw.Draw(p)
for j in range(19):
 t=j*pi/19;a=(j+1)*pi/19
 x=88+83*cos(t);y=17+14*sin(t);u=88+83*cos(a);v=17+14*sin(a);z=ri(8,13)
 d.polygon([(x,y),(u,v),(u,v+z),(x,y+z+2)],pick(['#343360','#4a4372','#3b4c70']),'#0c172f');d.line([(x,y+5),(u,v+5)],'#99706a')
 if j%3==0:d.line([(x-1,y+3),(x-1,y+6)],'#fda73c',width=2)
for i,c in enumerate(['#121531','#e98b40','#ffed8a','#712e49','#243357','#68ccc1','#15223d','#4c5671','#252946']):d.ellipse((4+i*3,1+i,171-i*3,33-i),c)
for i in range(30):
 x=88+64*cos(i*pi/15);y=17+10*sin(i*pi/15);d.polygon((x,y-1,x+3,y,x,y+1,x-3,y),'#fed672')
p.save(out/'plinth.webp',lossless=True)
