"""Realistic runners: MPFB body (CC0), skin, hair, shoes; kit cut from the body itself."""
import bpy,bmesh,math,os,sys
from mathutils import Vector as V,Matrix,Quaternion,noise
L=os.environ['TELO_LOOK'].rstrip('/')+'/'; A=L+'dl/sys/'  # the folder that fetch.sh fills
bpy.ops.preferences.addon_enable(module='bl_ext.blender_org.mpfb')
from bl_ext.blender_org.mpfb.services.humanservice import HumanService as HS
import mocap
def principled(m):
    for n in m.node_tree.nodes:
        if n.type=='BSDF_PRINCIPLED': return n
def setin(b,**k):
    for a,v in k.items():
        n=a.replace('_',' ')
        if n in b.inputs: b.inputs[n].default_value=v
def fist(h):
    """Curl the fingers loosely, as a runner holds them, before anything is fitted."""
    r=HS.add_builtin_rig(h,'default'); bpy.context.view_layer.update()
    mod=[m for m in h.modifiers if m.type=='MASK'][0]; mod.show_viewport=False
    def co(): dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=h.evaluated_get(dg); return [v.co.copy() for v in e.data.vertices]
    a=co()
    for sd in 'LR':
        W=r.data.bones['wrist.'+sd]; f1=r.data.bones['finger2-1.'+sd].head_local; f5=r.data.bones['finger5-1.'+sd].head_local; ax=(f5-f1).normalized()  # across the palm
        for f,c in((2,(38,58,38)),(3,(44,62,40)),(4,(48,64,42)),(5,(50,62,42)),(1,(6,18,28))):
            for j,d in enumerate(c):
                p=r.pose.bones[f'finger{f}-{j+1}.{sd}']; rest=p.bone.matrix_local.to_3x3(); axis=ax if f>1 else (ax+ (f1-W.head_local).normalized()*.9).normalized()
                p.rotation_mode='QUATERNION'; p.rotation_quaternion=Quaternion(rest.inverted()@axis,math.radians(d)*(1 if sd=='L' else -1)*FS)
    bpy.context.view_layer.update(); b=co(); mw=h.matrix_world
    mod.show_viewport=True
    for m in [m for m in h.modifiers if m.type=='ARMATURE']: h.modifiers.remove(m)
    h.parent=None; bpy.data.objects.remove(r)
    for g in [g for g in h.vertex_groups if g.name.startswith(('finger','wrist','metacarpal','upperarm','lowerarm','spine','upperleg','lowerleg','foot','toe','head','neck','clavicle','shoulder','pelvis','root','jaw','eye','orbi','oculi','levator','oris','risorius','special','temporalis','tongue','breast'))]: h.vertex_groups.remove(g)
    k=h.shape_key_add(name='fist',from_mix=False); k.value=1
    for i,(x,y) in enumerate(zip(a,b)): k.data[i].co=k.data[i].co+(y-x)
