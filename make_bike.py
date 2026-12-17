# Original bicycle art: a small 3D model rendered to 8 headings x 4 frames.
# Sheet rows: variant (parked, driver, driver+passenger) * 8 + direction.
import math
from PIL import Image, ImageDraw
BASE, PAINT, RIDER = 1, 2, 3
INK = (46,28,24,255); STEEL=(196,200,204,255); DARK=(58,52,56,255); LEATHER=(110,66,40,255)
W, H1, H2 = (240,240,240,255), (182,182,190,255), (255,255,255,255)  # tintable paint
SKIN=(217,164,122,255); HAIR=(51,33,26,255); PANTS=(74,59,82,255); SHIRT1=(196,87,74,255); SHIRT2=(63,122,96,255)

def frame(variant, d, f):
    a = d*math.pi/4; hx, hy = math.cos(a), 2*math.sin(a); n = math.hypot(hx,hy); hx,hy = hx/n, hy/n
    prims = []
    def pr(p):
        x,s,h = p; u = x*hx - s*hy; v = x*hy + s*hx
        return (48+u, 78+v*.5-h), v + h*.5
    def seg(p,q,w,c,layer=BASE,edge=True,bias=0):
        (A,za),(B,zb) = pr(p), pr(q); prims.append(((za+zb)/2+bias,layer,'l',[A,B],w,c,edge))
    def dot(p,r,c,layer=BASE,bias=0):
        A,z = pr(p); prims.append((z+bias,layer,'e',A,r,c,True))
    spin = f*math.pi/12
    for wx in (-18,18):
        ring = [(wx+13*math.cos(t*math.pi/10), 0, 13+13*math.sin(t*math.pi/10)) for t in range(21)]
        for p,q in zip(ring,ring[1:]): seg(p,q,3,DARK)
        for k in range(6):
            t = spin + k*math.pi/3; seg((wx,0,13),(wx+11*math.cos(t),0,13+11*math.sin(t)),1,STEEL,edge=False,bias=-.5)
        dot((wx,0,13),2,STEEL)
        guard = [(wx+16*math.cos(t),0,13+16*math.sin(t)) for t in [math.radians(v) for v in range(30,161,26)]]
        for p,q in zip(guard,guard[1:]): seg(p,q,2,W,PAINT)
    crank=(-2,0,13); seat=(-7,0,29); head=(12,0,30); rear=(-18,0,13); front=(18,0,13)
    for p,q in [(rear,crank),(rear,seat),(crank,seat),(crank,head),(seat,head),(head,front)]: seg(p,q,3,W,PAINT); seg(p,q,1,H1,PAINT,False,.1)
    seg(head,(11,0,37),2,STEEL); seg((11,-8,37),(11,8,37),2,STEEL)
    for s in (-8,8): seg((11,s,37),(8,s,36),3,LEATHER)
    seg((-11,0,32),(-3,0,32),4,LEATHER); seg((-25,0,30),(-13,0,30),5,LEATHER); seg((-23,0,28),rear,2,STEEL)
    for h in (31,36):
        c = [(17,-6,h),(27,-6,h),(27,6,h),(17,6,h)]
        for p,q in zip(c,c[1:]+c[:1]): seg(p,q,2,(178,128,66,255))
    for x,s in [(17,-6),(27,-6),(27,6),(17,6),(22,-6),(22,6)]: seg((x,s,31),(x,s,36),1,(140,96,48,255),edge=False)
    seg((-18,2,15),(-2,2,18),1,DARK,edge=False); seg((-18,2,11),(-2,2,8),1,DARK,edge=False); dot((-2,2,13),3,STEEL)
    feet = []
    for s,off in ((4,0),(-4,math.pi)):
        t = -f*math.pi/2 + off; p = (-2+6*math.cos(t), s, 13+6*math.sin(t)); feet.append(p)
        seg((-2,s/2,13),p,2,STEEL); seg((p[0]-3,s,p[2]),(p[0]+3,s,p[2]),2,DARK)
    def person(hip, shoulder, shirt, hands, knees, soles, long):
        for side,hand,knee,sole in zip((1,-1),hands,knees,soles):
            seg((hip[0],side*3,hip[2]),knee,4,PANTS,RIDER); seg(knee,sole,4,PANTS,RIDER)
            sh=(shoulder[0],side*6,shoulder[2]); elbow=((sh[0]+hand[0])/2, side*8, (sh[2]+hand[2])/2-2)
            seg(sh,elbow,3,shirt,RIDER); seg(elbow,hand,3,SKIN,RIDER)
        seg(hip,shoulder,11,shirt,RIDER)
        x,h = shoulder[0]+1, shoulder[2]+10
        if long: seg((x-3,0,h),(x-5,0,h-12),9,HAIR,RIDER,bias=-1)
        dot((x,0,h),7,SKIN,RIDER); dot((x-2,0,h+3),6,HAIR,RIDER,bias=.5 if hy>-.3 else 4)
        for s in (-3,3):
            if hy > -.3: dot((x+6,s,h),1,INK,RIDER,bias=1)
    if variant:
        person((-7,0,35),(0,0,49),SHIRT1,[(9,7,37),(9,-7,37)],[(1,5,26+feet[0][2]/4),(1,-5,26+feet[1][2]/4)],feet,True)
    if variant == 2:
        person((-19,0,35),(-15,0,49),SHIRT2,[(-6,5,39),(-6,-5,39)],[(-12,8,28),(-12,-8,28)],[(-17,8,13),(-17,-8,13)],False)
    img, ids = Image.new('RGBA',(96,96)), Image.new('L',(96,96))
    di, dl = ImageDraw.Draw(img), ImageDraw.Draw(ids)
    sh = [pr((30*math.cos(t/8*math.pi), 9*math.sin(t/8*math.pi), 0))[0] for t in range(16)]
    di.polygon([(x+4,y) for x,y in sh], fill=(40,30,20,70)); dl.polygon([(x+4,y) for x,y in sh], fill=BASE)
    for z,layer,kind,g,w,c,edge in sorted(prims, key=lambda p: p[0]):
        for grow,col in ([(2,INK),(0,c)] if edge else [(0,c)]):
            for dr,color in ((di,col),(dl,layer)):
                if kind == 'l':
                    dr.line(g, fill=color, width=w+grow)
                else:
                    r = w + grow/2; dr.ellipse((g[0]-r,g[1]-r,g[0]+r,g[1]+r), fill=color)
    return img, ids

sheets = {l: Image.new('RGBA',(384,2304)) for l in (BASE,PAINT,RIDER)}
for v in range(3):
    for d in range(8):
        for f in range(4):
            img, ids = frame(v,d,f)
            for l,sheet in sheets.items(): sheet.paste(img, (f*96,(v*8+d)*96), ids.point(lambda p,l=l: 255 if p==l else 0))
for l,n in [(BASE,'bike_base'),(PAINT,'bike_paint'),(RIDER,'bike_riders')]: sheets[l].save(f'assets/{n}.png')
