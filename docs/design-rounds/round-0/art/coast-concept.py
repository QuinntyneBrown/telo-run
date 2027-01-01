"""Concept art of a coastal path for Telo Run's round 0 designs. The place is invented: the real course is not chosen yet.
   blender -b -P coast-concept.py -- <view[@WxH],view[@WxH]...> <out dir> [width height samples]"""
import bpy, sys, math, os
import numpy as np
from mathutils import Vector, Matrix
A=sys.argv[sys.argv.index('--')+1:]; VIEW=A[0]; OUT=A[1]; W,H,S=(int(a) for a in A[2:5]) if len(A)>4 else (1920,1080,96)
rng=np.random.default_rng(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene; col=sc.collection
# ---- noise
def vnoise(x,y,seed=0):
    xi=np.floor(x).astype(np.int64); yi=np.floor(y).astype(np.int64); xf=x-xi; yf=y-yi
    def h(a,b):
        n=(a*374761393+b*668265263+seed*1442695041)&0x7fffffff; n=((n^(n>>13))*1274126177)&0x7fffffff
        return ((n^(n>>16))&0xffff)/65535.
    u=xf*xf*(3-2*xf); v=yf*yf*(3-2*yf)
    return (h(xi,yi)*(1-u)+h(xi+1,yi)*u)*(1-v)+(h(xi,yi+1)*(1-u)+h(xi+1,yi+1)*u)*v
def fbm(x,y,o=5,seed=0):
    s=0;a=.5
    for i in range(o): s=s+a*vnoise(x*2**i,y*2**i,seed+i); a*=.5
    return s
# ---- land
def pathx(y): return 5.5*np.sin(y/30.)+np.where(y>40,((y-40)**2)*0.0021,0)-np.where(y>170,((y-170)**2)*0.0052,0)
def coast(y): return pathx(y)+6.5+5*(fbm(y/22.,y*0+3.3,4,3)-.45)*2.2
def ph(y): return 1.1*np.sin(y/27.)+y*0.018
SEA=-20.
def land(x,y):
    p=pathx(y); d=x-p; e=x-coast(y)
    base=ph(y)
    left=np.clip(-d-2.2,0,None)
    hill=0.085*left+0.0016*left**2; hill=np.where(left>60,0.085*60+0.0016*3600+(left-60)*0.12,hill)
    rough=(fbm(x/7.,y/7.,5,11)-.48)*np.clip((np.abs(d)-1.3)/3,0,1)*1.5
    big=(fbm(x/45.,y/45.,3,21)-.45)*np.clip((np.abs(d)-4)/20,0,1)*9
    z=base+hill+rough+big*(d<0)
    drop=np.clip(e,0,None); cl=(1-np.exp(-drop/2.6))
    ledge=(fbm(x/3.,y/3.,4,31)-.45)*7*np.clip(drop/3,0,1)
    z=z*(1-cl)+(SEA-4)*cl+ledge*(1-cl*.4)
    end=np.clip((y-300)/40,0,1); z=z*(1-end)+(SEA-6)*end
    return z
def grid(xs,ys,f,name,rel=True):
    X,Y=np.meshgrid(xs,ys)
    if rel: X=X+pathx(Y)
    Z=f(X,Y); n,m=X.shape
    v=np.stack([X,Y,Z],-1).reshape(-1,3); i=np.arange(n*m).reshape(n,m)
    fa=np.stack([i[:-1,:-1],i[:-1,1:],i[1:,1:],i[1:,:-1]],-1).reshape(-1,4)
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],fa); me.polygons.foreach_set('use_smooth',np.ones(len(fa),bool))
    o=bpy.data.objects.new(name,me); col.objects.link(o); return o,X,Y
def attr(o,name,vals):
    a=o.data.attributes.new(name,'FLOAT','POINT'); a.data.foreach_set('value',np.asarray(vals,np.float32).ravel())
