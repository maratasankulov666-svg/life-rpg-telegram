import bpy,sys,os,math,random,time
B=os.path.dirname(os.path.abspath(sys.argv[0]));sys.path.insert(0,B)
from hero import *
arg=dict(a.split('=') for a in sys.argv[1:]);R=random.Random(3)
bpy.ops.wm.open_mainfile(filepath=B+'/snow/Snow v4.3/snow_v4.3.blend',use_scripts=False)
sc=bpy.context.scene;r=bpy.data.objects['RIG-Snow']
for o in list(bpy.data.objects):
    if o.type=='LIGHT': bpy.data.objects.remove(o)
def rgb(h): return tuple(((int(h[i:i+2],16)/255)**2.2) for i in(0,2,4))+(1,)
def mat(name,col='888888',rough=.6,metal=0,emit=0,img=None,scale=None,nor=None,rimg=None,bump=0,tint=None,sheen=0):
    m=bpy.data.materials.new(name);m.use_nodes=True;n=m.node_tree;b=n.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=rgb(col);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if sheen: b.inputs['Sheen Weight'].default_value=sheen
    def tex(p,cs=None):
        t=n.nodes.new('ShaderNodeTexImage');t.image=bpy.data.images.load(p,check_existing=True)
        if cs: t.image.colorspace_settings.name=cs
        if scale:
            u=n.nodes.new('ShaderNodeTexCoord');mp=n.nodes.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=scale if hasattr(scale,'__len__') else (scale,)*3;n.links.new(u.outputs['Object'],mp.inputs[0]);n.links.new(mp.outputs[0],t.inputs[0]);t.projection='BOX';t.projection_blend=.1
        return t
    if img:
        t=tex(img);src=t.outputs[0]
        if tint:
            x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='MULTIPLY';x.inputs[0].default_value=1;n.links.new(src,x.inputs[6]);x.inputs[7].default_value=rgb(tint) if isinstance(tint,str) else tint;src=x.outputs[2]
        n.links.new(src,b.inputs['Base Color'])
        if emit: n.links.new(src,b.inputs['Emission Color'])
    elif emit: b.inputs['Emission Color'].default_value=rgb(col)
    b.inputs['Emission Strength'].default_value=emit
    if rimg: n.links.new(tex(rimg,'Non-Color').outputs[0],b.inputs['Roughness'])
    if nor: nm=n.nodes.new('ShaderNodeNormalMap');n.links.new(tex(nor,'Non-Color').outputs[0],nm.inputs[1]);nm.inputs[0].default_value=.8;n.links.new(nm.outputs[0],b.inputs['Normal'])
    if bump:
        z=n.nodes.new('ShaderNodeTexNoise');z.inputs['Scale'].default_value=bump;bp=n.nodes.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.25;n.links.new(z.outputs[0],bp.inputs['Height']);n.links.new(bp.outputs[0],b.inputs['Normal'])
    return m
def obj(me,name,m,loc=(0,0,0),rot=(0,0,0),bev=0,smooth=False):
    o=bpy.data.objects.new(name,me);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=[math.radians(a) for a in rot]
    if m: me.materials.append(m)
    if bev: x=o.modifiers.new('b','BEVEL');x.width=bev;x.segments=3
    if smooth: me.shade_smooth()
    return o
import bmesh
def box(s,loc,m,rot=(0,0,0),bev=.004,name='box'):
    b=bmesh.new();bmesh.ops.create_cube(b,size=1);[setattr(v,'co',V((v.co.x*s[0],v.co.y*s[1],v.co.z*s[2]))) for v in b.verts];me=bpy.data.meshes.new(name);b.to_mesh(me);return obj(me,name,m,loc,rot,min(bev,min(s)*.45))
def cyl(r1,h,loc,m,rot=(0,0,0),r2=None,seg=40,bev=.003):
    b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=True,segments=seg,radius1=r1,radius2=r1 if r2 is None else r2,depth=h);me=bpy.data.meshes.new('cyl');b.to_mesh(me);o=obj(me,'cyl',m,loc,rot,bev)
    for p in me.polygons: p.use_smooth=len(p.vertices)==4
    return o
