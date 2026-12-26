from units import *
# Four two-form guardian rigs, exported as 80px cells
N=80
sheet=Image.new('RGBA',(N*10,N*8));proof=Image.new('RGBA',(N*4,N*2),'#3c5261')
for k in range(4):
 for rage in (0,1):
  for f in range(10):
   a=Painter(N);p,l,o,b,d,m=a.p,a.l,a.o,a.blade,a.orb,a.gem
   c=['red','blue','vio','moss'][k];shell=['coal','iron','snow','wood'][k];fire=['flame','ice','pink','leaf'][k] if not rage else 'flame';gem='gilt' if rage else ['bone','snow','gilt','jade'][k]
   rise=[0,2,1,0,2,1,-2,-4,4,1][f];sw=[0,2,3,0,-2,-3,0,0,2,0][f];a.y=-rise
   for s in (-1,1):
    def part(col,*v):p(col,*[i if z%2 else 40+s*i for z,i in enumerate(v)])
    def edge(col,*v,w=1):l(col,*[i if z%2 else 40+s*i for z,i in enumerate(v)],w=w)
    if k in [0,2] or rage:
     part(K,10,33,28,9+sw,35,6+sw,38,14+sw,36,26,38,41,29,30,28,40,21,35,23,49)
     for z in range(3):
      part(c+'1',12+4*z,32,31,13+sw,32+z*2,30+z*3,28,25+z*4);edge(fire+'2',11+z*4,32,29,14+sw,31+z*2,28+z*3);edge(gem+'2',12,32,29,10+sw,34,9+sw,37,22,w=2)
     edge(gem+'4',22,20,30,10+sw,34,9+sw)
    else:
     for z in range(3):b(gem,40+s*(14+z*4),34,40+s*(22+7*z),8+z*7+sw,8)
    x=40+s*(14+sw);y=64+rise-max(0,s*sw);d(shell,x,y-3,10,10);d('coal',x,y+2,12,6);edge(gem+'2',6,56,16,60,21,55,w=3)
    for z in range(3):b(gem,x-5+z*5,y+2,x-8+z*5,y+9,3)
   d(c,40,44,23,17);d(shell,40,48,18,13)
   for s in [-1,1]:
    for z in range(3):
     part(shell+'2',1,40+z*6,18-z*2,37+z*6,16-z*2,43+z*6,0,50+z*6);edge(gem+'2',4,48+z*6,15-z*2,43+z*6,18-z*2,39+z*6,w=2)
    x=40+s*23;y=35+sw*s;d(shell,x,y,12,11);d(c,x,y,9,8);m(gem,x,y+1,6);m(fire,x,y+1,4)
    for i in range(2):b(gem,x+i*s*5,y-6,x+(6+i*5)*s,y-17+4*i,4)
    y=52+sw*s+rise;d(c,40+s*25,y,9,14);d(shell,40+s*27,y,10,10);edge(gem+'3',19,y,29,y-3,35,y,w=2);m(fire,40+s*28,y-4,3)
    for i in range(3):
     x=40+s*(22+i*5);d(shell,x,y+6,3,4);b(gem,x,y+6,x-s*2,y+12-i,3)
    if rage:
     for i in range(4):b(fire,40+s*(14+i*5),32+i*4,40+s*(16+i*6),10+i*5-sw,4)
   m('gilt',40,53,6);m(fire,40,53,4);d(c,40,28,17,15);o('coal0',40,32,15,11)
   for s in (-1,1):
    if k==0 or k==3:
     part(gem+'0',9,18,21,14,26,6,28,13,24,21,15,25);part(gem+'2',12,18,21,16,26,8,26,15,20,21,16,23);edge(gem+'4',13,18,21,15,26,7,w=2)
    else:
     b(gem,40+s*11,20,40+s*18,5+sw,6);b(c,40+s*9,19,40+s*8,5-sw,5)
    part(shell+'1',0,12,11,16,18,24,10,21,0,28);edge(shell+'3',0,14,10,17,17,23,w=2);edge(gem+'4',3,14,10,17,14,21)
    part(fire+'2',3,30,14,24,12,31,6,33);edge(fire+'4',5,30,12,27,9,30,w=2);edge(c+'2',15,30,17,33,9,37,w=2)
    if k==1:b('ice',40+s*8,34,40+s*12,45,4)
    elif k==2:b('bone',40+s*12,34,40+s*16,29,5)
    elif k==3:b('leaf',40+s*9,38,40+s*5,46,4)
    else:b('bone',40+s*8,35,40+s*6,40,3)
   if k==2:
    o('snow1',40,36,9,7);p('snow4',30,33,39,37,49,34,43,41,40,47,37,41,33,43)
   elif k==3:m('jade',40,38,6)
   else:
    l('red1',36,39,39,40,44,39,w=3);l('red3',38,39,42,39)
    for x in range(36,46,3):b('bone',x,35,x,37,2)
   b(gem,40,19,40,4,5);m(gem,40,20,5);m(fire,40,19,3)
   if rage:b('flame',40,13,39+sw,3,3)
   im=a.done();sheet.paste(im,(f*N,(k*2+rage)*N))
   if f==1:proof.paste(im,(k*N,rage*N),im)
sheet.save(store/'lords.webp',lossless=True);proof.resize((960,480),0).save('lords.png')
# Illustrated skill buttons made from the matching cast frame, plus item-specific details
from magic import keys, colors
icons='vine barrier eye crown whorl crit blaze seal gold arc shock thunder venom quill rocks void gale'.split();page=Image.new('RGB',(48*len(icons),48));pages=[Image.open(store/f'{key}.webp').convert('RGBA') for key in ['arc','nova']]
for i,key in enumerate(icons):
 ix=keys.index(key);col=PAL[colors[ix]];im=Image.new('RGBA',(96,96),col[0]);a=ImageDraw.Draw(im);rnd=Random(i)
 for y in range(0,96,3):a.line((0,y,96,y),col[1] if y>62 else col[0],2)
 for z in range(18):
  u=rnd.randint(0,95);v=rnd.randint(0,95);a.line((u,v,u+3,v-4),col[2],2)
 f=3 if key not in ['whorl','quill','rocks','gale','shock'] else 5;cell=pages[int(ix>=17)].crop((96*f,96*(ix%17),96*(f+1),96*(ix%17+1)))
 if key in ['gold','venom']:cell=cell.rotate(32,resample=0).resize((164,164),0).crop((32,32,128,128))
 im.alpha_composite(cell)
 if key=='crown':im.alpha_composite(hero(1,1,0),(13,16))
 if key=='rocks':im.alpha_composite(hero(4,0,0),(13,16))
 if key=='barrier':im.alpha_composite(hero(0,1,0),(13,16))
 if key=='gale':a.polygon((21,57,48,22,76,57,59,55,59,74,38,74,38,55),W)
 if key=='seal':a.ellipse((42,42,54,54),W);a.line((47,16,47,36),W,3);a.line((18,48,36,48),W,3)
 if key in ['thunder','shock']:a.polygon((66,15,31,53,46,51,31,83,68,43,51,44),W)
 page.paste(im.resize((48,48),Image.Resampling.LANCZOS),(i*48,0))
page.save(store/'sigils.webp',lossless=True)