# ---- materials
HAZE=(0.74,0.46,0.38,1)
def srgb(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
class M:
    def __init__(s,name,haze=1700.):
        s.m=bpy.data.materials.new(name); s.m.use_nodes=True; s.n=s.m.node_tree.nodes; s.l=s.m.node_tree.links
        s.b=s.n.get('Principled BSDF'); s.o=[k for k in s.n if k.type=='OUTPUT_MATERIAL'][0]; s.h=haze
    def new(s,t,**k):
        q=s.n.new(t)
        for a,b in k.items(): setattr(q,a,b)
        return q
    def link(s,a,b): s.l.new(a,b)
    def noise(s,scale,detail=6,rough=.55,coord=None):
        t=s.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value=scale; t.inputs['Detail'].default_value=detail; t.inputs['Roughness'].default_value=rough
        if coord is None: coord=s.new('ShaderNodeNewGeometry').outputs['Position']
        s.link(coord,t.inputs['Vector']); return t.outputs[0]
    def ramp(s,f,stops):
        r=s.new('ShaderNodeValToRGB'); e=r.color_ramp.elements
        while len(e)<len(stops): e.new(.5)
        for q,(p,c) in zip(e,stops): q.position=p; q.color=srgb(c) if isinstance(c,str) else c
        s.link(f,r.inputs[0]); return r.outputs[0]
    def mix(s,f,a,b,mode='MIX'):
        m=s.new('ShaderNodeMix',data_type='RGBA',blend_type=mode)
        for i,x in ((0,f),(6,a),(7,b)):
            if hasattr(x,'is_output'): s.link(x,m.inputs[i])
            else: m.inputs[i].default_value=x
        return m.outputs[2]
    def attr(s,n): q=s.new('ShaderNodeAttribute',attribute_name=n); return q.outputs['Fac']
    def bump(s,h,st=.5,d=.05):
        b=s.new('ShaderNodeBump'); b.inputs['Strength'].default_value=st; b.inputs['Distance'].default_value=d
        s.link(h,b.inputs['Height']); s.link(b.outputs[0],s.b.inputs['Normal'])
    def color(s,c):
        if hasattr(c,'is_output'): s.link(c,s.b.inputs['Base Color'])
        else: s.b.inputs['Base Color'].default_value=c
    def done(s,rough=.8):
        if rough is not None: s.b.inputs['Roughness'].default_value=rough
        src=s.o.inputs[0].links[0].from_socket
        cd=s.new('ShaderNodeCameraData'); mt=s.new('ShaderNodeMath',operation='DIVIDE'); mt.inputs[1].default_value=s.h; s.link(cd.outputs['View Distance'],mt.inputs[0])
        ex=s.new('ShaderNodeMath',operation='MULTIPLY'); ex.inputs[1].default_value=-1; s.link(mt.outputs[0],ex.inputs[0])
        ep=s.new('ShaderNodeMath',operation='EXPONENT'); s.link(ex.outputs[0],ep.inputs[0])
        iv=s.new('ShaderNodeMath',operation='SUBTRACT'); iv.inputs[0].default_value=1; s.link(ep.outputs[0],iv.inputs[1])
        lp=s.new('ShaderNodeLightPath'); mu=s.new('ShaderNodeMath',operation='MULTIPLY'); s.link(iv.outputs[0],mu.inputs[0]); s.link(lp.outputs['Is Camera Ray'],mu.inputs[1])
        em=s.new('ShaderNodeEmission'); em.inputs[0].default_value=HAZE; em.inputs[1].default_value=.92
        mx=s.new('ShaderNodeMixShader'); s.link(mu.outputs[0],mx.inputs[0]); s.link(src,mx.inputs[1]); s.link(em.outputs[0],mx.inputs[2]); s.link(mx.outputs[0],s.o.inputs[0]); return s.m
# land mesh: fine near path
xs=np.concatenate([np.linspace(-190,-40,60)[:-1],np.linspace(-40,-8,110)[:-1],np.linspace(-8,14,230)[:-1],np.linspace(14,60,70)])
ys=np.concatenate([np.linspace(-14,60,520)[:-1],np.linspace(60,345,760)])
L,X,Y=grid(xs,ys,land,'land'); D=X-pathx(Y)
edge=1.25+.35*(fbm(X*1.3,Y*1.3,4,5)-.5)*2
attr(L,'path',np.clip((edge-np.abs(D))/.35+.5,0,1)); attr(L,'cliff',np.clip((X-coast(Y)+.6)/1.4,0,1))
m=M('land'); n1=m.noise(.6); n2=m.noise(9,8,.65); n3=m.noise(45,4,.7)
g=m.ramp(n1,[(.3,'#4c5a2c'),(.5,'#6f7038'),(.7,'#94854a')])
st=m.ramp(n2,[(.25,'#a58f78'),(.5,'#c9b498'),(.8,'#e0d0b8')]); st=m.mix(.35,st,m.ramp(n3,[(.35,'#8e7c6a'),(.65,'#efe2cc')]),'OVERLAY')
sp=m.new('ShaderNodeSeparateXYZ'); m.link(m.new('ShaderNodeNewGeometry').outputs['Position'],sp.inputs[0])
cmb=m.new('ShaderNodeCombineXYZ'); k=m.new('ShaderNodeMath',operation='MULTIPLY'); k.inputs[1].default_value=6; m.link(sp.outputs[2],k.inputs[0]); m.link(k.outputs[0],cmb.inputs[2]); m.link(sp.outputs[1],cmb.inputs[1])
strata=m.noise(.35,7,.6,cmb.outputs[0])
rk=m.ramp(strata,[(.3,'#6d5446'),(.45,'#a07a5e'),(.6,'#c69c78'),(.75,'#8d6a55')])
c=m.mix(m.attr('cliff'),g,rk); c=m.mix(m.attr('path'),c,st); m.color(c); m.bump(n2,.6,.05); L.data.materials.append(m.done(.95))
# sea
sea,_,_=grid(np.linspace(-3000,9000,40),np.linspace(-1500,12000,40),lambda x,y:x*0+SEA,'sea',False)
m=M('sea',5200.); pos=m.new('ShaderNodeNewGeometry').outputs['Position']; mp=m.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1,.45,1); mp.inputs['Rotation'].default_value=(0,0,.5); m.link(pos,mp.inputs[0])
a=m.noise(.16,8,.62,mp.outputs[0]); m.color(m.ramp(m.noise(.012,3),[(.35,'#0b4a55'),(.65,'#11697076'[:7])])); m.bump(a,.55,1.6)
m.b.inputs['IOR'].default_value=1.33; sea.data.materials.append(m.done(.09))
# distant headlands
def ridge(name,cx,cy,w,d,h,seed,haze):
    def f(x,y):
        u=(x-cx)/w; v=(y-cy)/d; r=np.clip(1-(np.abs(u)**2.6+np.abs(v)**2.),0,1)
        return SEA-3+ (h*r**.45*(.45+.9*fbm(x/w*5+seed,y/d*3,5,seed)))
    o,_,_=grid(np.linspace(cx-w,cx+w,260),np.linspace(cy-d,cy+d,70),f,name,False)
    m=M(name,haze); m.color(m.ramp(m.noise(.02,8),[(.35,'#3f5236'),(.55,'#6d6b43'),(.7,'#9a7b5e')])); o.data.materials.append(m.done(.95))
