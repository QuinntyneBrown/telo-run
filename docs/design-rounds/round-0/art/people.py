"""Builds the realistic runners for the round 0 pictures, with the MPFB extension (MakeHuman) and its CC0 assets.
   BLENDER_USER_RESOURCES=<dir with MPFB> blender -b -P people.py -- <asset dir> <out dir> <who:pose,who:pose...> [preview]"""
import bpy, bmesh, sys, os, math
import numpy as np
from mathutils import Vector, Matrix
A=sys.argv[sys.argv.index('--')+1:]; SYS,OUT,WHO=A[:3]; PREV=len(A)>3
bpy.ops.wm.read_factory_settings(use_empty=True)
import addon_utils
addon_utils.enable('bl_ext.user_default.mpfb'); addon_utils.enable('io_anim_bvh')
from bl_ext.user_default.mpfb.services.humanservice import HumanService as HS
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def cloth(name,hexc,weave=900,fold=.3,shine=.8):
    m=bpy.data.materials.new(name); m.use_nodes=True; N=m.node_tree.nodes; L=m.node_tree.links; b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(hexc); b.inputs['Roughness'].default_value=shine; b.inputs['Sheen Weight'].default_value=.35
    tc=N.new('ShaderNodeTexCoord'); w=N.new('ShaderNodeTexVoronoi'); w.inputs['Scale'].default_value=weave; L.new(tc.outputs['Object'],w.inputs[0])
    f=N.new('ShaderNodeTexNoise'); f.inputs['Scale'].default_value=9; f.inputs['Detail'].default_value=3; f.inputs['Distortion'].default_value=1.2
    mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.6,1.6,.55); mp.inputs['Rotation'].default_value=(0,.5,0); L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],f.inputs[0])
    b1=N.new('ShaderNodeBump'); b1.inputs['Strength'].default_value=fold; b1.inputs['Distance'].default_value=.02; L.new(f.outputs[0],b1.inputs['Height'])
    b2=N.new('ShaderNodeBump'); b2.inputs['Strength'].default_value=.25; b2.inputs['Distance'].default_value=.0006; L.new(w.outputs[0],b2.inputs['Height']); L.new(b1.outputs[0],b2.inputs['Normal']); L.new(b2.outputs[0],b.inputs['Normal'])
    return m
