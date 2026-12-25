import random,math
from PIL import Image,ImageDraw,ImageFilter,ImageChops
import sys;O=sys.argv[1]
import array
R=random.Random(7)
def lerp(a,b,t): return tuple(int(a[i]+(b[i]-a[i])*t) for i in range(3))
# ── Ташкент вечером
W,H=2400,2000;hz=1330
sky=Image.new('RGB',(1,H));st=[(0,(14,22,58)),(.3,(34,44,104)),(.5,(92,72,142)),(.62,(196,104,132)),(.70,(250,156,104)),(.76,(255,204,140)),(1,(255,210,150))]
for y in range(H):
    t=y/H*1.12
    for (a,ca),(b,cb) in zip(st,st[1:]):
        if a<=t<=b: sky.putpixel((0,y),lerp(ca,cb,(t-a)/(b-a)));break
    else: sky.putpixel((0,y),st[-1][1])
im=sky.resize((W,H));d=ImageDraw.Draw(im)
for i in range(150):
    x,y=R.randrange(W),R.randrange(700);s=R.choice([1,1,1,2]);d.ellipse((x-s,y-s,x+s,y+s),fill=(210,215,245))
cl=Image.new('L',(W,H));c=ImageDraw.Draw(cl)
for i in range(46):
    x,y=R.randrange(W),R.randrange(620,1180);w=R.randrange(200,700);h=R.randrange(8,30);c.ellipse((x-w,y-h,x+w,y+h),fill=R.randrange(40,130))
cl=cl.filter(ImageFilter.GaussianBlur(16));im.paste(Image.new('RGB',(W,H),(255,150,140)),(0,0),cl.point(lambda v:int(v*.75)))
m=Image.new('L',(W,H));c=ImageDraw.Draw(m);c.ellipse((1790,250,1890,350),fill=255);c.ellipse((1760,235,1860,335),fill=0);im.paste(Image.new('RGB',(W,H),(255,248,225)),(0,0),m.filter(ImageFilter.GaussianBlur(2)));d=ImageDraw.Draw(im)
def ridge(base,amp,col,seed,rough):
    r=random.Random(seed);ph=[(r.random()*6.28,(k+1)*r.uniform(.7,1.3)) for k in range(rough)]
    pts=[(x,base-amp*abs(sum(math.sin(x/W*6.28*f+p)/f for p,f in ph))) for x in range(0,W+8,8)]
    d.polygon([(0,H)]+pts+[(W,H)],fill=col);return pts
p=ridge(hz-60,190,(150,104,150),3,9)
for i,(x,y) in enumerate(p[1:-1]):
    if y<hz-190: d.line([(x,y),(x+R.randrange(-14,14),y+R.randrange(12,46))],fill=(232,178,186),width=6)