ridge('h1',330,760,260,170,95,2,1500.); ridge('h2',-60,1250,520,240,190,5,1500.); ridge('h3',1050,2300,700,300,250,8,1700.); ridge('h4',-900,2700,1200,500,520,9,1600.); ridge('isle',1150,1500,120,60,42,4,1700.)
# ---- scatter by geometry nodes
def scatter(name,P,scale,rot,idx,objs):
    c=bpy.data.collections.new(name+'_src'); sc.collection.children.link(c)
    for i,o in enumerate(objs): o.name=f'{name}_{i:02d}'; c.objects.link(o); col.objects.unlink(o) if o.name in col.objects else None
    me=bpy.data.meshes.new(name); me.from_pydata(P,[],[]); o=bpy.data.objects.new(name,me); col.objects.link(o)
    attr(o,'s',scale)
    a=me.attributes.new('r','FLOAT_VECTOR','POINT'); a.data.foreach_set('vector',np.asarray(rot,np.float32).ravel())
    a=me.attributes.new('i','INT','POINT'); a.data.foreach_set('value',np.asarray(idx,np.int32))
    t=bpy.data.node_groups.new(name,'GeometryNodeTree'); t.interface.new_socket('G',in_out='INPUT',socket_type='NodeSocketGeometry'); t.interface.new_socket('G',in_out='OUTPUT',socket_type='NodeSocketGeometry')
    N=t.nodes; gi=N.new('NodeGroupInput'); go=N.new('NodeGroupOutput'); ip=N.new('GeometryNodeInstanceOnPoints'); ci=N.new('GeometryNodeCollectionInfo'); ci.inputs[0].default_value=c; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True
    mp=N.new('GeometryNodeMeshToPoints')
    def na(n,ty): q=N.new('GeometryNodeInputNamedAttribute'); q.data_type=ty; q.inputs[0].default_value=n; return q.outputs[0]
    t.links.new(gi.outputs[0],mp.inputs[0]); t.links.new(mp.outputs[0],ip.inputs['Points']); t.links.new(ci.outputs[0],ip.inputs['Instance']); ip.inputs['Pick Instance'].default_value=True
    t.links.new(na('i','INT'),ip.inputs['Instance Index']); t.links.new(na('s','FLOAT'),ip.inputs['Scale']); t.links.new(na('r','FLOAT_VECTOR'),ip.inputs['Rotation']); t.links.new(ip.outputs[0],go.inputs[0])
    o.modifiers.new('gn','NODES').node_group=t; c.hide_render=False
    lc=bpy.context.view_layer.layer_collection.children[c.name]; lc.exclude=False
    for q in objs: q.location=(0,0,-900)
    return o
def leafmat(name,stops,trans=.35):
    m=M(name); oi=m.new('ShaderNodeObjectInfo'); c=m.ramp(oi.outputs['Random'],stops); t=m.attr('t'); dk=m.ramp(t,[(0,(.25,.25,.22,1)),(1,(1.1,1.1,1.1,1))]); c=m.mix(1.,c,dk,'MULTIPLY'); m.color(c)
    tr=m.new('ShaderNodeBsdfTranslucent'); m.link(c,tr.inputs[0]); mx=m.new('ShaderNodeMixShader'); mx.inputs[0].default_value=trans; m.link(m.b.outputs[0],mx.inputs[1]); m.link(tr.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.o.inputs[0]); return m.done(.6)
def blades(n,hh,w,spread,lean,mat,seg=4):
    V=[];F=[];T=[]
    for _ in range(n):
        a=rng.uniform(0,6.283); r=spread*math.sqrt(rng.uniform()); bx,by=r*math.cos(a),r*math.sin(a); h=hh*rng.uniform(.55,1.1); d=rng.uniform(0,6.283); l=lean*rng.uniform(.3,1.2)*h; s=d+1.57
        for k in range(seg+1):
            t=k/seg; ww=w*(1-t**1.6)*.5+.0006; x=bx+l*t*t*math.cos(d); y=by+l*t*t*math.sin(d); z=h*(t-.18*t*t*lean); V+= [(x+ww*math.cos(s),y+ww*math.sin(s),z),(x-ww*math.cos(s),y-ww*math.sin(s),z)]; T+=[t,t]
            if k: b=len(V)-4; F.append((b,b+1,b+3,b+2))
    me=bpy.data.meshes.new('b'); me.from_pydata(V,[],F); o=bpy.data.objects.new('b',me); col.objects.link(o); attr(o,'t',T); me.materials.append(mat); return o
gm=leafmat('grass',[(0,'#5d7a2e'),(.35,'#7d8c3a'),(.65,'#a99a52'),(1,'#d0b878')])
gd=leafmat('scrub',[(0,'#34502c'),(.5,'#4d6a35'),(1,'#6a7d42')],.2)
tufts=[blades(34,.42,.011,.12,.55,gm) for _ in range(4)]+[blades(46,.26,.012,.16,.8,gd) for _ in range(2)]
def field(n,x0,x1,y0,y1,p=1.):
    y=y0+(y1-y0)*rng.uniform(size=n)**p; d=rng.uniform(x0,x1,n); return d+pathx(y),y,d