FS=1
def shell(h,name,keep,off,cuts,smooth=6):
    """A garment: the body's own faces where `keep`, cut clean by planes, eased off the skin."""
    mod=[m for m in h.modifiers if m.type=='MASK'][0]; am=[m for m in h.modifiers if m.type=='ARMATURE'][0]; am.show_viewport=False
    dg=bpy.context.evaluated_depsgraph_get(); dg.update(); me=bpy.data.meshes.new_from_object(h.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); am.show_viewport=True
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o)
    for g in h.vertex_groups: o.vertex_groups.new(name=g.name)
    bm=bmesh.new(); bm.from_mesh(me)
    bmesh.ops.delete(bm,geom=[f for f in bm.faces if not keep(f.calc_center_median())],context='FACES')
    for co,no in cuts:
        bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,clear_outer=True,dist=1e-5)
    # keep the largest island
    seen=set();best=[]
    for v in bm.verts:
        if v in seen: continue
        st=[v];isl=[];seen.add(v)
        while st:
            x=st.pop();isl.append(x)
            for e in x.link_edges:
                y=e.other_vert(x)
                if y not in seen: seen.add(y);st.append(y)
        if len(isl)>len(best): best=isl
    bs=set(best); bmesh.ops.delete(bm,geom=[v for v in bm.verts if v not in bs],context='VERTS')
    bm.normal_update(); inner=[v for v in bm.verts if not v.is_boundary]
    for _ in range(smooth): bmesh.ops.smooth_vert(bm,verts=inner,factor=.5,use_axis_x=True,use_axis_y=True,use_axis_z=True)
    bm.normal_update(); ns={v:v.normal.copy() for v in bm.verts}
    for v in bm.verts: v.co+=ns[v]*off(v.co)
    at=bm.verts.layers.float_vector.new('rest')
    for v in bm.verts: v[at]=v.co
    bm.to_mesh(me); bm.free(); me.materials.clear()
    for p in me.polygons: p.use_smooth=True; p.material_index=0
    if me.shape_keys: o.shape_key_clear()
    s=o.modifiers.new('sub','SUBSURF'); s.levels=1; s.render_levels=2
    m=o.modifiers.new('arm','ARMATURE'); m.object=h.parent; o.parent=h.parent
    t=o.modifiers.new('thick','SOLIDIFY'); t.thickness=.0035; t.offset=1
    return o
