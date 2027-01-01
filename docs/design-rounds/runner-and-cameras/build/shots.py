FPS=30; sc.render.fps=FPS
def gz(x,y): return float(land(np.array([float(x)]),np.array([float(y)]))[0])
START={'you':(10.,.10),'mateo':(11.9,-.6),'ingrid':(5.6,.55),'kenji':(15.6,.5),'amara':(4.2,-.45),'finn':(22.5,-.2)}
NF=260
def spot(n,f):
    y0,o=START[n]; s=y0
    y=y0+PACE*f/FPS*.985; return px(y,o),y
for n,ch in RUN.items():
    r=ch['rig']; r.rotation_mode='XYZ'
    for f in range(-4,NF,4):
        x,y=spot(n,f); sl=math.atan2(float(pathx(np.array(y+.6))-pathx(np.array(y-.6))),1.2); r.location=(x,y,gz(px(y,0),y)*.5+gz(x,y)*.5-ch['low']+.004); r.rotation_euler=(0,0,-sl); r.keyframe_insert('location',frame=f); r.keyframe_insert('rotation_euler',frame=f)
    a=r.animation_data.action
    for fc in mocap.curves(a):
        if fc.data_path in('location','rotation_euler'):
            for k in fc.keyframe_points: k.interpolation='LINEAR'
def Y(f): return spot('you',f)[1]
def g(y,o=0): return gz(px(y,0),y)
def chase(f): y=Y(f); return (px(y-3.1,.75),y-3.1,g(y-3.1)+1.22),(px(y+5,-.12),y+5,g(y+5)+1.12),27,(y,3.4,4.)
def track(f): y=Y(f)+.35; return (px(y,4.9),y+1.1,g(y)+1.02),(px(y,0),y+.25,g(y)+.93),42,(y,4.8,2.)
def hero(f): y=Y(f); return (px(y+4.7,.85),y+4.7,g(y+4.7)+.8),(px(y-.4,-.18),y-.4,g(y)+1.0),38,(y,4.7,2.8)
def shoes_(f): y=Y(f); return (px(y-1.9,.62),y-1.9,g(y-1.9)+.2),(px(y+2.5,-.3),y+2.5,g(y+2)+.86),20,(y,2.,5.6)
def drone(f): y=Y(f); return (px(y,0)+10.5,y-9.5,g(y)+7.8),(px(y+6,-1.5),y+6.5,g(y+6)+.3),30,(y,15,8.)
def duel(f): x,y=spot('mateo',f); return (px(y-1.9,.6),y-1.9,g(y-1.9)+1.6),(px(y+7,-.95),y+7,g(y+7)+1.15),27,(y,1.8,3.2)
def finish(f): y=Y(f); return (px(y+10.8,1.15),y+10.8,g(y+10.8)+1.1),(px(y+.5,.1),y+.5,g(y)+1.0),68,(y,10.8,5.6)
SHOTS=dict(chase=chase,track=track,hero=hero,shoes=shoes_,drone=drone,duel=duel,finish=finish)
def place(n,f):
    p,t,lens,(fy,fd,fs)=SHOTS[n](f); look(p,t,lens); cam.dof.use_dof=True; cam.dof.focus_distance=fd; cam.dof.aperture_fstop=fs
cam.clip_start=.05
# a soft bounce on the near side, so faces read against the sun
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
sc.cycles.samples=S; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=10
sc.render.use_persistent_data=True; sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=.34
sc.render.resolution_x,sc.render.resolution_y=W,H; sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=.25; sc.render.image_settings.file_format='PNG'
if os.environ.get('ENGINE')=='eevee':
    sc.render.engine='BLENDER_EEVEE'; sc.eevee.taa_render_samples=S; sc.render.use_persistent_data=False
    for k,v in dict(use_raytracing=True,use_shadows=True,shadow_resolution_scale=1.,motion_blur_steps=2).items():
        if hasattr(sc.eevee,k): setattr(sc.eevee,k,v)
    for ch in RUN.values():
        for q in ch['parts']:
            for m in q.modifiers:
                if m.type=='SUBSURF': m.render_levels=1
# VIEW: "shot@frame,shot@frame" for stills, or "film:shot:first:last"
if VIEW.startswith('film:'):
    _,ns,a,b=VIEW.split(':'); a,b=int(a),int(b)
    for n in ns.split('+'):
     co.animation_data_clear(); cam.animation_data_clear()
     for f in range(a-1,b+2): place(n,f); co.keyframe_insert('location',frame=f); co.keyframe_insert('rotation_euler',frame=f); cam.keyframe_insert('lens',frame=f)
     sc.frame_start,sc.frame_end=a,b; sc.render.filepath=os.path.join(OUT,n+'-'); bpy.ops.render.render(animation=True)
else:
    for it in VIEW.split(','):
        n,f=it.split('@'); f=int(f); co.animation_data_clear()
        for k in(f-1,f,f+1): place(n,k); co.keyframe_insert('location',frame=k); co.keyframe_insert('rotation_euler',frame=k)
        cam.lens=SHOTS[n](f)[2]; sc.frame_set(f); sc.render.filepath=os.path.join(OUT,n+'.png'); bpy.ops.render.render(write_still=True); print('SHOT',n)