xs1,ys1,ds=[np.concatenate(q) for q in zip(field(260000,-16,8,-9,45),field(230000,-40,12,30,130,.9),field(150000,-90,20,100,300))]
keep=(np.abs(ds)>1.28+.35*(fbm(xs1*1.3,ys1*1.3,4,5)-.5)*2+rng.exponential(.12,len(ds)))&(xs1<coast(ys1)+rng.uniform(-.3,1.2,len(ds)))
keep&=(fbm(xs1/2.2,ys1/2.2,3,77)+rng.uniform(-.18,.18,len(ds))>.36)
x,y,d=xs1[keep],ys1[keep],ds[keep]; z=land(x,y); far=np.clip(y/90,0,2.2)
sz=(.55+.6*fbm(x/3,y/3,3,41))*rng.uniform(.7,1.25,len(x))*(1+far*.7)*np.clip(.45+(np.abs(d)-1.2)*.5,.45,1)
rot=np.stack([rng.normal(-.12,.1,len(x)),rng.normal(.1,.1,len(x)),rng.uniform(0,6.28,len(x))],1)
sel=np.where(fbm(x/4,y/4,3,55)>.52,rng.integers(4,6,len(x)),rng.integers(0,4,len(x)))
scatter('grass',np.stack([x,y,z-.02],1),sz,rot,sel,tufts); print('grass',len(x))
# thrift: pink heads on short stems
pm=M('thrift'); oi=pm.new('ShaderNodeObjectInfo'); pm.color(pm.ramp(oi.outputs['Random'],[(0,'#d9668f'),(.5,'#ec8fae'),(1,'#f6b9cb')])); pm.b.inputs['Subsurface Weight'].default_value=.2; pm=pm.done(.7)
def thrift():
    o=blades(30,.09,.008,.11,.6,gd,2); me=o.data; V=[v.co[:] for v in me.vertices]; F=[tuple(p.vertices) for p in me.polygons]; T=[0.6]*len(V); nf=len(F)
    for _ in range(11):
        a=rng.uniform(0,6.28); r=.12*math.sqrt(rng.uniform()); cx,cy=r*math.cos(a),r*math.sin(a); h=rng.uniform(.13,.24); R=rng.uniform(.014,.021); b=len(V)
        for i in range(4):
            for j in range(7): ph_=i/3*math.pi; th=j/7*6.283; V.append((cx+R*math.sin(ph_)*math.cos(th),cy+R*math.sin(ph_)*math.sin(th),h+R*.8*math.cos(ph_)))
        F+=[(b+i*7+j,b+(i+1)*7+j,b+(i+1)*7+(j+1)%7,b+i*7+(j+1)%7) for i in range(3) for j in range(7)]; T+=[1]*28
        b=len(V); V+=[(cx-.002,cy,0),(cx+.002,cy,0),(cx+.002,cy,h),(cx-.002,cy,h)]; F.append((b,b+1,b+2,b+3)); T+=[.5]*4
    m2=bpy.data.meshes.new('t'); m2.from_pydata(V,[],F); m2.materials.append(gd); m2.materials.append(pm)
    for i,p in enumerate(m2.polygons): p.material_index=1 if i>=nf and len(p.vertices)==4 and max(V[v][2] for v in p.vertices)>.1 and min(V[v][2] for v in p.vertices)>.05 else 0
    bpy.data.objects.remove(o); o=bpy.data.objects.new('t',m2); col.objects.link(o); attr(o,'t',T); return o
xf,yf,df=field(120000,-22,7,-6,120,1.3); k=(np.abs(df)>1.35)&(xf<coast(yf)+.5)&(fbm(xf/2.6,yf/2.6,3,91)+.10*(df>0)+rng.uniform(-.05,.05,len(df))>.57)
xf,yf=xf[k],yf[k]; n=len(xf); print('thrift',n)
scatter('thrift',np.stack([xf,yf,land(xf,yf)+.02],1),rng.uniform(.9,1.6,n)*(1+yf/110),np.stack([rng.normal(0,.12,n),rng.normal(0,.12,n),rng.uniform(0,6.28,n)],1),rng.integers(0,3,n),[thrift() for _ in range(3)])
# rocks
rm=M('rock'); rn=rm.noise(3,8,.65); rm.color(rm.ramp(rn,[(.3,'#6c5a4e'),(.5,'#a08872'),(.72,'#cdb79c')])); rm.bump(rn,.7,.08); rm=rm.done(.9)
def rock(seed):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=5,radius=.5); o=bpy.context.object; v=np.array([q.co for q in o.data.vertices]); 
    q=fbm(v[:,0]*2+seed*9+20,v[:,1]*2+v[:,2]*1.7+20,5,seed); v*= (0.55+q*.95)[:,None]; v[:,2]*=.6; v=np.sign(v)*np.abs(v)**.93
    o.data.vertices.foreach_set('co',v.astype(np.float32).ravel()); o.data.polygons.foreach_set('use_smooth',np.ones(len(o.data.polygons),bool)); o.data.materials.append(rm); return o
yr=rng.uniform(-5,280,900); xr=np.where(rng.uniform(size=900)<.75,coast(yr)+rng.normal(.8,1.1,900),pathx(yr)-rng.uniform(2.2,30,900)); xr=np.where(np.abs(xr-pathx(yr))<2,pathx(yr)+2.4,xr)
scatter('rock',np.stack([xr,yr,land(xr,yr)+.02],1),rng.lognormal(-.75,.7,900),rng.uniform(0,6.28,(900,3))*np.array([.1,.1,1]),rng.integers(0,4,900),[rock(i) for i in range(4)])
# wind-shaped pines
nm=leafmat('needle',[(0,'#1f3b2a'),(.5,'#30523a'),(1,'#4f6b45')],.15); bm=M('bark'); bm.color(bm.ramp(bm.noise(14),[(.35,'#4a372d'),(.65,'#8a6a56')])); bm=bm.done(.95)
need=[blades(60,.34,.014,.10,1.1,nm,2) for _ in range(3)]
NP=[];NS=[]
def tube(pts,rad):
    cu=bpy.data.curves.new('t','CURVE'); cu.dimensions='3D'; cu.bevel_depth=1; cu.bevel_resolution=3; s=cu.splines.new('NURBS'); s.points.add(len(pts)-1); s.use_endpoint_u=True; s.order_u=3
    for p,q,r in zip(s.points,pts,rad): p.co=(*q,1); p.radius=r
    cu.materials.append(bm); o=bpy.data.objects.new('t',cu); col.objects.link(o)