def cloth(name,base,trim,kind,bib=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; n=m.node_tree; b=principled(m); N=n.nodes.new; K=n.links.new
    at=N('ShaderNodeAttribute'); at.attribute_name='rest'; sx=N('ShaderNodeSeparateXYZ'); K(at.outputs['Vector'],sx.inputs[0])
    def math_(op,a,bv):
        x=N('ShaderNodeMath'); x.operation=op
        for i,v in enumerate((a,bv)):
            if isinstance(v,(int,float)): x.inputs[i].default_value=v
            else: K(v,x.inputs[i])
        return x.outputs[0]
    ax=math_('ABSOLUTE',sx.outputs[0],0)
    if kind=='top': z=math_('ADD',sx.outputs[2],math_('MULTIPLY',ax,.55)); f=math_('MULTIPLY',math_('GREATER_THAN',z,1.315),math_('LESS_THAN',z,1.375))
    else: f=math_('GREATER_THAN',ax,.172)
    mx=N('ShaderNodeMix'); mx.data_type='RGBA'; K(f,mx.inputs[0]); mx.inputs[6].default_value=(*base,1); mx.inputs[7].default_value=(*trim,1); col=mx.outputs[2]
    if bib:
        im=N('ShaderNodeTexImage'); im.image=bpy.data.images.load(bib,check_existing=True); im.extension='CLIP'; cb=N('ShaderNodeCombineXYZ')
        K(math_('ADD',math_('DIVIDE',sx.outputs[0],.19),.5),cb.inputs[0]); K(math_('DIVIDE',math_('SUBTRACT',sx.outputs[2],1.12),.145),cb.inputs[1]); K(cb.outputs[0],im.inputs[0])
        m2=N('ShaderNodeMix'); m2.data_type='RGBA'; K(math_('MULTIPLY',im.outputs[1],math_('LESS_THAN',sx.outputs[1],-.02)),m2.inputs[0]); K(col,m2.inputs[6]); K(im.outputs[0],m2.inputs[7]); col=m2.outputs[2]
    K(col,b.inputs['Base Color'])
    w=N('ShaderNodeTexNoise'); mp=N('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(6,6,1.6); mp.inputs['Rotation'].default_value=(0,.5,0); K(at.outputs['Vector'],mp.inputs[0]); K(mp.outputs[0],w.inputs[0]); w.inputs['Detail'].default_value=1.5; w.inputs['Distortion'].default_value=.6
    bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=.3; bp.inputs['Distance'].default_value=.012; K(w.outputs[0],bp.inputs['Height']); K(bp.outputs[0],b.inputs['Normal'])
    setin(b,Roughness=.68,Sheen_Weight=.25,Sheen_Roughness=.4); return m
def shoes(o,upper,accent,sole=(.92,.92,.9)):
    me=o.data; lo=min(v.co.z for v in me.vertices); a=me.attributes.new('rest','FLOAT_VECTOR','POINT')
    for i,v in enumerate(me.vertices): a.data[i].vector=(v.co.x,v.co.y,v.co.z-lo)
    old=o.active_material; img=next((n.image for n in old.node_tree.nodes if n.type=='TEX_IMAGE' and 'normal' not in n.image.name.lower()),None) if old else None
    m=bpy.data.materials.new('shoe'); m.use_nodes=True; n=m.node_tree; b=principled(m); N=n.nodes.new; K=n.links.new
    at=N('ShaderNodeAttribute'); at.attribute_name='rest'; s=N('ShaderNodeSeparateXYZ'); K(at.outputs['Vector'],s.inputs[0]); r=N('ShaderNodeValToRGB'); r.color_ramp.interpolation='CONSTANT'; e=r.color_ramp.elements
    d=N('ShaderNodeMath'); d.operation='DIVIDE'; d.inputs[1].default_value=.25; K(s.outputs[2],d.inputs[0]); K(d.outputs[0],r.inputs[0])
    for p,c in((0,(.06,.06,.07)),(.02,sole),(.125,accent),(.145,upper),(.36,(.93,.93,.92))):
        x=e[0] if p==0 else e.new(p); x.color=(*c,1)
    e.remove(e[-1]) if len(e)>5 else None
    if img:
        t=N('ShaderNodeTexImage'); t.image=img; bw=N('ShaderNodeRGBToBW'); K(t.outputs[0],bw.inputs[0]); mr=N('ShaderNodeMapRange'); K(bw.outputs[0],mr.inputs[0]); mr.inputs[1].default_value=.0; mr.inputs[2].default_value=.45; mr.inputs[3].default_value=.5; mr.inputs[4].default_value=1.05; mx=N('ShaderNodeVectorMath'); mx.operation='SCALE'; K(r.outputs[0],mx.inputs[0]); K(mr.outputs[0],mx.inputs['Scale']); K(mx.outputs[0],b.inputs['Base Color'])
    else: K(r.outputs[0],b.inputs['Base Color'])
    setin(b,Roughness=.6); me.materials.clear(); me.materials.append(m)
def make(name,gender=1,race=(0,.35,.65),muscle=.72,weight=.38,height=.55,age=.45,skin='young_african_male',hair='short04',hairtint=(1,1,1),brow='eyebrow001',top=(.9,.12,.03),trim=(1,.85,.6),shorts=(.02,.03,.06),strim=(.9,.12,.03),shoe='shoes05',sc=((.95,.3,.02),(1,.85,.1)),style='singlet',bib=None):
    h=HS.create_human(macro_detail_dict=dict(gender=gender,age=age,muscle=muscle,weight=weight,proportions=.85,height=height,cupsize=.35,firmness=.8,race=dict(asian=race[0],caucasian=race[1],african=race[2])))
    h.name=name; fist(h); rig=HS.add_builtin_rig(h,'cmu_mb'); B=rig.data.bones
    HS.set_character_skin(A+f'skins/{skin}/{skin}.mhmat',h,skin_type='MAKESKIN')
    for m in h.data.materials:
        b=principled(m)
        if b: setin(b,Roughness=.46,Subsurface_Weight=.07,Subsurface_Scale=.02,Coat_Weight=.12,Coat_Roughness=.35); b.inputs['Subsurface Radius'].default_value=(1,.35,.2)
    parts=[h]
    def add(p,t): o=HS.add_mhclo_asset(p,h,asset_type=t,subdiv_levels=1,material_type='MAKESKIN'); parts.append(o); return o
    add(A+'eyes/high-poly/high-poly.mhclo','Eyes'); add(A+f'eyebrows/{brow}/{brow}.mhclo','Eyebrows'); add(A+'eyelashes/eyelashes01/eyelashes01.mhclo','Eyelashes')
    if hair:
        o=add(A+f'hair/{hair}/{hair}.mhclo','Hair')
        for m in o.data.materials:
            b=principled(m); setin(b,Roughness=.55); k=b.inputs['Base Color']
            if k.is_linked:
                s=k.links[0].from_socket; x=m.node_tree.nodes.new('ShaderNodeVectorMath'); x.operation='MULTIPLY'; m.node_tree.links.new(s,x.inputs[0]); x.inputs[1].default_value=hairtint; m.node_tree.links.new(x.outputs[0],k)
    o=add(A+f'clothes/{shoe}/{shoe}.mhclo','Clothes'); shoes(o,*sc)
    hip=B['LeftUpLeg'].head_local; knee=B['LeftLeg'].head_local; sh=B['LeftArm'].head_local; neck=B['Neck'].head_local; top_z=hip.z+.085; hem=hip.z-(hip.z-knee.z)*(.52 if gender>.5 else .42)
    def leg(c): return c.z<top_z+.02 and abs(c.x)<.30 and c.z>hem-.03 and not (c.z>hip.z-.14 and abs(c.x)>.235)
    s=shell(h,name+'-shorts',leg,lambda c:.007+.022*max(0,min(1,(top_z-c.z)/(top_z-hem)))**1.3,[(V((0,0,top_z)),V((0,0,1))),(V((0,0,hem)),V((0,0,-1)))]); s.data.materials.append(cloth(name+'s',shorts,strim,'shorts')); parts.append(s)
    lowz=top_z-.055 if style=='singlet' else top_z+.17
    if style=='tee': cut=sh.x+.13; arm_n=V((.72,0,-.70))
    w=sh.x-.022 if style!='tee' else 0
    def tor(c): return c.z>lowz-.04 and c.z<neck.z+.08 and (abs(c.x)<sh.x+.035 or style=='tee')
    cuts=[(V((0,0,lowz)),V((0,0,-1))),(V((0,neck.y-.045,neck.z-.012)),V((0,-.62,.78)).normalized()),(V((w,0,sh.z)),V((.985,0,.17)).normalized() if 0 else V((1,0,.10)).normalized()),(V((-w,0,sh.z)),V((-1,0,.10)).normalized())]
    t=shell(h,name+'-top',tor,lambda c:.011+(.014*max(0,min(1,(1.32-c.z)/(1.32-lowz)))**1.5 if style=='singlet' else .001),cuts,smooth=5); t.data.materials.append(cloth(name+'t',top,trim,'top',bib)); parts.append(t)
    # skin that is well inside the kit is not drawn
    g=h.vertex_groups.new(name='hide'); idx=[]
    sk=h.data.shape_keys; dg=bpy.context.evaluated_depsgraph_get(); mk=[m for m in h.modifiers if m.type=='MASK']
    for m in mk: m.show_viewport=False
    dg.update(); ev=[v.co.copy() for v in h.evaluated_get(dg).data.vertices]
    for m in mk: m.show_viewport=True
    for i,c in enumerate(ev):
        a=c.z<top_z-.02 and c.z>hem+.05 and abs(c.x)<.28 and not (c.z>hip.z-.16 and abs(c.x)>.225); d=c.z>lowz+.03 and c.z<sh.z-.01 and abs(c.x)<sh.x-.04
        if a or d: idx.append(i)
    g.add(idx,1,'REPLACE'); m=h.modifiers.new('hide','MASK'); m.vertex_group='hide'; m.invert_vertex_group=True
    return dict(rig=rig,parts=parts,body=h,name=name)
def still(ch,cyc,k):
    """This runner at step k of a stride, as plain meshes under one empty."""
    mocap.pose(ch['rig'],cyc,k); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); e=bpy.data.objects.new(ch['name'],None); bpy.context.scene.collection.objects.link(e); z=9
    for p in ch['parts']:
        if not p: continue
        me=bpy.data.meshes.new_from_object(p.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg); me.transform(p.matrix_world); o=bpy.data.objects.new(p.name+'-s',me); o.parent=e; bpy.context.scene.collection.objects.link(o)
        for q in me.polygons: q.use_smooth=True
        z=min(z,min((v.co.z for v in me.vertices),default=9))
    e['low']=z; return e
def hide(ch):
    ch['rig'].hide_render=True
    for p in ch['parts']: p.hide_render=True
