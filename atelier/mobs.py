from units import *
cast='slime melee kobold ranged rooter healer stunner charger catapult blinker infernal warlord splitter venom_spider shield_brute lava_bomber void_stalker wisp brood mimic herald'.split()
materials='jade red flame vio moss moss gilt red iron vio red coal blue leaf iron flame vio ice pink gilt red'.split()
def spawn(k,f):
 c=materials[k];h='bone';j=['jade','flame','gilt','pink','leaf','leaf','ice','red','flame','pink','flame','red','ice','leaf','ice','flame','vio','ice','pink','gilt','flame'][k]
 a=Painter(40);p,l,o,b,d,m=a.p,a.l,a.o,a.blade,a.orb,a.gem
 walk=[0,2,3,0,-2,-3,0,0,1,0][f];beat=[0,-2,-1,0,-2,-1,2,3,-1,1][f];flap=walk*2
 wind=[0,0,0,0,0,0,-2,-2,2,1][f]
 a.y=beat;a.x=wind
 def wing(s,col):
  p(col+'0',20,21,20+s*12,10+flap,20+s*17,11+flap,20+s*14,19+flap,20+s*16,25+flap,20+s*12,23+flap,20+s*10,27+flap,20,26)
  p(col+'2',20,22,20+s*12,12+flap,20+s*16,12+flap,20+s*13,17+flap,20+s*14,21+flap,20+s*10,19+flap,20+s*10,23+flap);l(col+'4',20+s*16,11+flap,20+s*12,11+flap,20+s*6,17)
 def horn(s,col):
  p(col+'0',20+5*s,14,20+14*s,8,20+12*s,2,20+17*s,7,20+s*15,15,20+10*s,19);p(col+'2',20+s*7,15,20+s*15,9,20+14*s,6,20+s*16,8,20+13*s,14,20+10*s,16);l(col+'4',20+12*s,3,20+15*s,8,20+14*s,11,20+9*s,14)
 def fang(x,y):b('bone',x,y,x-1,y+5,2)
 def eye(col,x,y):
  o(K,x,y,6,5);o(col+'3',x,y,5,4);o(col+'1',x+1,y,3,4);o(K,x+1,y,1,4);l(W,x-3,y-2,x-1,y-2,x-1,y-1,w=2)
 def glint(x,y):l(W,x-2,y,x+2,y);l(W,x,y-3,x,y+3)
 if k in (0,12):
  if k==12:
   for s in [-1,1]:d('vio',19+10*s,13+2*s,5,6);o(K,20+10*s,14+2*s,2,3);o('pink3',21+10*s,13+2*s,1,1)
  for i in (-1,1):d(c,20+i*10,29-abs(walk),6,4)
  d(c,20,22,13,11);p(c+'2',9,20,13,12,18,11,21,6,25,14,29,17,30,22,28,28,18,30,10,25);p(c+'3',10,21,14,14,19,12,21,7,22,13,28,16,26,20,22,18,16,18,14,23);l(W,13,18,16,15,19,15,w=2);l(c+'4',12,20,13,20);o(c+'4',28,17,1,1);o(c+'1',11,27,2,2);o(c+'1',25,29,1,1)
  for x in (19,27):o(K,x,23,2,3);l(W,x,21,x+1,22)
  l(K,22,26,24,26);glint(7,15+walk)
 elif k in [3,4,5,9,16,20]:
  hood={3:'vio',4:'wood',5:'moss',9:'blue',16:'coal',20:'red'}[k]
  if k in [9,16,20]:
   for s in [-1,1]:wing(s,j)
  p(hood+'0',12,17,27,18,28,26,34,33,27,31,24,35,17,32,14,35,13,32,4,33,10,26);p(hood+'2',13,22,24,21,29,30,24,28,23,33,20,28,15,33,16,26,7,32);l(j+'3',9,32,13,31,17,26,23,31,25,27,31,31);m(j,20,25,3)
  d(hood,19,16,11,10);p(hood+'2',9,14,13,7,10,3,23,6,27,11);l(hood+'3',10,14,14,9,12,4,18,7);o(K,21,18,8,5);a.eyes(22,18,6,j);l('gilt2',12,20,13,15,21,12,28,15,30,19);m(j,21,12,2)
  if k in [4,5]:
   for s in [-1,1]:
    x=19+s*8;b('leaf',x,11,x+s*6,6,4);b('moss',x,12,x+s*9,11,4);b('leaf',x,9,x+s*2,3,3)
   if k==4:
    l('wood1',6,33,8,22,6,17,4,16,w=4);b('leaf',4,22,2,15,2);l('leaf3',6,26,5,29,9,31,10,34)
   else:
    o('moss0',20,6,5,5);l('moss3',20,3,20,9,w=3);l('moss3',17,6,23,6,w=3);glint(20,6)
  if k==20:b('gilt',22,10,21,2,4);m('red',21,9,3)
  if k not in [9,16]:
   l(K,30,33,33,15,w=4);l('gilt3',30,33,33,15,w=2);d('gilt',31,23,3,3);m(j,33,13+beat,4);glint(33,12+beat)
  else:
   for s in [-1,1]:b('snow',20+10*s,26,20+16*s,16+wind*2,4);d(j,20+10*s,27,3,3)
 elif k in [13,17,18]:
  if k==17:
   for s in (-1,1):wing(s,c)
   p('ice2',18,20,27,22,23,29,12,32,6,28,14,29);d('blue',20,19,10,10);eye('ice',21,18);glint(29,10+walk)
  elif k==18:
   d(c,20,21,11,13);o('pink1',21,21,9,10);p('bone2',9,22,16,27,22,23,29,27,32,22,31,30,26,34,15,34,10,30);l('bone4',10,23,16,28,22,24,29,28);l('pink4',15,16,19,13);eye('pink',21,20)
  else:
   for s in (-1,1):
    for z in range(3):
     x=20+s*(14+z);y=17+z*5;u=walk*(-1 if z%2 else 1);l(K,20+s*7,y+4,x,y-3+u,x+s,26+z*3+u,w=4);l('leaf2',20+s*7,y+3,x,y-3+u,x+s,26+z*3+u,w=2);l('leaf4',x,y-3+u,x,y+u)
   d('coal',17,17,10,10);m('leaf',16,13,4);d('moss',22,23,9,7);a.eyes(23,23,6,'red');fang(20,28);fang(27,28)
 elif k in [7,8,19]:
  for s in [-1,1]:d('iron',19+s*(8+walk),29-beat,6,5)
  if k==7:
   d('red',16,21,12,10);d('coal',23,20,10,10);horn(-1,'bone');b('bone',27,17,36,9,5);b('bone',19,14,26,6,5);a.eyes(25,20,6,'flame');d('red',27,26,6,4);o(K,26,26,1,1);o(K,31,26,1,1)
  else:
   p(K,6,27,6,13,12,9,26,9,32,13,32,27,26,30,11,30);p('wood2',8,26,8,14,12,11,26,11,30,14,30,27);l('gilt3',9,27,9,13,29,13,29,27,9,27,w=2);l(K,10,20,29,20,w=4)
   if k==8:
    l(K,19,19,32,10+wind,w=12);l('iron2',19,19,32,10+wind,w=9);l('iron3',16,16,31,6+wind,w=3);d('iron',31,10+wind,6,7);o(K,32,10+wind,4,4);o('flame3',32,11+wind,2,2);d('iron',13,25,8,8);m('flame',13,25,4)
   else:
    for x in (12,17,22,27):fang(x,17)
    o('pink2',23,25,3,3);m('gilt',22,11,5);glint(22,9);glint(8,10+walk)
 else:
  for s in (-1,1):
   x=20+s*(6+walk);y=31-beat-max(0,walk*s);l('coal2',20+s*5,24,x,y,w=6);d('wood' if k==2 else 'iron',x,y,5,3)
  d(c,20,23,9,9);l('gilt2',13,26,22,28,28,26,w=2);m('gilt',21,27,2)
  for s in (-1,1):
   x=20+s*11;y=21-wind*s;d('iron' if k in [1,11,14] else c,x,y,5,5);d('iron' if k==6 else c,x+s,y+5,5,4)
   if k in [6,10,11]:b('gilt' if k==6 else 'bone',x,y,x+s*6,y-8,3)
  d(c,20,16,10,10)
  if k in (1,6,10,11,14):
   for s in [-1,1]:horn(s,'bone' if k in (1,10) else 'gilt')
   if k in [6,11,14]:
    p('iron1',10,14,17,8,21,5,27,10,31,15,27,14,22,21,14,13);l('iron4',12,12,20,7,26,9);m(j,21,12,3)
   if k==10:b('flame',20,13,21,2+walk,6);m('flame',20,25,3)
  if k==2:
   for s in [-1,1]:b(c,20+s*6,13,20+s*15,6,5);b('red',19,10,16,4,4)
   d('bone',25,21,5,3);o(K,27,20,2,1)
  if k==15:
   l('wood2',19,11,24,4,28,5,w=3);m('flame',28,6+walk,3);d('coal',20,19,11,11);m('flame',19,26,3)
  a.eyes(22,17,6,j if k!=2 else 'red');l(K,19,21,24,22,27,21)
  if k in (1,11):fang(21,21);b('snow',29,26,36,15+wind,4);l('gilt2',26,24,33,28,w=2)
  if k==6:
   l('wood0',29,30,32,13,w=5);l('gilt3',29,31,32,14);l('iron2',26,12+wind,36,14+wind,w=10);l('iron4',26,8+wind,36,10+wind);m('ice',31,13+wind,3)
  if k==14:
   p('iron1',5,18,14,15,23,18,22,28,14,35,5,28);l('gilt3',5,18,14,15,23,18,22,28,14,35,5,28,5,18,w=2);m('ice',14,24,4)
 return a.done()
if __name__=='__main__':
 sheet=Image.new('RGBA',(400,40*len(cast)));preview=Image.new('RGBA',(280,120),'#305059')
 for i,key in enumerate(cast):
  for f in range(10):
   im=spawn(i,f);sheet.paste(im,(f*40,i*40))
   if f==0:preview.paste(im,(i%7*40,i//7*40),im)
 sheet.save(store/'fiends.webp',lossless=True);preview.resize((1120,480),0).save('foes.png')