def pine(x,y,h,lean):
    z=float(land(np.array([x]),np.array([y]))[0]); b=np.array([x,y,z-.2]); top=b+np.array([-lean*h*.55,.1*h,h*.86])
    pts=[b+(top-b)*t+np.array([.10*h*math.sin(t*3.2),0,0]) for t in np.linspace(0,1,6)]; tube(pts,np.linspace(.045*h,.018*h,6))
    for _ in range(9):
        a=rng.uniform(0,6.28); r=h*rng.uniform(.08,.36); c=top+np.array([r*math.cos(a)-lean*h*.12,r*math.sin(a),h*rng.uniform(-.06,.12)]); st=pts[rng.integers(3,6)]
        tube([st,(st+c)/2+[0,0,-.03*h],c],[.016*h,.011*h,.006*h]); nn=430; R=h*rng.uniform(.14,.2); u=rng.normal(size=(nn,3)); u/=np.linalg.norm(u,axis=1)[:,None]; q=c+u*R*(rng.uniform(.55,1,nn)**.5)[:,None]*np.array([1.35,1.2,.42]); NP.append(q); NS.append(np.full(nn,h*.085)*rng.uniform(.7,1.3,nn))
for dd,yy,h,l in [(-8.5,16,5.2,.5),(-13,24,6.4,.4),(-7,43,5.5,.6),(-15,52,7,.4),(-10,70,6,.5),(-22,40,7.5,.3),(-5.5,92,6,.6),(-18,100,8,.3),(-9,122,7,.5),(-26,75,8,.3),(-12,150,7,.5),(-6,172,7,.5),(-20,165,8,.4),(5,118,4,.7),(-30,130,9,.3),(4.5,205,6,.6),(-7,222,7,.5),(-16,240,8,.4)]: pine(float(pathx(np.array(yy*1.)))+dd,yy,h,l)
NP=np.concatenate(NP);NS=np.concatenate(NS);n=len(NP); scatter('needles',NP,NS*3.2,rng.uniform(-1.2,1.2,(n,3))*np.array([1,1,3]),rng.integers(0,3,n),need)
# lighthouse on h1's shoulder
wm=M('white',2600.); wm.color((.8,.78,.74,1)); wm=wm.done(.6); lx,ly=196,560
bpy.ops.mesh.primitive_cone_add(vertices=32,radius1=4.2,radius2=2.6,depth=30,location=(lx,ly,SEA+27)); bpy.context.object.data.materials.append(wm)
bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=3.4,depth=1,location=(lx,ly,SEA+42.4)); bpy.context.object.data.materials.append(wm)
bpy.ops.mesh.primitive_cylinder_add(vertices=24,radius=1.8,depth=4,location=(lx,ly,SEA+45)); bpy.context.object.data.materials.append(rm)
bpy.ops.mesh.primitive_cone_add(vertices=24,radius1=2.6,radius2=.2,depth=2.4,location=(lx,ly,SEA+48)); bpy.context.object.data.materials.append(rm)
bpy.ops.mesh.primitive_uv_sphere_add(radius=1,location=(lx,ly,SEA-2)); o=bpy.context.object; o.scale=(34,22,16); o.data.materials.append(rm)
# gulls
def gull(p,s,a):
    V=[(-1,.12,.18),(-.45,.0,.3),(0,-.12,.0),(.45,.0,.3),(1,.12,.18),(.42,.26,.27),(0,.3,.0),(-.42,.26,.27)]; me=bpy.data.meshes.new('g'); me.from_pydata(V,[],[(0,1,7),(1,2,6,7),(2,3,5,6),(3,4,5)]); me.materials.append(wm); o=bpy.data.objects.new('g',me); o.location=p; o.scale=(s,)*3; o.rotation_euler=(.2,a,a*2); col.objects.link(o)
for i in range(7): gull((rng.uniform(8,30),rng.uniform(45,85),rng.uniform(5,14)),rng.uniform(.5,.8),rng.uniform(-.4,.4))
# ---- runners
def fabric(name,hexc,ghost=False):
    m=M(name)
    m.color(srgb(hexc))
    if ghost:
        lw=m.new('ShaderNodeLayerWeight'); lw.inputs[0].default_value=.45; em=m.new('ShaderNodeEmission'); em.inputs[0].default_value=srgb('#e8f4ff'); em.inputs[1].default_value=1.5; tr=m.new('ShaderNodeBsdfTransparent'); mx=m.new('ShaderNodeMixShader'); cl=m.new('ShaderNodeMath',operation='MULTIPLY_ADD'); cl.inputs[1].default_value=.75; cl.inputs[2].default_value=.16; m.link(lw.outputs['Facing'],cl.inputs[0]); m.link(cl.outputs[0],mx.inputs[0]); m.link(tr.outputs[0],mx.inputs[1]); m.link(em.outputs[0],mx.inputs[2]); m.link(mx.outputs[0],m.o.inputs[0])
    return m.done(.65)
PEOPLE=os.environ.get('TELO_PEOPLE',os.path.join(OUT,'people'))
def haze(mt):
    """Gives a loaded material the same distance haze as the land."""
    if not mt or not mt.use_nodes or mt.get('hazed'): return
    w=M.__new__(M); w.m=mt; w.n=mt.node_tree.nodes; w.l=mt.node_tree.links; w.b=None; w.h=1700.; w.o=[k for k in w.n if k.type=='OUTPUT_MATERIAL'][0]
    if w.o.inputs[0].links: w.done(None); mt['hazed']=1