ridge(hz-20,90,(116,82,132),5,7)
WARM=[(255,206,120),(255,184,92),(255,226,164),(255,170,86),(190,214,255)]
def block(x,w,top,col,lit=.42,cw=15,ch=22,gx=9,gy=14,cols=None):
    d.rectangle((x,top,x+w,H),fill=col);d.rectangle((x,top,x+max(5,w//14),H),fill=lerp(col,(255,170,130),.22))
    y=top+18
    while y<H-60:
        xx=x+14
        while xx+cw<x+w-8:
            if R.random()<lit: d.rectangle((xx,y,xx+cw,y+ch),fill=lerp(col,R.choice(WARM),R.uniform(.55,1)))
            else: d.rectangle((xx,y,xx+cw,y+ch),fill=lerp(col,(8,10,30),.35))
            xx+=cw+gx
        y+=ch+gy
x=0
while x<W: w=R.randrange(70,170);block(x,w,hz-R.randrange(10,130),(98,70,122),.3,6,8,6,8);x+=w+R.randrange(-10,20)
# телебашня
tx=760;tc=(66,48,92);top=300;base=hz+140
for a in(-1,0,1): d.polygon([(tx-7+a*4,base-420),(tx+7+a*4,base-420),(tx+a*150+16,base),(tx+a*150-16,base)],fill=tc)
d.polygon([(tx-26,base-150),(tx+26,base-150),(tx+13,770),(tx-13,770)],fill=tc)
for y0,w,h in((base-440,66,26),(base-405,50,18),(840,44,30),(800,34,18),(770,26,14)):
    d.rounded_rectangle((tx-w,y0,tx+w,y0+h),8,fill=lerp(tc,(20,14,40),.2));
    for k in range(-w+6,w-6,12): d.rectangle((tx+k,y0+h*.35,tx+k+7,y0+h*.35+6),fill=(255,214,130))
d.polygon([(tx-12,772),(tx+12,772),(tx+5,520),(tx-5,520)],fill=tc);d.polygon([(tx-5,522),(tx+5,522),(tx+1,top),(tx-1,top)],fill=(150,60,80))
for y in range(540,1080,46): d.rectangle((tx-3,y,tx+3,y+20),fill=(120,170,255) if y%92 else (255,120,120))
# гостиница Узбекистан: раскрытая книга с решёткой
hx,hw,ht=1330,560,820;hc=(120,86,116)
d.polygon([(hx,ht+36),(hx+hw//2,ht),(hx+hw,ht+36),(hx+hw,H),(hx,H)],fill=hc)
for r in range(17):
    for c0 in range(26):
        xx=hx+12+c0*(hw-24)/26;k=1-abs(c0-12.5)/13;y=ht+52-36*k+r*34;l=R.random()<.36
        d.polygon([(xx+2,y+4),(xx+10,y),(xx+18,y+4),(xx+18,y+26),(xx+2,y+26)],fill=R.choice(WARM[:4]) if l else (62,44,84))
d.rectangle((hx-30,hz+200,hx+hw+30,H),fill=(74,54,92))
for a,b,t,l in((60,330,980,.45),(400,210,1130,.4),(940,300,1080,.5),(1960,380,1010,.45)): block(a,b,t,(62,46,86),l)
# купол Чорсу
cx,cy=1080,hz+170
d.rectangle((cx-190,cy,cx+190,H),fill=(70,58,96));d.pieslice((cx-200,cy-150,cx+200,cy+150),180,360,fill=(34,132,150))
for k in range(-6,7): d.arc((cx-abs(k)*32-2,cy-150,cx+abs(k)*32+2,cy+150),180,360,fill=(80,190,196) if k%2 else (240,190,110),width=4)
d.ellipse((cx-26,cy-176,cx+26,cy-136),fill=(60,170,180))
for k in range(-5,6): d.pieslice((cx+k*34-12,cy+16,cx+k*34+12,cy+60),180,360,fill=(255,196,110));d.rectangle((cx+k*34-12,cy+38,cx+k*34+12,cy+74),fill=(255,196,110))
haze=Image.new('L',(W,H));hd=ImageDraw.Draw(haze)
for y in range(H): hd.line((0,y,W,y),fill=int(max(0,90-abs(y-hz)*.32)))
im.paste(Image.new('RGB',(W,H),(255,150,120)),(0,0),haze);d=ImageDraw.Draw(im)
block(-20,300,1420,(40,32,64),.5,20,28,12,18);block(1560,340,1500,(40,32,64),.45,20,28,12,18);block(2130,300,1380,(40,32,64),.5,20,28,12,18)
for i in range(420):
    x=R.randrange(-40,W+40);y=1620+R.randrange(0,380)+60*math.sin(x/170);s=R.randrange(24,70);g=R.random();d.ellipse((x-s,y-s*.8,x+s,y+s*.8),fill=lerp((16,26,44),(34,52,62),g*(1-(y-1560)/700)))
gl=Image.new('RGB',(W,H));g=ImageDraw.Draw(gl)
for i in range(60):
    x,y=R.randrange(W),R.randrange(1640,1960);g.ellipse((x-6,y-6,x+6,y+6),fill=(255,190,100))
im=ImageChops.screen(im,ImageChops.screen(gl,gl.filter(ImageFilter.GaussianBlur(14)).point(lambda v:min(255,v*3))))
im=ImageChops.screen(im,im.point(lambda v:max(0,v-190)*2).filter(ImageFilter.GaussianBlur(10)).point(lambda v:int(v*.6)));im.save(O+'/city.png')
# ── ковёр: икат
W,H=1400,2000;im=Image.new('RGB',(W,H),(116,22,30));d=ImageDraw.Draw(im);cr=(238,220,186);nv=(24,42,84);tq=(28,128,138);go=(222,150,50)
def dia(cx,cy,w,h,col): d.polygon([(cx,cy-h),(cx+w,cy),(cx,cy+h),(cx-w,cy)],fill=col)
for j in range(5):
    for i in range(3):
        cx,cy=280+i*420,240+j*380
        for w,h,c in((196,182,cr),(176,162,nv),(140,128,go),(116,104,(150,28,34)),(80,70,cr),(58,50,tq),(28,24,cr)): dia(cx,cy,w,h,c)
        for a in(-1,1):
            for b in(-1,1): dia(cx+a*150,cy+b*138,26,34,go);dia(cx+a*150,cy+b*138,13,18,nv)
        if i<2: dia(cx+210,cy+190,58,54,tq);dia(cx+210,cy+190,34,30,cr);dia(cx+210,cy+190,16,14,(150,28,34))
for k,(c,w) in enumerate(((nv,96),(go,14),(cr,60),(nv,8))):
    o=sum(v for _,v in((nv,96),(go,14),(cr,60),(nv,8))[:k]);d.rectangle((o,o,W-o,H-o),outline=c,width=w)
for t in range(24,H,64): 
    for x in(140,W-140): dia(x,t,18,24,(150,28,34))
    for x in(48,W-48): dia(x,t,20,26,go);dia(x,t,9,12,cr)
for t in range(24,W,64):
    for y in(140,H-140): dia(t,y,24,18,(150,28,34))
    for y in(48,H-48): dia(t,y,26,20,go);dia(t,y,12,9,cr)
px=im.load();src=im.copy().load() # икатные "затёки" по основе
off=[0]*W
v=0
for x in range(W): v=v*.55+R.uniform(-9,9);off[x]=int(v)
out=Image.new('RGB',(W,H));op=out.load()
for x in range(W):
    o=off[x]
    for y in range(H): op[x,y]=src[x,min(H-1,max(0,y+o))]
nz=Image.effect_noise((W,H),46);out=ImageChops.multiply(out,Image.merge('RGB',[nz.point(lambda v:min(255,int(150+v*.75)))]*3));out.save(O+'/rug.png')
# ── экран: монтаж ролика
W,H=1280,800;im=Image.new('RGB',(W,H),(18,20,30));d=ImageDraw.Draw(im);d.rectangle((0,0,W,34),fill=(32,35,50))
c=Image.open(O+'/city.png').resize((620,517)).crop((0,60,620,410));im.paste(c,(340,60));d.polygon([(630,205),(630,265),(682,235)],fill=(255,255,255))
d.rectangle((20,60,320,410),fill=(28,31,45));d.rectangle((980,60,1260,410),fill=(28,31,45))
for i in range(6): d.rounded_rectangle((36+(i%2)*142,76+i//2*110,164+(i%2)*142,164+i//2*110),6,fill=[(210,110,60),(60,130,170),(120,80,170),(70,150,110),(200,160,70),(170,70,90)][i])
for i in range(8): d.rectangle((1000,84+i*40,1240,90+i*40),fill=(62,68,92));d.ellipse((1000+R.randrange(30,220)-7,80+i*40,1000+R.randrange(222,230),94+i*40),fill=(120,190,255))
for r,cc in enumerate(((236,130,64),(74,150,220),(96,190,130),(170,110,220))):
    x=20
    while x<W-60: w=R.randrange(60,240);d.rounded_rectangle((x,450+r*80,min(W-20,x+w-6),516+r*80),6,fill=cc);[d.line((k,483+r*80-R.randrange(2,26),k,483+r*80+R.randrange(2,26)),fill=lerp(cc,(255,255,255),.45),width=2) for k in range(x+6,min(W-26,x+w-10),6)] if r>1 else 0;x+=w
d.rectangle((560,432,565,790),fill=(255,80,80));im.save(O+'/screen.png')
# ── постеры
def post(n,bg,f):
    im=Image.new('RGB',(700,980),bg);f(ImageDraw.Draw(im),im);im.save(f'{O}/{n}.png')
def p1(d,im):
    d.ellipse((190,170,510,490),fill=(250,190,90))
    for k,(c,b) in enumerate((((196,92,70),640),((140,60,72),730),((74,40,70),820))): d.polygon([(0,980),(0,b)]+[(x,b-130*abs(math.sin(x/160+k*1.3))) for x in range(0,720,20)]+[(700,980)],fill=c)
    d.line((350,610,350,520),fill=(255,250,235),width=7);d.polygon([(353,520),(420,540),(353,562)],fill=(230,60,50))
def p2(d,im):
    for i in range(7):
        for j in range(5):
            x,y=70+j*116,180+i*102;on=i*5+j<23;d.rounded_rectangle((x,y,x+92,y+80),14,fill=(236,130,64) if on else (222,214,198))
            if on: d.line((x+26,y+42,x+42,y+58,x+70,y+24),fill=(255,250,240),width=9)
    d.rounded_rectangle((70,70,640,120),12,fill=(34,58,84))
def p3(d,im):
    d.ellipse((100,190,600,690),fill=(26,104,120))
    for r in range(8):
        a=r*math.pi/4;x,y=350+150*math.cos(a),440+150*math.sin(a);d.ellipse((x-76,y-76,x+76,y+76),fill=(238,220,186));d.ellipse((x-48,y-48,x+48,y+48),fill=(196,60,50))
    d.ellipse((270,360,430,520),fill=(222,150,50))
post('p1',(244,226,196),p1);post('p2',(246,240,228),p2);post('p3',(238,228,208),p3)
