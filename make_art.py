# Regenerates assets/*.png. You can also repaint any PNG by hand (keep its size).
import random, math
from PIL import Image, ImageDraw
R = random.Random(7); INK = (46,28,24,255)
def C(h, a=255): return tuple(int(h[i:i+2],16) for i in (0,2,4)) + (a,)
def new(w,h): im = Image.new('RGBA',(w,h)); return im, ImageDraw.Draw(im)
def mix(a,b,t): return (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
def outline(im):
    s = im.load(); o = im.copy(); d = o.load(); W,H = im.size
    for x in range(W):
        for y in range(H):
            if s[x,y][3] < 200 and any(0<=a<W and 0<=b<H and s[a,b][3]>200 for a,b in ((x-1,y),(x+1,y),(x,y-1),(x,y+1))): d[x,y] = INK
    return o
def save(n, im, shadow=None, edge=True):
    if edge: im = outline(im)
    if shadow:  # light from upper left, so shadows fall to the right
        x,y,rx,ry = shadow; base,d = new(*im.size); d.ellipse((x-rx+8,y-ry,x+rx+8,y+ry), fill=(40,30,20,70)); base.alpha_composite(im); im = base
    im.save(f'assets/{n}.png')

DIA = [(31,0),(32,0),(63,15),(63,16),(32,31),(31,31),(0,16),(0,15)]
def tile(n, base, cols, count, blades=0, extra=None):
    im,d = new(64,32); d.rectangle((0,0,63,31), fill=C(base))
    for i in range(count):
        x,y = R.randrange(64), R.randrange(32); d.line((x,y,x+R.choice((0,1,2)),y), fill=C(cols[i%len(cols)]))
    for i in range(blades):
        x,y = R.randrange(4,60), R.randrange(5,30); c = C(R.choice(('6f7f30','c5bd63','57682a')))
        d.line((x,y,x-1,y-3), fill=c); d.line((x+1,y,x+2,y-4), fill=c)
    if extra: extra(d)
    m,md = new(64,32); md.polygon(DIA, fill=(0,0,0,255)); out,_ = new(64,32); out.paste(im,(0,0),m); out.save(f'assets/{n}.png')
for i,b in enumerate(['989a45','929541','9e9e4a','949743','9b9c47','8f9240']):
    tile(f'grass{i}', b, ['82883a','aeac55','8a8f3e'], 220, 9)
def pebbles(d):
    for _ in range(5):
        x,y = R.randrange(8,54), R.randrange(6,26); d.ellipse((x,y,x+3,y+2), fill=C('9c7a52')); d.point((x+1,y), fill=C('f2d49a'))
tile('dirt','d3a45f',['bd8c4c','e4bb78','c7975a','a97c46'],300,0,pebbles)
tile('sand','bd9f6b',['a2865a','d6bc88','8c7a58'],260,3,pebbles)
for f in range(3):
    def waves(d,f=f):
        for i in range(9):
            x,y = (i*23+f*5)%60, (i*7+3)%30; d.line((x,y,x+7,y), fill=C('74bdb2')); d.line((x+2,y+1,x+5,y+1), fill=C('2f6f73'))
        d.point(((20+f*9)%60, 12+f*3), fill=C('e9fff6'))
    tile(f'water{f}','3f8f8c',['39847f','479a95'],120,0,waves)
def slats(d):
    for i in range(-32,64,7):
        d.line((i,0,i+64,32), fill=C('d8bd6c'), width=4); d.line((i+4,0,i+68,32), fill=C('6e5426'), width=2)
    for i in range(0,64,14): d.line((i,31,i+64,-1), fill=C('8a6a2e'))
tile('bridge','b89a50',['a78a44'],60,0,slats)
for n,base,cols in [('cliff','80684a',['6a5238','9c8560','5f7434'])]+[(f'fall{f}','6fb6b2',['e8fbf5','9ad3cc','4f9a99']) for f in range(3)]:
    im,d = new(64,72); d.polygon([(0,16),(32,32),(63,16),(63,56),(32,71),(0,56)], fill=C(base))
    for i in range(90):
        x = R.randrange(61); y = 18+R.randrange(40)+(x//2 if x<32 else (63-x)//2); d.rectangle((x,y,x+2,y+R.randrange(2,8)), fill=C(cols[i%3]))
    save(n, im, edge=False)

GREEN = ['2f4f22','4c7a2c','6f9a36','a2bd48']
def clump(d,x,y,r,n):
    for i in range(n):
        a,q = R.random()*6.3, math.sqrt(R.random())*r; X,Y = x+math.cos(a)*q, y+math.sin(a)*q*.75
        k = 3 if Y<y-r*.45 else 2 if Y<y-r*.1 else 1 if Y<y+r*.35 else 0
        d.polygon([(X-4,Y),(X,Y-3),(X+4,Y),(X,Y+3)], fill=C(GREEN[k]))
def frond(d,a,dx,dy,cols):
    end = (a[0]+dx,a[1]+dy); m = (a[0]+dx*.5, a[1]+dy*.5-22)
    for i in range(18):
        u = i/17; p = mix(mix(a,m,u), mix(m,end,u), u); l = 22*(1-u)+5
        d.line((*p, p[0]-l*.4, p[1]+l), fill=C(cols[0]), width=3); d.line((*p, p[0]+l*.6, p[1]+l*.7), fill=C(cols[1]), width=3)
        d.ellipse((p[0]-2,p[1]-2,p[0]+2,p[1]+2), fill=C('c9cc5c'))
im,d = new(160,192)
for k in range(21):
    y = 178-k*6; x = 68+math.sin(k/20*1.5)*17; d.polygon([(x,y),(x+14,y),(x+12,y-7),(x+2,y-7)], fill=C('b98a55')); d.line((x+2,y,x+13,y), fill=C('6d4a2c')); d.line((x+3,y-6,x+3,y-1), fill=C('e0b57a'))
for n,(dx,dy) in enumerate([(-72,20),(-64,-26),(-24,-48),(30,-44),(62,-10),(50,38),(-42,44)]): frond(d,(92,60),dx,dy,['3f6a26','6c9a32'] if n%2 else ['4c7a2c','8aae3c'])
for x,y in [(82,60),(94,64),(88,52)]: d.ellipse((x,y,x+12,y+14), fill=C('a87b2e')); d.ellipse((x+2,y+2,x+6,y+6), fill=C('d9a94a'))
save('coconut', im, (76,180,30,9))
im,d = new(96,112); d.polygon([(43,102),(45,45),(52,45),(55,102)], fill=C('8ea04a')); d.line((46,50,45,100), fill=C('c3cc72'), width=2)
for dx,dy,c in [(-40,-6,'4c7a2c'),(-30,-34,'6f9a36'),(4,-44,'87ad40'),(34,-28,'5d8a30'),(42,8,'4c7a2c'),(-24,14,'3f6a26')]:
    a=(48,50); e=(48+dx,50+dy); mx,my=48+dx*.5,50+dy*.5
    d.polygon([a,(mx-6,my-11),e,(mx+6,my+8)], fill=C(c)); d.line((*a,*e), fill=C('cdd56a'))
    for t in (.3,.5,.7): p=mix(a,e,t); d.line((*p,p[0]+5,p[1]+8), fill=C('2f4f22'))
for i in range(9): x,y = 50+(i%3)*5, 52+(i//3)*7; d.ellipse((x,y,x+4,y+9), fill=C('e8c63e'))
save('banana', im, (50,102,24,8))
for n in ('mango','jackfruit'):
    im,d = new(128,144); d.polygon([(52,134),(60,120),(58,74),(72,74),(70,120),(80,134),(65,130)], fill=C('7a5433')); d.line((61,80,62,124), fill=C('a87b4c'), width=3)
    for x,y,r in [(40,66,30),(88,66,30),(64,44,38),(64,74,30)]: clump(d,x,y,r,r*6)
    for i in range(7):
        x,y = R.randrange(34,90), R.randrange(52,86); d.ellipse((x,y,x+(6 if n=='mango' else 9),y+(9 if n=='mango' else 13)), fill=C('e6ac2f' if n=='mango' else 'aab044'))
    save(n, im, (66,132,42,12))
im,d = new(80,144)
for i in range(7):
    x,top = 14+i*8, R.randrange(18,50); d.rectangle((x,top,x+4,134), fill=C('9aa446')); d.line((x+1,top,x+1,134), fill=C('d6d678'))
    for y in range(top,132,15): d.line((x-1,y,x+5,y), fill=C('55652a'), width=2)
    for y in (top,top+24):
        for s in (-1,1): d.polygon([(x+2,y),(x+2+s*9,y-7),(x+2+s*18,y-2),(x+2+s*8,y)], fill=C(R.choice(GREEN[1:])))
save('bamboo', im, (42,134,34,9))
def rocks(n,w,h,list_):
    im,d = new(w,h)
    for x,y,r in list_:
        d.ellipse((x-r,y-r*.7,x+r,y+r*.7), fill=C('6a6a60')); d.ellipse((x-r*.85,y-r*.7,x+r*.6,y+r*.3), fill=C('918f7e')); d.ellipse((x-r*.6,y-r*.6,x+r*.1,y-r*.1), fill=C('bab49a'))
    if n=='boulder': clump(d,30,22,12,40)
    save(n, im, (w//2,h-7,w//2-10,5))
rocks('rock',32,24,[(12,14,9),(23,17,6)]); rocks('boulder',80,64,[(38,36,28),(62,48,13)])
im,d = new(48,40)
for x,y,r in [(14,25,11),(32,25,11),(24,18,13)]: clump(d,x,y,r,r*5)
save('bush', im, (26,33,20,6))
im,d = new(32,28)
for i in range(7):
    x,y = R.randrange(3,26), R.randrange(4,15); d.line((x+2,y+3,16,26), fill=C('4c7a2c'))
    d.ellipse((x,y,x+5,y+4), fill=C(['e0524a','f2c94c','f5efe6'][i%3])); d.point((x+2,y+2), fill=C('8a3a20'))
save('flower', im)
im,d = new(32,24)
for i in range(22): x = R.randrange(6,26); d.line((x,23,x+R.randrange(-5,6),R.randrange(4,16)), fill=C(R.choice(GREEN[1:])))
save('tuft', im, edge=False)
im,d = new(48,24); d.polygon([(4,10),(11,5),(45,16),(39,23)], fill=C('7a5636')); d.line((9,8,42,18), fill=C('b58a58'), width=2); d.ellipse((2,6,12,14), fill=C('d0a870')); save('log', im)
im,d = new(80,72); d.polygon([(8,58),(16,28),(40,6),(64,28),(72,58),(56,66),(24,66)], fill=C('dca640'))
for i in range(300):
    y = R.randrange(14,62); half = min(29,(y-6)*.8); x = 40+R.uniform(-half,half); d.line((x,y,x-(40-x)*.12,y+5), fill=C(['f6d272','b07a2c','cc9234'][i%3]))
save('hay', im, (40,62,34,9))
im,d = new(64,40)
for x in (6,30,54): d.rectangle((x,x//2-2 if x>6 else 6,x+3,(x//2)+16), fill=C('9a7a38'))
d.line((2,6,62,36), fill=C('d8bd6c'), width=3); save('rail', im)
im,d = new(24,44); d.rectangle((7,30,10,41), fill=C('4a3b52')); d.rectangle((13,30,16,41), fill=C('4a3b52')); d.rectangle((5,6,18,32), fill=C('33211a')); d.polygon([(6,18),(17,18),(19,32),(4,32)], fill=C('c4574a')); d.rectangle((2,19,4,28), fill=C('c98f66')); d.rectangle((19,19,21,28), fill=C('c98f66')); d.rectangle((7,8,16,17), fill=C('d9a47a')); d.point([(9,12),(14,12),(9,13),(14,13)], fill=INK); d.line((7,23,16,23), fill=C('f0e2c0'), width=2); save('hero', im, (12,41,8,3))

# bahay kubo
im,d = new(288,300)
def P(i,j,h=0): return ((i-j)*32+128, (i+j)*16+150-h)
def poly(p,c): d.polygon(p, fill=C(c), outline=INK)
def line(a,b,c,w=1): d.line((*a,*b), fill=C(c), width=w)
def beam(a,b,w=6): line(a,b,'2e1c18',w+2); line(a,b,'8b5a35',w); line((a[0]-1,a[1]-1),(b[0]-1,b[1]-1),'c18a52',2)
posts = [(0,4),(1.7,4),(3.4,4),(5,4),(5,2),(5,0)]
for a,b in zip(posts,posts[1:]): beam(P(*a,4),P(*b,42),3); beam(P(*a,42),P(*b,4),3)
for p in posts:
    beam(P(*p,0),P(*p,48),7); x,y = P(*p); d.ellipse((x-7,y-3,x+7,y+4), fill=C('918f7e'), outline=INK)
def wall(a,b,c1,c2):
    at = lambda u,h: (mix(a,b,u)[0], mix(a,b,u)[1]-h)
    face,fd = new(288,300); m,md = new(288,300); md.polygon([at(0,48),at(1,48),at(1,118),at(0,118)], fill=INK)
    for x in range(288):
        for y in range(300):
            v = y - (a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]))
            fd.point((x,y), fill=C(c1 if ((x+int(v))//5+(x-int(v))//5)%2 else c2) if (x+int(v))%5 else C('7d5a32'))
    im.paste(face,(0,0),m)
    for u in (0,.34,.67,1): beam(at(u,48),at(u,118),4)
    for h in (50,64,116): beam(at(0,h),at(1,h),3)
    return at
front = wall(P(0,4),P(5,4),'e6bd78','cc9c5a'); side = wall(P(5,4),P(5,0),'c2935a','a87a46')
def window(at,u0,u1):
    poly([at(u0,68),at(u1,68),at(u1,102),at(u0,102)],'2b1c1a')
    for k in range(1,5): u = u0+(u1-u0)*k/5; beam(at(u,70),at(u,86),2)
    beam(at(u0,86),at(u1,86),3); beam(at(u0,68),at(u1,68),4)
    A,B = at(u0,102), at(u1,102); A2,B2 = (A[0]-10,A[1]+10), (B[0]-10,B[1]+10)
    poly([A,B,B2,A2],'b98a4a')
    for k in range(1,9): line(mix(A,B,k/9), mix(A2,B2,k/9), '7d5a32')
    line(at(u0+.02,86), mix(A2,B2,.15), '4a2e1e', 2)
for at,u0,u1 in [(front,.08,.28),(front,.74,.94),(side,.12,.4),(side,.58,.86)]: window(at,u0,u1)
poly([front(.44,50),front(.64,50),front(.64,108),front(.44,108)],'8a5530')
for u in (.49,.54,.59): line(front(u,52),front(u,106),'5a3420')
d.ellipse((*front(.6,78),front(.6,78)[0]+3,front(.6,78)[1]+3), fill=C('f0c860'))
for h,w in [(46,9)]: beam(P(0,4,h),P(5,4,h),w); beam(P(5,4,h),P(5,0,h),w)
top0,top1,bot0,bot1 = P(2.2,4,46),P(3.2,4,46),P(2.2,5.5,0),P(3.2,5.5,0)
beam(top0,bot0,5); beam(top1,bot1,5)
for k in range(1,8):
    a,b = mix(top0,bot0,k/8), mix(top1,bot1,k/8); poly([a,b,(b[0],b[1]+5),(a[0],a[1]+5)],'b98250'); line(a,b,'e2ac70')
apex,L,F,Rr = P(2.5,2,214), P(-.7,4.8,104), P(5.7,4.8,104), P(5.7,-.8,104)
def roof(a,b,cols):
    poly([a,b,apex], cols[0])
    for row in range(11,-1,-1):
        v = row/12; l,r = mix(a,apex,v), mix(b,apex,v); n = int((r[0]-l[0])/3)+abs(int((r[1]-l[1])/3))+1
        for k in range(n+1):
            x,y = mix(l,r,k/n); ln = R.randrange(7,13); line((x,y-2),(x+R.randrange(-1,2),y+ln*(1-v*.5)), R.choice(cols[1:]), 2)
        line(l,r,cols[1])
    line(a,b,'2e1c18',2); beam(a,apex,4); beam(b,apex,4)
roof(L,F,['8f5a38','6a3d28','a56c42','8f5a38','b9804e']); roof(F,Rr,['6e422c','4f2b1f','82503401'[:6],'6e422c','8f5a38'])
d.polygon([(apex[0]-7,apex[1]+4),(apex[0],apex[1]-8),(apex[0]+7,apex[1]+4)], fill=C('c18a52'), outline=INK)
base,bd = new(288,300); bd.polygon([P(0,4.6),P(5.6,4.6),P(6.3,0),P(4,0),P(0,3)], fill=(40,30,20,80)); base.alpha_composite(outline(im)); base.save('assets/house.png')

# empty interior
im,d = new(400,320); Q = lambda i,j,h=0: ((i-j)*32+200, (i+j)*16+120-h)
for i,c1,c2 in [(0,'d9b06c','bd9152'),(1,'b88d56','9c7444')]:
    f = (lambda u,h: Q(u,0,h)) if i==0 else (lambda u,h: Q(0,u,h))
    d.polygon([f(0,0),f(6,0),f(6,110),f(0,110)], fill=C(c1), outline=INK)
    for k in range(0,110,6):
        for s in range(24):
            if (s+k//6)%2: d.polygon([f(s/4,k),f((s+1)/4,k),f((s+1)/4,k+6),f(s/4,k+6)], fill=C(c2))
    for u in (0,2,4,6): d.line((*f(u,0),*f(u,110)), fill=C('6b3f27'), width=5)
    for h in (4,36,108): d.line((*f(0,h),*f(6,h)), fill=C('8b5a35'), width=5)
    d.polygon([f(2.2,40),f(3.8,40),f(3.8,86),f(2.2,86)], fill=C('a9dbe0'), outline=INK)
    for u in (2.6,3,3.4): d.line((*f(u,40),*f(u,86)), fill=C('8b5a35'), width=2)
for k in range(12):
    d.polygon([Q(k/2,0),Q(k/2+.5,0),Q(k/2+.5,6),Q(k/2,6)], fill=C(['b98d55','a97d49','c29760'][k%3]), outline=C('6e4c2c'))
d.polygon([Q(4.3,6),Q(5.6,6),Q(5.6,6.4),Q(4.3,6.4)], fill=C('5a3420'), outline=INK); im.save('assets/interior.png')