def runner(x,y,who,pose,ghost=False,yaw=None):
    """Loads one figure built by people.py: a skinned human body in real kit, posed at one moment of a running gait."""
    with bpy.data.libraries.load(os.path.join(PEOPLE,f'{who}-{pose}.blend')) as (src,dst): dst.objects=[n for n in src.objects]
    em=bpy.data.objects.new('runner',None); col.objects.link(em); rig=None
    for o in dst.objects:
        if o is None or o.type not in ('MESH','ARMATURE'): continue
        col.objects.link(o)
        if o.type=='ARMATURE': rig=o; o.hide_render=True
    rig.parent=em; bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); low=9
    gm=fabric('ghost','#ffffff',True) if ghost else None
    for o in dst.objects:
        if o is None or o.type!='MESH': continue
        e=o.evaluated_get(dg); z=min((e.matrix_world@v.co).z for v in e.data.vertices); low=min(low,z)
        for sl in o.material_slots:
            if ghost: sl.material=gm
            else: haze(sl.material)
    slope=math.atan2(float(pathx(np.array(y+1.))-pathx(np.array(y-1.))),2)
    em.location=(x,y,float(land(np.array([x]),np.array([y]))[0])-low+rig.get('lift',0)+.004); em.rotation_euler=(0,0,math.pi-slope if yaw is None else yaw)
def px(y,off): return float(pathx(np.array(float(y))))+off
def at(y,off,who,pose,**k): runner(px(y,off),y,who,pose,**k)
def race():
    """Third: Mateo is 12 m ahead, Amara 32 m. Ingrid is 7 m behind, out of view unless the camera steps aside."""
    at(3.4,.05,'you','toeoff'); at(15.4,-.35,'mateo','flight-'); at(35.4,.3,'amara','toeoff'); at(-3.6,-.3,'ingrid','drive')
def stretch():
    at(3.4,.05,'you','toeoff'); at(8.4,-.6,'mateo','flight-'); at(12.5,.45,'amara','toeoff')
def start():
    at(3.6,0,'you','stand')
    for who,off,yy in (('amara',-.78,3.9),('mateo',.8,3.95),('ingrid',-1.15,5.1),('kenji',-.38,5.2),('leila',.42,5.15),('tomas',1.15,5.3),('priya',0,6.5)): at(yy,off,who,'stand')
def arch(y):
    z=float(land(np.array([px(y,0)]),np.array([y]))[0]); pk=M('p'); pk.color(srgb('#ff6f91')); pk=pk.done(.5); wd=M('w'); wd.color(srgb('#f7f1e6')); wd=wd.done(.6)
    for s in (-1,1):
        bpy.ops.mesh.primitive_cylinder_add(vertices=20,radius=.055,depth=3.1,location=(px(y,s*1.95),y,z+1.45)); bpy.context.object.data.materials.append(wd)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(px(y,0),y,z+2.85)); o=bpy.context.object; o.scale=(4.02,.06,.42); o.data.materials.append(pk)
    bpy.ops.mesh.primitive_cube_add(size=1,location=(px(y,0),y,z+.012)); o=bpy.context.object; o.scale=(2.7,.22,.02); o.data.materials.append(wd)
def ghostrace():
    at(3.4,.35,'you','toeoff'); at(7.4,-.5,'you','drive',ghost=True); at(17,.4,'amara','flight-')