def ball(rad,loc,m,sc_=(1,1,1)):
    b=bmesh.new();bmesh.ops.create_uvsphere(b,u_segments=32,v_segments=16,radius=rad);me=bpy.data.meshes.new('ball');b.to_mesh(me);o=obj(me,'ball',m,loc,smooth=True);o.scale=sc_;return o
def plane(w,h,loc,m,rot=(0,0,0)):
    me=bpy.data.meshes.new('pl');me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]);uv=me.uv_layers.new();[setattr(uv.data[i],'uv',c) for i,c in enumerate(((0,0),(1,0),(1,1),(0,1)))];return obj(me,'pl',m,loc,rot)
def tube(pts,rad,m,cyc=False):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=rad;c.bevel_resolution=4;s=c.splines.new('NURBS');s.points.add(len(pts)-1);[setattr(s.points[i],'co',(*p,1)) for i,p in enumerate(pts)];s.use_endpoint_u=True;s.order_u=3;s.use_cyclic_u=cyc;o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);c.materials.append(m);return o
def grid(fn,nu,nv,m,thick=0,name='grid'):
    me=bpy.data.meshes.new(name);vs=[fn(i/nu,j/nv) for j in range(nv+1) for i in range(nu+1)];fs=[(j*(nu+1)+i,j*(nu+1)+i+1,(j+1)*(nu+1)+i+1,(j+1)*(nu+1)+i) for j in range(nv) for i in range(nu)];me.from_pydata(vs,[],fs);uv=me.uv_layers.new()
    for l in me.loops: uv.data[l.index].uv=((l.vertex_index%(nu+1))/nu,(l.vertex_index//(nu+1))/nv)
    o=obj(me,name,m,smooth=True)
    if thick: x=o.modifiers.new('s','SOLIDIFY');x.thickness=thick
    return o
def ph(n,loc,rot=0,s=1,only=None,off=(0,0,0),rx=0):
    was=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=f'{B}/ph/{n}/{n}.gltf');new=set(bpy.data.objects)-was
    e=bpy.data.objects.new(n,None);sc.collection.objects.link(e);bpy.context.view_layer.update()
    for o in list(new):
        if only and o.type=='MESH' and not any(k in o.name for k in only): new.discard(o);bpy.data.objects.remove(o);continue
        if o.parent is None: w=o.matrix_world.copy();o.parent=e;o.matrix_local=M.Translation(V(off))@w
    e.location=loc;e.rotation_euler=(math.radians(rx),0,math.radians(rot));e.scale=(s,)*3 if not hasattr(s,'__len__') else s
    return [o for o in new if o.type=='MESH']
P=B+'/ph/'
wall=mat('wall','3d717a',.9,bump=60);trim=mat('trim','e9dcc4',.5);wood=mat('wood','6b3f22',.45,img=P+'wood_floor_deck/Diffuse.jpg',scale=1.4,tint=(.75,.5,.34,1)) if os.path.exists(P+'wood_floor_deck/Diffuse.jpg') else mat('wood','6b3f22',.45)
FL=[f for f in('herringbone_parquet','wood_floor_deck')]
def phtex(n,k):
    import glob
    for pat in({'d':['*diff*'],'n':['*nor_gl*'],'r':['*rough*','*arm*']}[k]):
        g=glob.glob(f'{P}{n}/**/{pat}',recursive=True)
        if g: return g[0]
print('TEX',phtex('herringbone_parquet','d'),phtex('wood_floor_deck','d'))
floor=mat('floor','7a4a2a',.4,img=phtex('herringbone_parquet','d'),nor=phtex('herringbone_parquet','n'),scale=.75,tint=(.95,.72,.55,1))
wood=mat('wood','6b3f22',.5,img=phtex('wood_floor_deck','d'),scale=.8,tint=(.62,.42,.3,1))
black=mat('black','15161b',.35);steel=mat('steel','b9bcc4',.25,1);white=mat('white','efe8dc',.5);orange=mat('orange','e0662a',.45);cream=mat('cream','f0e2c8',.8,sheen=.4);brass=mat('brass','c9974a',.25,1)
XL,XR,YB,CE=-1.62,1.5,2.0,2.9;wx0,wx1,wz0,wz1=-.86,.86,.86,2.46
# ── коробка
plane(6,9,(0,-1.5,0),floor)
box((.12,9,3.3),(XL-.06,-2.4,1.5),wall);box((.12,9,3.3),(XR+.06,-2.4,1.5),wall)
for a,b,c,d in((XL,wx0,0,CE),(wx1,XR,0,CE),(wx0,wx1,0,wz0),(wx0,wx1,wz1,CE)): box((b-a,.22,d-c),((a+b)/2,YB+.11,(c+d)/2),wall,bev=0)
box((3.6,9,.1),(0,-2.4,CE+.05),mat('ceil','d8c7ab',.9))
for y in(1.5,.45,-.6,-1.65): box((3.5,.13,.16),(-.09,y,CE-.08),wood,bev=.012)
box((3.5,.03,.12),(0,YB-.015,.06),trim);box((.03,6,.12),(XL+.015,-1,.06),trim);box((.03,6,.12),(XR-.015,-1,.06),trim)
# ── окно
cx,cz,w,h=(wx0+wx1)/2,(wz0+wz1)/2,wx1-wx0,wz1-wz0
for x in(wx0+.03,wx1-.03): box((.06,.09,h),(x,YB+.08,cz),trim)
for z in(wz0+.03,wz1-.03): box((w-.118,.084,.06),(cx,YB+.08,z),trim)
box((.045,.07,h),(cx-.32,YB+.08,cz),trim);box((w,.05,.035),(cx,YB+.08,wz1-.42),trim);box((w+.2,.3,.05),(cx,YB-.06,wz0-.02),trim,bev=.012)
sky=mat('sky','000000',1,img=B+'/tex/city.png',emit=float(arg.get('sky',1.15)));sky.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value=(0,0,0,1)
for l in list(sky.node_tree.links):
    if l.to_socket.name=='Base Color': sky.node_tree.links.remove(l)
plane(6.6,5.5,(-.35,9,1.72),sky,(90,0,0))
cur=mat('cur','c9663a',.85,sheen=.5,bump=220)
def curtain(x0,x1,amp):
    def f(u,v):
        k=12;tie=.55+.45*min(1,abs(v-.36)/.34)**.8;mid=x0 if abs(x0)>abs(x1) else x1;x=x0+(x1-x0)*u;x=mid+(x-mid)*tie
        return(x,YB-.13-amp*math.sin(u*k*math.pi+math.sin(v*3)*.4)*(.6+.4*tie)-.02*math.sin(u*31+v*4),.06+v*2.62)
    grid(f,180,60,cur,.004,'curtain')
curtain(-1.4,-.72,.045);curtain(1.36,.74,.04);cyl(.014,2.82,(-.01,YB-.13,2.7),brass,(0,90,0))
for x in(-1.42,1.4): ball(.032,(x,YB-.13,2.7),brass)
# гирлянда
glow=mat('glow','ffb861',.4,emit=14);pts=[]
for k in range(3):
    a,b=XL+.1+k*.98,XL+.1+(k+1)*.98
    for i in range(12): t=i/12;pts.append((a+(b-a)*t,YB-.2,2.80-.17*4*t*(1-t)))
tube(pts,.004,black)
for i,p in enumerate(pts):
    if i%3==1: cyl(.009,.025,(p[0],p[1],p[2]-.015),black);ball(.018,(p[0],p[1],p[2]-.042),glow,(1,1,1.25))
# ── ковёр
rug=mat('rug','fff',1,img=B+'/tex/rug.png',sheen=.3,bump=420) if 0 else mat('rug','ffffff',1,img=B+'/tex/rug.png',sheen=.3,bump=420)
rg=grid(lambda u,v:((u-.5)*1.75,(v-.5)*2.5,.012+.004*math.sin(u*9+v*5)),50,70,rug,.012,'rug');rg.location=(-.1,-.55,0);rg.rotation_euler[2]=math.radians(7)
fr=mat('fringe','e9d9b8',.95)
for e in(-1,1):
    for i in range(70):
        x=(i/69-.5)*1.73;p=[rg.matrix_basis@V((x+R.uniform(-.008,.008)*k,e*(1.25+k*.03),.014-k*.004)) for k in range(3)];tube(p,.0028,fr)
# ── стол и всё на нём
dx,dy=1.12,.72;tb=ph('wooden_table_02',(dx,dy,0),90,(1.24,1.02,.94));top=.755
ph('desk_lamp_arm_01',(1.3,1.36,top+.09),-70,.9)
def lap(x,y,rot):
    e=bpy.data.objects.new('lap',None);sc.collection.objects.link(e);e.location=(x,y,top);e.rotation_euler[2]=math.radians(rot);al=mat('alu','8d9099',.3,1)
    a=[box((.36,.25,.016),(0,0,.01),al,bev=.006),box((.31,.11,.002),(0,.045,.0188),black),box((.11,.07,.001),(0,-.07,.0187),steel)]
    for i in range(12):
        for j in range(4): a.append(box((.021,.021,.004),(-.139+i*.0253,.084-j*.026,.0205),mat('key','22242c',.5) if (i,j)==(0,0) else bpy.data.materials['key'],bev=.002))
    s=[box((.36,.008,.24),(0,0,.12),al,bev=.004),plane(.345,.216,(0,-.0045,.122),mat('scr','000000',.2,img=B+'/tex/screen.png',emit=2.6),(90,0,0))]
    h=bpy.data.objects.new('h',None);sc.collection.objects.link(h);h.parent=e;h.location=(0,.125,.016);h.rotation_euler[0]=math.radians(-17)
    for o in a: o.parent=e
    for o in s: o.parent=h
lap(1.10,.70,-58)
def mug(x,y,z,m):
    b=cyl(.038,.09,(x,y,z+.045),m);cyl(.033,.002,(x,y,z+.0905),mat('coffee','3a1c0e',.1));tube([(x-.036,y,z+.072),(x-.066,y,z+.072),(x-.07,y,z+.045),(x-.062,y,z+.02),(x-.034,y,z+.022)],.006,m)
mug(.98,.2,top,orange)
ph('potted_plant_04',(1.33,.19,top),20,1.0);ph('binder_notebook',(1.05,1.16,top),62,.95,only=['notebook_closed'],off=(-.34,0,0))
ph('stationery_supplies',(1.36,1.06,top+.073),0,1,only=['pencilcup'],off=(-.095,0,0))
for i,c in enumerate((orange,black,white,brass)): cyl(.004,.17,(1.36+R.uniform(-.015,.015),1.06+R.uniform(-.015,.015),top+.12),c,(R.uniform(-12,12),R.uniform(-12,12),0),bev=.001)
# ── кресло и герой
hx,hy,face=float(arg.get('hx',.36)),float(arg.get('hy',.42)),float(arg.get('face',47))
sit(r);wrot(r,'root','Z',face);m=r.pose.bones['root'];upd();mm=m.matrix.copy();mm.translation=V((hx,hy,0));m.matrix=mm;upd()
fx,fy=math.sin(math.radians(face)),-math.cos(math.radians(face))
leather=mat('leather','a65a2c',.42,bump=130)
def chair():
    e=bpy.data.objects.new('chair',None);sc.collection.objects.link(e);e.location=(hx-fx*.0,hy-fy*.0,0);e.rotation_euler[2]=math.radians(face);a=[]
    def pad(s,l,rot): 
        o=box(s,l,leather,rot,bev=0);o.modifiers.clear();x=o.modifiers.new('b','BEVEL');x.width=min(s)*.48;x.segments=6;o.data.shade_smooth();return o
    a+=[pad((.5,.5,.10),(0,.02,.405),(3,0,0)),pad((.47,.09,.30),(0,.295,.66),(-10,0,0)),pad((.45,.085,.27),(0,.345,.93),(-10,0,0))]
    a+=[box((.05,.025,.55),(0,.36,.68),steel,(-10,0,0)),box((.3,.32,.03),(0,.03,.345),black),cyl(.028,.24,(0,.03,.22),steel),cyl(.05,.06,(0,.03,.12),black)]
    for i in range(5): t=i*72+18;c,s=math.cos(math.radians(t)),math.sin(math.radians(t));a+=[box((.3,.045,.03),(c*.15,.03+s*.15,.095),steel,(0,6,t),bev=.01),cyl(.032,.035,(c*.29,.03+s*.29,.033),black,(90,0,t+90))]
    for k in(-1,1): a+=[pad((.05,.27,.035),(k*.285,.10,.60),(0,0,0)),tube([(k*.24,.12,.36),(k*.29,.12,.37),(k*.295,.12,.48),(k*.285,.12,.59)],.013,steel)]
    for o in a: o.parent=e
chair()
# ── стеллаж слева
sx,sy=XL+.21,1.05;sh=mat('shelf','b07a48',.5,img=phtex('wood_floor_deck','d'),scale=1.1,tint=(.95,.66,.42,1));Z=[.12,.55,.98,1.41,1.84]
for z in Z+[2.24]: box((.36,1.06,.032),(sx,sy,z),sh)
for y in(-.5,.5):
    for x in(-.16,.16): box((.024,.024,2.26),(sx+x,sy+y,1.13),black)
warm=mat('strip','ffa04a',.5,emit=9)
for z in Z[1:]+[2.24]: box((.012,1.0,.008),(sx+.165,sy,z-.02),warm)
cols=['c4512e','274b66','e4c27a','2f7f7a','7a2f3d','efe4cf','5b6b3a','d98a3d','32384f']
bm=[mat('bk'+c,c,.7) for c in cols];pg=mat('pages','efe3c6',.9)
def books(y0,y1,z):
    y=y0
    while y<y1-.045:
        t=R.uniform(.022,.046);hh=R.uniform(.2,.29);d=R.uniform(.16,.21);l=R.random()<.12;m=R.choice(bm);x=sx+.13-d/2
        box((d,t-.002,hh),(x,y+t/2,z+.016+hh/2),m,(8 if l else 0,0,0),bev=.004);box((d-.01,t-.012,hh+.0006),(x-.007,y+t/2,z+.016+hh/2),pg,(8 if l else 0,0,0),bev=0)
        if R.random()<.7: box((.001,t-.001,.012),(sx+.1305,y+t/2,z+.016+hh*.8),brass,(8 if l else 0,0,0),bev=0)
        y+=t+(.02 if l else .001)
books(sy-.47,sy+.02,Z[3]);books(sy-.05,sy+.47,Z[2]);books(sy-.47,sy-.1,Z[4]);books(sy+.0,sy+.45,Z[0])
ph('boombox',(sx,sy-.02,Z[1]+.016),90,.95);ph('Camera_01',(sx+.05,sy-.3,Z[2]+.016),100,1.55);ph('alarm_clock_01',(sx+.05,sy+.33,Z[4]+.016),80,1.2)
ph('potted_plant_04',(sx+.04,sy+.27,Z[3]+.016),0,1.15)
def cup(x,y,z,s):
    pr=[(0,0),(.05,0),(.05,.012),(.014,.03),(.01,.075),(.03,.095),(.052,.13),(.058,.19),(.053,.19),(.045,.135),(0,.105)];n=40;vs=[(a*math.cos(t*6.2832/n),a*math.sin(t*6.2832/n),b) for a,b in pr for t in range(n)];fs=[(i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j) for i in range(len(pr)-1) for j in range(n)];me=bpy.data.meshes.new('cup');me.from_pydata(vs,[],fs);o=obj(me,'cup',brass,(x,y,z),smooth=True);o.scale=(s,)*3
    for k in(-1,1): tube([(x,y+k*.052*s,z+.17*s),(x,y+k*.09*s,z+.16*s),(x,y+k*.085*s,z+.12*s),(x,y+k*.045*s,z+.115*s)],.005*s,brass)
cup(sx+.04,sy+.08,Z[4]+.016,1.25);ph('potted_plant_02',(sx,sy-.2,2.256),30,.62)
# штатив с камерой, гантели, коврик, растение, укулеле
tx,ty=-.72,1.28
for a in(90,210,330): c,s=math.cos(math.radians(a)),math.sin(math.radians(a));tube([(tx+c*.03,ty+s*.03,1.05),(tx+c*.15,ty+s*.15,.55),(tx+c*.3,ty+s*.3,.01)],.011,black)
cyl(.016,.3,(tx,ty,1.12),steel);cyl(.034,.05,(tx,ty,1.05),black);box((.09,.09,.03),(tx,ty,1.275),black);ph('Camera_01',(tx,ty,1.29),42,1.7)
def bell(x,y,rot,m,s=1):
    e=bpy.data.objects.new('bell',None);sc.collection.objects.link(e);e.location=(x,y,.066*s);e.rotation_euler[2]=math.radians(rot);e.scale=(s,)*3;a=[cyl(.015,.14,(0,0,0),steel,(0,90,0))]
    for k in(-1,1): a.append(cyl(.066,.075,(k*.105,0,0),m,(0,90,0),seg=6,bev=.01))
    for o in a: o.parent=e
bell(-.70,-.50,24,black,1.25);bell(-.46,-.78,-18,black,1.25);ph('potted_plant_01',(-1.0,.12,0),40,.92)
mm_=mat('yoga','2c8c8a',.85,bump=90);cyl(.085,.62,(-1.36,-.02,.085),mm_,(90,0,8));cyl(.09,.025,(-1.355,-.04,.085),cream,(90,0,8));
ph('pachira_aquatica_01',(1.12,1.72,0),30,1.05,only=['leaves_a','bark_a'],off=(1.97,0,.0)) if 0 else None
cyl(.15,.27,(-1.32,.18,.135),cream,r2=.19) if 0 else None
ph('Ukulele_01',(1.31,-.32,.03),118,1.25,rx=-9)
ph('throw_pillows_01',(-.98,.1,.02),20,.9,only=['pillow02'],off=(-.23,0,0)) if 0 else None
# постеры
def poster(t,x,y,z,w,h,rot):
    box((w+.04,.022,h+.04),(x,y,z),black if t!='p1' else sh,(0,0,rot),bev=.004);s,c=math.sin(math.radians(rot)),math.cos(math.radians(rot));plane(w,h,(x+s*.0118,y-c*.0118,z),mat(t,'ffffff',.55,img=f'{B}/tex/{t}.png'),(90,0,rot))
poster('p2',XR-.012,.98,1.72,.5,.7,-90);poster('p1',XR-.012,.32,1.98,.4,.56,-90);poster('p3',XR-.012,-.28,1.68,.42,.588,-90);poster('p3',XL+.012,-.05,1.7,.42,.588,90)
# лампа под потолком

# ── свет
def light(t,loc,e,c,size=.2,to=None,**k):
    l=bpy.data.lights.new('l',t);l.energy=e;l.color=c
    if t=='AREA': l.shape='RECTANGLE';l.size=size[0];l.size_y=size[1]
    else: l.shadow_soft_size=size
    for a,b in k.items(): setattr(l,a,b)
    o=bpy.data.objects.new('l',l);o.visible_camera=False;sc.collection.objects.link(o);o.location=loc
    if to: o.rotation_euler=(V(to)-V(loc)).to_track_quat('-Z','Y').to_euler()
    return o
light('AREA',(cx,YB+.5,cz+.25),58,(.42,.5,1),(w,h),to=(-.1,-1,.4))
light('AREA',(cx-.5,YB+.45,cz-.2),24,(1,.42,.36),(w*.8,h*.6),to=(.2,-1,1.0))
light('SPOT',(1.02,1.1,1.44),46,(1,.62,.3),.05,to=(.8,.5,.72),spot_size=math.radians(120),spot_blend=.8)
light('POINT',(.86,.28,1.22),float(arg.get('desk',9)),(1,.66,.38),.12)
light('POINT',(-.3,-.9,CE-.9),float(arg.get('pend',12)),(1,.70,.42),.14)
light('SPOT',(.95,-1.7,2.1),float(arg.get('key',95)),(1,.80,.62),.35,to=(.3,.3,1.1),spot_size=math.radians(42),spot_blend=1)
light('AREA',(-1.0,-3.2,2.4),float(arg.get('fill',46)),(1,.74,.52),(2,1.4),to=(.4,.3,1))
light('AREA',(1.3,-2.7,1.6),6,(.55,.66,1),(1.2,1.6),to=(.4,.4,1))
sc.world=bpy.data.worlds.new('w');sc.world.use_nodes=True;sc.world.node_tree.nodes['Background'].inputs[0].default_value=(.10,.12,.26,1);sc.world.node_tree.nodes['Background'].inputs[1].default_value=.25
# ── рубашка светлее
for s in bpy.data.objects['GEO-snow-shirt'].material_slots:
    n=s.material.node_tree
    for b in[x for x in n.nodes if 'Base Color' in x.inputs]:
        k=b.inputs['Base Color'];x=n.nodes.new('ShaderNodeMix');x.data_type='RGBA';x.blend_type='SCREEN';x.inputs[0].default_value=1;x.inputs[7].default_value=(.68,.58,.42,1)
        if k.is_linked: n.links.new(k.links[0].from_socket,x.inputs[6])
        else: x.inputs[6].default_value=k.default_value
        n.links.new(x.outputs[2],k);print('shirt ok')
# взгляд в камеру
cam=sc.camera;cam.data.type='PERSP';cam.location=(.12,-4.15,1.62);cam.rotation_euler=(math.radians(90),0,0);cam.data.sensor_fit='VERTICAL';cam.data.sensor_height=36;cam.data.lens=29.5;cam.data.shift_y=-.115;cam.data.shift_x=0
cam.data.dof.use_dof=True;cam.data.dof.focus_distance=4.3;cam.data.dof.aperture_fstop=2.6;cam.data.dof.focus_object=None
wmove(r,'TGT-Eyes',(.16,-1.4,1.42));wrot(r,'FK-Neck','Z',-13);wrot(r,'FK-Head','Z',float(arg.get('head',-24)));wrot(r,'FK-Head','Y',float(arg.get('tilt',0)));wmove(r,'TGT-Eyes',(.10,-2.6,1.55))
if 'smile' in arg: act(r,'Faceposes',float(arg['smile']))
def off(n,d):
    upd();p=r.pose.bones[n];p.location=V(p.location)+V(d);upd()
for a in arg.get('lip','').split(';'):
    if a: n,x,y,z=a.split(',');off(n,(float(x),float(y),float(z)))
S=float(arg.get('s',.5));sc.render.resolution_x=int(780*S);sc.render.resolution_y=int(1688*S);sc.render.resolution_percentage=100
sc.render.engine='CYCLES';sc.cycles.samples=int(arg.get('spp',32));sc.cycles.use_adaptive_sampling=True;sc.cycles.adaptive_threshold=.02;sc.cycles.use_denoising=True;sc.cycles.max_bounces=8;sc.cycles.sample_clamp_indirect=6;sc.cycles.caustics_reflective=False;sc.cycles.caustics_refractive=False
sc.view_settings.view_transform='AgX';sc.view_settings.look='AgX - Medium High Contrast';sc.view_settings.exposure=float(arg.get('ev',.35))
if 'crop' in arg:
    a=[float(v) for v in arg['crop'].split(',')];sc.render.use_border=True;sc.render.use_crop_to_border=True;sc.render.border_min_x,sc.render.border_max_x,sc.render.border_min_y,sc.render.border_max_y=a
if 'save' in arg: bpy.ops.wm.save_as_mainfile(filepath=B+'/room.blend')
t=time.time();sc.render.filepath=arg['out'];sc.render.image_settings.file_format='PNG';bpy.ops.render.render(write_still=True);print('SEC',round(time.time()-t))