def active(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active=o
def garment(body,name,keep,planes,off,mat,flare=None,thick=.0022):
    """A piece of kit cut from the body's own surface, so it follows the real shape, then lifted off it and given thickness."""
    active(body); bpy.ops.object.duplicate(); g=bpy.context.object; g.name=name
    if g.data.shape_keys: bpy.ops.object.shape_key_remove(all=True,apply_mix=True)
    for md in list(g.modifiers):
        if md.type!='ARMATURE': g.modifiers.remove(md)
    gi={x.index:x.name for x in g.vertex_groups}; bm=bmesh.new(); bm.from_mesh(g.data); dl=bm.verts.layers.deform.active
    bd=[i for i,n in gi.items() if n=='body'][0]
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if bd not in v[dl]],context='VERTS')
    bones=set(b.name for b in g.parent.data.bones) if g.parent else set()
    def dom(v):
        q=[(w,gi[i]) for i,w in v[dl].items() if gi[i] in bones]; return max(q)[1] if q else ''
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not any(dom(v).startswith(k) for k in keep)],context='VERTS')
    for (co,no,side,*where) in planes:
        def ok(f):
            c=f.calc_center_median()
            if side is not None and side*c.x<=0: return False
            q=[dom(v) for v in f.verts]; return not where or where[0](c,max(set(q),key=q.count))
        geom=[f for f in bm.faces if ok(f)]
        geom=set(geom)|{e for f in geom for e in f.edges}|{v for f in geom for v in f.verts}
        bmesh.ops.bisect_plane(bm,geom=list(geom),plane_co=co,plane_no=no,dist=1e-5)
        n=Vector(no)
        bmesh.ops.delete(bm,geom=[f for f in bm.faces if ok(f) and (f.calc_center_median()-Vector(co)).dot(n)>0],context='FACES')
    # keep the largest pieces
    bm.normal_update()
    for v in bm.verts:
        o=off(v.co) if callable(off) else off
        v.co+=v.normal*o+(flare(v.co) if flare else Vector())
    bmesh.ops.delete(bm,geom=[v for v in bm.verts if not v.link_faces],context='VERTS')
    # smooth the cut edge and the inside of the thighs a little
    for _ in range(3): bmesh.ops.smooth_vert(bm,verts=bm.verts,factor=.35,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.to_mesh(g.data); bm.free(); g.data.materials.clear(); g.data.materials.append(mat); [setattr(p,'material_index',0) for p in g.data.polygons]
    s=g.modifiers.new('sub','SUBSURF'); s.levels=s.render_levels=2
    t=bpy.data.textures.new('folds','CLOUDS'); t.noise_scale=.055; t.noise_depth=2
    d=g.modifiers.new('folds','DISPLACE'); d.texture=t; d.strength=.007; d.mid_level=.5; d.texture_coords='LOCAL'
    k=g.modifiers.new('thick','SOLIDIFY'); k.thickness=thick*1.6; k.offset=1
    return g
def head(rig,n): return rig.matrix_world@rig.data.bones[n].head_local
PPL={ # gender, age, muscle, weight, height, proportions, race, skin, hair, hair tint, top colour, shorts colour, top kind
 'you':dict(g=0.,age=.5,mus=.68,wt=.42,ht=.52,race=(.0,.15,.85),skin='young_caucasian_female',hair='ponytail01',tint=None,top='#ff5f8a',sh='#122f36',kind='tank'),
 'mateo':dict(g=1.,age=.52,mus=.66,wt=.42,ht=.6,race=(.05,.1,.85),skin='young_caucasian_male',hair='short02',tint=None,top='#e8a92e',sh='#20282b',kind='tee'),
 'amara':dict(g=0.,age=.5,mus=.72,wt=.36,ht=.62,race=(1.,.0,.0),skin='young_african_female',hair='afro01',tint=None,top='#f4f6f7',sh='#20282b',kind='tank'),
 'ingrid':dict(g=0.,age=.55,mus=.6,wt=.46,ht=.55,race=(0,0,1.),skin='young_caucasian_female2',hair='braid01',tint=None,top='#2f8580',sh='#20282b',kind='tee'),
 'kenji':dict(g=1.,age=.56,mus=.62,wt=.45,ht=.48,race=(0,1.,0),skin='young_asian_male',hair='short04',tint=None,top='#d8e2e4',sh='#20282b',kind='tank'),
 'tomas':dict(g=1.,age=.62,mus=.6,wt=.52,ht=.62,race=(0,0,1.),skin='middleage_caucasian_male',hair='short03',tint=None,top='#5d7fa3',sh='#20282b',kind='tee'),
 'priya':dict(g=0.,age=.53,mus=.58,wt=.44,ht=.46,race=(.3,.35,.35),skin='middleage_asian_female',hair='ponytail01',tint=None,top='#c9774f',sh='#20282b',kind='tank'),
 'leila':dict(g=0.,age=.54,mus=.6,wt=.48,ht=.45,race=(.2,.3,.5),skin='young_caucasian_female',hair='bob01',tint=None,top='#7a3b52',sh='#20282b',kind='tee'),
}
def build(who,pose):
    p=PPL[who]; bpy.ops.wm.read_factory_settings(use_empty=True)
    for a in ('bl_ext.user_default.mpfb','io_anim_bvh'): addon_utils.enable(a)
    md=dict(gender=p['g'],age=p['age'],muscle=p['mus'],weight=p['wt'],proportions=.72,height=p['ht'],cupsize=.32,firmness=.75,race=dict(african=p['race'][0],asian=p['race'][1],caucasian=p['race'][2]))
    body=HS.create_human(mask_helpers=True,detailed_helpers=True,extra_vertex_groups=True,feet_on_ground=True,scale=.1,macro_detail_dict=md)
    rig=HS.add_builtin_rig(body,'default')
    HS.set_character_skin(f'{SYS}/skins/{p["skin"]}/{p["skin"]}.mhmat',body,skin_type='ENHANCED_SSS')
    add=lambda f,t,s=1: HS.add_mhclo_asset(f'{SYS}/{f}',body,asset_type=t,subdiv_levels=s)
    add('eyes/high-poly/high-poly.mhclo','Eyes'); add('eyebrows/eyebrow001/eyebrow001.mhclo','Eyebrows',0)
    hair=add(f'hair/{p["hair"]}/{p["hair"]}.mhclo','Hair',1); shoes=add('clothes/shoes05/shoes05.mhclo','Clothes',1)
    for o in bpy.data.objects:
        if o.type=='MESH': print(o.name,[(m.name,m.type) for m in o.modifiers],len(o.data.vertices))
    hip=head(rig,'upperleg01.L'); knee=head(rig,'lowerleg01.L'); sh=head(rig,'upperarm01.L'); el=head(rig,'lowerarm01.L'); neck=head(rig,'neck01'); waist=hip.z+.115*(neck.z-hip.z)/.5
    top=cloth('top',p['top']); sho=cloth('shorts',p['sh'])
    pl=[((0,0,waist+.045),(0,0,1),None)]
    for s in (1,-1):
        h=Vector((s*hip.x,hip.y,hip.z)); k=Vector((s*knee.x,knee.y,knee.z)); d=(k-h).normalized(); pl.append((h+(k-h)*(.50 if p['g']<.5 else .62),d,s))
    fl=lambda c: Vector((math.copysign(1,c.x)*.02,0,0))*max(0,min(1,(hip.z-c.z)/.2))
    garment(body,'shorts',('spine05','spine04','pelvis','upperleg','root'),pl,lambda c:.010+.016*max(0,min(1,(hip.z+.02-c.z)/.22)),sho,fl)
    tp=[((0,0,waist-.03),(0,0,-1),None)]
    tp.append(((0,neck.y,neck.z+.012),Vector((0,-.5,.87)).normalized(),None,lambda c,b:abs(c.x)<abs(sh.x)*.75))
    if p['kind']=='tank':
        for s in (1,-1): tp.append(((s*(abs(sh.x)-.004),0,sh.z),Vector((s*.985,0,-.17)).normalized(),s,lambda c,b:c.z>sh.z-.16))
        keep=('spine','clavicle','shoulder','breast','pelvis','upperarm01','neck01')
    else:
        for s in (1,-1):
            a=Vector((s*abs(sh.x),sh.y,sh.z)); e=Vector((s*abs(el.x),el.y,el.z)); d=(e-a).normalized(); tp.append((a+(e-a)*.55,d,s,lambda c,b:b.startswith('upperarm')))
        keep=('spine','clavicle','shoulder','breast','pelvis','upperarm','neck01')
    loose=.007 if p['kind']=='tank' else .012
    garment(body,'top',keep,tp,lambda c:loose+.010*max(0,min(1,(waist+.16-c.z)/.18)),top)
    for o in bpy.data.objects:
        if o.type=='MESH':
            for m in o.modifiers:
                if m.type=='SUBSURF': m.levels=m.render_levels=max(1,m.render_levels)
    if not any(m.type=='SUBSURF' for m in body.modifiers): q=body.modifiers.new('sub','SUBSURF'); q.levels=q.render_levels=2
    if pose: stride(rig,pose)
    return body,rig
GAIT={ # (thigh, knee, toe-down) for each leg, then (upper arm, elbow) for each arm. Degrees, forward is positive.
 'toeoff':dict(leg=[(-20,20,48),(54,98,8)],arm=[(28,104),(-52,92)],yaw=7,lift=.0),
 'flight':dict(leg=[(-26,62,70),(40,52,4)],arm=[(20,100),(-44,88)],yaw=6,lift=.07),
 'stance':dict(leg=[(12,26,0),(6,112,80)],arm=[(-8,98),(-12,98)],yaw=0,lift=.0),
 'drive':dict(leg=[(-8,18,18),(38,112,50)],arm=[(12,100),(-34,92)],yaw=4,lift=.0),
 'stand':dict(leg=[(2,5,0),(-7,8,0)],arm=[(6,28),(-5,22)],yaw=0,lift=.0)}
def stride(rig,pose):
    """Poses the skeleton at one moment of a running gait, by pointing each limb where it goes."""
    name,mir=(pose[:-1],True) if pose.endswith('-') else (pose,False); g=GAIT[name]; still=name=='stand'
    active(rig); bpy.ops.object.mode_set(mode='POSE'); P=rig.pose.bones; up=bpy.context.view_layer.update
    def turn(b,R):
        b=P[b]; h=b.head.copy(); b.matrix=Matrix.Translation(h)@R.to_4x4()@Matrix.Translation(-h)@b.matrix; up()
    def aim(b,end,d):
        v=(P[end].head-P[b].head); turn(b,v.rotation_difference(Vector(d)).to_matrix())
    R=lambda a,ax: Matrix.Rotation(math.radians(a),3,ax)
    rest={S:math.atan2(-(P[f'toe3-1.{S}'].head-P[f'foot.{S}'].head).z,-(P[f'toe3-1.{S}'].head-P[f'foot.{S}'].head).y) for S in 'LR'}
    k=-1 if mir else 1; lean=1 if still else 9
    turn('root',R(-g['yaw']*k,'Z')@R(lean*.5,'X'))
    for b,q in (('spine04',.3),('spine02',.35),('spine01',.35)): turn(b,R(g['yaw']*2*k*q,'Z')@R(lean*.5*q,'X'))
    turn('neck01',R(-g['yaw']*.5*k,'Z')@R(-lean*.35,'X')); turn('head',R(-g['yaw']*.5*k,'Z')@R(-lean*.45,'X'))
    def dr(a,out): a=math.radians(a); return Vector((out,-math.sin(a),-math.cos(a))).normalized()
    sides=('L','R') if not mir else ('R','L')
    for S,(th,kn,ft) in zip(sides,g['leg']):
        x=1 if S=='L' else -1
        aim(f'upperleg01.{S}',f'lowerleg01.{S}',dr(th,x*(.05 if still else -.02))); aim(f'lowerleg01.{S}',f'foot.{S}',dr(th-kn,x*-.01))
        v=P[f'toe3-1.{S}'].head-P[f'foot.{S}'].head; now=math.degrees(math.atan2(-v.z,-v.y)-rest[S]); turn(f'foot.{S}',R(ft-now,'X'))
    for S,(ar,el) in zip(sides,g['arm']):
        x=1 if S=='L' else -1
        aim(f'upperarm01.{S}',f'lowerarm01.{S}',dr(ar,x*(.16 if still else .24)))
        aim(f'lowerarm01.{S}',f'wrist.{S}',dr(ar+el,x*(.05 if still else -.28 if ar>0 else -.05)))
        for n in (2,3,4,5):
            for q,amt in ((1,38),(2,52),(3,34)):
                b=f'finger{n}-{q}.{S}'
                if b not in P: continue
                ax=(P[f'finger5-1.{S}'].head-P[f'finger2-1.{S}'].head).normalized(); turn(b,Matrix.Rotation(math.radians(amt*(.45 if still else 1)*x),3,ax))
    bpy.ops.object.mode_set(mode='OBJECT'); rig['lift']=g['lift']
def studio(path,cams):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'; sc.cycles.samples=24; sc.cycles.use_denoising=True
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.6,.7,.8,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
    l=bpy.data.lights.new('s','SUN'); l.energy=4; l.angle=.02; lo=bpy.data.objects.new('s',l); sc.collection.objects.link(lo); lo.rotation_euler=(.9,0,.7)
    bpy.ops.mesh.primitive_plane_add(size=20); c=bpy.data.cameras.new('c'); co=bpy.data.objects.new('c',c); sc.collection.objects.link(co); sc.camera=co; c.lens=60; sc.render.resolution_x=380; sc.render.resolution_y=560
    for n,(x,y) in cams.items():
        co.location=(x,y,1.3); co.rotation_euler=(Vector((0,0,.92))-co.location).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=f'{path}-{n}.png'; bpy.ops.render.render(write_still=True)
if __name__=='__main__':
    for who in WHO.split(','):
        who,pose=who.split(':'); build(who,pose)
        bpy.ops.file.pack_all(); bpy.ops.wm.save_as_mainfile(filepath=f'{OUT}/{who}-{pose}.blend')
        if PREV: studio(f'{OUT}/{who}-{pose}',{'back':(.6,3.6),'side':(3.6,.2),'front':(-1,-3.6)})