# ---- light
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; N=w.node_tree.nodes; K=w.node_tree.links; bg=N['Background']
tc=N.new('ShaderNodeTexCoord'); sx=N.new('ShaderNodeSeparateXYZ'); K.new(tc.outputs['Generated'],sx.inputs[0]); rp=N.new('ShaderNodeValToRGB'); e=rp.color_ramp.elements
stops=[(0,'#e8906f'),(.03,'#f5a47c'),(.09,'#f3ad90'),(.18,'#dba6a6'),(.34,'#8fa9bd'),(.6,'#4d86a6'),(1,'#2f6688')]
while len(e)<len(stops): e.new(.5)
for q,(p,c) in zip(e,stops): q.position=p; q.color=srgb(c)
K.new(sx.outputs[2],rp.inputs[0])
SUN=Vector((math.sin(math.radians(40)),math.cos(math.radians(40)),math.tan(math.radians(9)))).normalized()
dt=N.new('ShaderNodeVectorMath'); dt.operation='DOT_PRODUCT'; dt.inputs[1].default_value=SUN; nz=N.new('ShaderNodeVectorMath'); nz.operation='NORMALIZE'; K.new(tc.outputs['Generated'],nz.inputs[0]); K.new(nz.outputs[0],dt.inputs[0])
gl=N.new('ShaderNodeValToRGB'); g=gl.color_ramp.elements; g[0].position=.55; g[0].color=(0,0,0,1); g[1].position=1; g[1].color=(1.0,.50,.20,1); q=g.new(.93); q.color=(.20,.09,.035,1); q=g.new(.992); q.color=(.62,.32,.13,1); K.new(dt.outputs['Value'],gl.inputs[0])
# thin clouds
mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,1.2,7); K.new(tc.outputs['Generated'],mp.inputs[0]); cn=N.new('ShaderNodeTexNoise'); cn.inputs['Scale'].default_value=2.1; cn.inputs['Detail'].default_value=9; cn.inputs['Roughness'].default_value=.6; K.new(mp.outputs[0],cn.inputs[0]); cr=N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position=.52; cr.color_ramp.elements[1].position=.78; cr.color_ramp.elements[1].color=(.7,.7,.7,1); K.new(cn.outputs[0],cr.inputs[0])
m1=N.new('ShaderNodeMix'); m1.data_type='RGBA'; K.new(cr.outputs[0],m1.inputs[0]); K.new(rp.outputs[0],m1.inputs[6]); m1.inputs[7].default_value=srgb('#ffdccb')
ad=N.new('ShaderNodeMix'); ad.data_type='RGBA'; ad.blend_type='ADD'; ad.inputs[0].default_value=1; K.new(m1.outputs[2],ad.inputs[6]); K.new(gl.outputs[0],ad.inputs[7]); K.new(ad.outputs[2],bg.inputs[0]); bg.inputs[1].default_value=1.0
s=bpy.data.lights.new('sun','SUN'); s.energy=6.4; s.angle=math.radians(.7); s.color=(1,.70,.46); so=bpy.data.objects.new('sun',s); col.objects.link(so); LAMP=Vector((SUN.x,SUN.y,math.hypot(SUN.x,SUN.y)*math.tan(math.radians(17)))).normalized(); so.rotation_euler=(-LAMP).to_track_quat('-Z','Y').to_euler()
f=bpy.data.lights.new('fill','SUN'); f.energy=.45; f.angle=2; f.color=(.80,.88,1); fo=bpy.data.objects.new('fill',f); col.objects.link(fo); fo.rotation_euler=Vector((-.25,1,-.6)).to_track_quat('-Z','Y').to_euler()
# ---- camera
cam=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',cam); col.objects.link(co); sc.camera=co
def look(p,t,lens): co.location=p; co.rotation_euler=(Vector(t)-Vector(p)).to_track_quat('-Z','Y').to_euler(); cam.lens=lens; cam.clip_end=20000
def gz(x,y): return float(land(np.array([float(x)]),np.array([float(y)]))[0])
V={'race':(race,lambda:look((px(-1.6,.25),-1.6,gz(px(-1.6,0),-1.6)+2.35),(px(9,.75),12,gz(px(12,0),12)+1.35),26)),
 'race_tall':(race,lambda:look((px(-2.6,.1),-2.6,gz(px(-2.6,0),-2.6)+2.5),(px(9,.3),12,gz(px(12,0),12)+.9),30)),
 'hero':(lambda:None,lambda:look((px(-9,-1.5),-9,gz(px(-9,0),-9)+5.2),(px(30,5),42,3.2),24)),
 'start':(lambda:(start(),arch(8.2)),lambda:look((px(-2.4,.9),-2.4,gz(px(-2.4,0),-2.4)+2.15),(px(8,.3),8,gz(px(8,0),8)+1.45),27)),
 'finish':(lambda:(stretch(),arch(16)),lambda:look((px(-1.2,-1.0),-1.2,gz(px(-1.2,0),-1.2)+1.75),(px(12,.5),13,gz(px(12,0),12)+1.6),27)),
 'ghost':(ghostrace,lambda:look((px(-1.6,.25),-1.6,gz(px(-1.6,0),-1.6)+2.35),(px(9,.75),12,gz(px(12,0),12)+1.35),26))}
V['eyes']=(race,lambda:look((px(3.4,.05),4.6,gz(px(4.6,0),4.6)+1.62),(px(14,.6),16,gz(px(14,0),16)+1.25),26))
V['wide']=(race,lambda:look((px(-3,-7.5),-4,gz(px(-4,-7.5),-4)+3.9),(px(14,1.5),15,gz(px(14,0),15)+.4),25))
V['tape']=(lambda:(at(3.4,.05,'you','toeoff'),arch(7.5)),V['finish'][1])
V['solo']=(lambda:at(3.4,.05,'you','toeoff'),V['race'][1])
# ---- the director's shots, and wide strips for TVs, laptops and sideways phones (3.6 to 1)
def shot(p,t,lens,fd=None,fs=4.):
    """p and t are (distance along the path, steps aside, height above the path)."""
    def q(a): return (px(a[0],a[1]),a[0],gz(px(a[0],0),a[0])+a[2])
    look(q(p),q(t),lens); cam.clip_start=.05
    if fd: cam.dof.use_dof=True; cam.dof.focus_distance=fd; cam.dof.aperture_fstop=fs
def cast(you,*others):
    def go():
        at(you[0],you[1],'you',you[2])
        for who,y,off,pose in others: at(y,off,who,pose)
    return go
Y=14.
FIELD3=cast((3.4,.05,'toeoff'),('mateo',15.4,-.35,'flight-'),('amara',35.4,.3,'toeoff'))
V['race_strip']=(FIELD3,lambda:shot((-4.6,1.25,1.95),(12,-.2,.72),27))
V['solo_strip']=(cast((3.4,.05,'toeoff')),V['race_strip'][1])
V['ghost_strip']=(ghostrace,lambda:shot((-4.6,-.1,1.95),(12,.1,.72),27))
V['start_strip']=(V['start'][0],lambda:shot((-6.,1.2,2.2),(8,0,1.3),24))
V['tape_strip']=(lambda:(at(3.4,.05,'you','toeoff'),arch(7.5)),lambda:shot((-6.5,-1.2,1.9),(8,.1,1.45),25))
V['eyes_strip']=(race,lambda:shot((4.6,.05,1.62),(16,.2,1.35),26))
V['wide_strip']=(race,lambda:look((px(-5,-6.5),-7,gz(px(-7,-6.5),-7)+3.2),(px(14,1.5),15,gz(px(14,0),15)+.7),25))
# Side: you have just passed Ingrid
SIDE=cast((Y,.1,'toeoff'),('ingrid',Y-2.3,-.55,'drive'))
V['side']=(SIDE,lambda:shot((Y-.5,5.0,1.0),(Y-.9,0,.95),40,4.9,2.))
V['side_strip']=(SIDE,lambda:shot((Y-.3,6.4,1.1),(Y-.7,0,.95),30,6.3,2.))
V['side_tall']=(SIDE,lambda:shot((Y-.5,7.2,1.15),(Y-1.05,0,1.5),46,7.1,2.))
# Front: Ingrid is 7 m behind
FRONT=cast((Y,.15,'toeoff'),('ingrid',Y-7,.85,'drive'))
V['front']=(FRONT,lambda:shot((Y+5.4,.95,.95),(Y-.4,-.25,.95),38,5.4,2.8))
V['front_strip']=(FRONT,lambda:shot((Y+6.6,.95,1.0),(Y-.4,-.35,.93),28,6.6,2.8))
V['front_tall']=(FRONT,lambda:shot((Y+6.,.95,.95),(Y-.6,-.25,1.05),52,6.,2.8))
# Duel: over your shoulder, Mateo 7.5 m ahead
DUEL=cast((Y,-.35,'toeoff'),('mateo',Y+7.5,.25,'flight-'),('amara',Y+27,-.2,'toeoff'))
V['duel']=(DUEL,lambda:shot((Y-2.3,.55,1.55),(Y+7.5,-.25,1.02),27,2.6,5.6))
V['duel_strip']=(DUEL,lambda:shot((Y-3.1,.75,1.5),(Y+7.5,-.35,1.0),24,3.2,5.6))
V['duel_tall']=(DUEL,lambda:shot((Y-3.,.6,1.6),(Y+7.5,-.1,1.05),30,3.1,5.6))
# Ground: a surge, from the height of the grass
GROUND=cast((Y,-.1,'toeoff'),('mateo',Y+12,-.55,'flight-'),('amara',Y+32,.3,'toeoff'))
V['ground']=(GROUND,lambda:shot((Y-2.7,.95,.24),(Y+2.5,-.2,1.0),21,2.9,5.6))
V['ground_strip']=(GROUND,lambda:shot((Y-5.2,.55,.3),(Y+6,-.2,1.1),27,5.3,5.6))
V['ground_tall']=(GROUND,lambda:shot((Y-3.6,.5,.24),(Y+2.5,0,1.3),27,3.7,5.6))
# Sky: the long view
SKY=cast((Y,0,'toeoff'),('mateo',Y+12,-.35,'flight-'),('amara',Y+32,.3,'toeoff'),('ingrid',Y-7,-.3,'drive'))
V['sky']=(SKY,lambda:look((px(Y,0)-9.5,Y-15,gz(px(Y,0),Y)+9.),(px(Y+14,1.),Y+14,gz(px(Y+14,0),Y+14)+.2),30))
V['sky_strip']=(SKY,lambda:look((px(Y,0)-9.5,Y-15,gz(px(Y,0),Y)+7.5),(px(Y+14,2.),Y+11,gz(px(Y+14,0),Y+14)-1.3),25))
V['sky_tall']=(SKY,lambda:look((px(Y,0)-7.5,Y-17,gz(px(Y,0),Y)+9.),(px(Y+14,-.5),Y+14,gz(px(Y+14,0),Y+14)+.2),34))
# Finish: a long lens from behind. The arch is 150 m on, across the bay, as the numbers say. Mateo is 3 m ahead.
Z=60.
FIN=lambda:(at(Z,.35,'you','toeoff'),at(Z+2.8,-.75,'mateo','flight-'),at(Z+22,.1,'amara','toeoff'),arch(Z+150))
V['final']=(FIN,lambda:shot((Z-13,-.6,1.9),(Z+6,1.9,1.35),52,13,8.))
V['final_strip']=(FIN,lambda:shot((Z-13,-.6,1.9),(Z+6,2.1,.88),49,13,8.))
V['final_tall']=(FIN,lambda:shot((Z-13,-.6,1.9),(Z+6,2.5,1.5),62,13,8.))
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
sc.render.use_simplify=True; sc.cycles.texture_limit_render='2048'; sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=8
sc.render.resolution_x,sc.render.resolution_y=W,H; sc.view_settings.view_transform='AgX'; 
try: sc.view_settings.look='AgX - High Contrast'
except Exception as ex: print(ex)
sc.view_settings.exposure=.1
sc.render.image_settings.file_format='PNG'; sc.render.use_persistent_data=True
MOVING=('side','ground','front'); PACE=2.9; sc.render.fps=30
KEEP=set(bpy.data.objects)
def blur(on):
    """The runners and the camera move on together, so the place rushes past and they stay sharp."""
    sc.render.use_motion_blur=on
    if not on: return
    sc.render.motion_blur_shutter=.7; sl=math.atan2(float(pathx(np.array(Y+1.))-pathx(np.array(Y-1.))),2); step=Vector((math.sin(sl),math.cos(sl),0))*PACE/30
    for o in [co]+[o for o in bpy.data.objects if o not in KEEP and o.type=='EMPTY']:
        b=o.location.copy()
        for f,k in ((0,-1),(2,1)): o.location=b+step*k; o.keyframe_insert('location',frame=f)
        a=o.animation_data.action
        for layer in a.layers:
            for st in layer.strips:
                for bag in st.channelbags:
                    for fc in bag.fcurves:
                        for kp in fc.keyframe_points: kp.interpolation='LINEAR'
    sc.frame_set(1)
for it in VIEW.split(','):
    n,_,size=it.partition('@'); w,h=(int(q) for q in size.split('x')) if size else (W,H)
    co.animation_data_clear(); cam.dof.use_dof=False; V[n][0](); V[n][1](); blur(n.split('_')[0] in MOVING)
    sc.render.resolution_x,sc.render.resolution_y=w,h; sc.render.filepath=os.path.join(OUT,n+'.png'); bpy.ops.render.render(write_still=True); print('SHOT',n,flush=True)
    for o in [o for o in bpy.data.objects if o not in KEEP]: bpy.data.objects.remove(o)
