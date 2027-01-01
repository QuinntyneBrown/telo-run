"""Moving pictures for Telo Run's round 2 designs: the same coast, light, runners and gaps as ../../round-1/art/straight-in.py.

   TELO_LOOK=<folder filled by fetch.sh> BLENDER_USER_RESOURCES=$TELO_LOOK/blender-user \
   blender -b --factory-startup -P moving.py -- <shot[:shape],shot...|all> <out dir> [samples] [first-last[/step]]

Each shot is written as numbered JPEG frames, 30 a second, in <out dir>/<shot>-<shape>/. film.sh joins them.
Shapes: tablet (also used for TVs, laptops and sideways phones) and tall. SCALE=50 makes a draft."""
import bpy, sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); STILLS=os.path.normpath(HERE+'/../../round-1/art')+'/straight-in.py'
ARG=sys.argv[sys.argv.index('--')+1:]; SHOTS=ARG[0]; DEST=ARG[1]; SAMPLES_=int(ARG[2]) if len(ARG)>2 else 24; PART=ARG[3] if len(ARG)>3 else ''
sys.argv=sys.argv[:sys.argv.index('--')+1]+['none',DEST,str(SAMPLES_)]
text=open(STILLS).read().split("jobs=[(n,s) for it in")[0]
__file__=STILLS; exec(compile(text,STILLS,'exec'))

SIZE=dict(tablet=(1440,752),tall=(720,904))
RACE={'you':.55,'mateo':-.5,'amara':.3}; GAP={'you':0,'mateo':12,'amara':32}
# shot: seconds, where it starts on the path, who is how far ahead, whether the camera travels along, and the scene whose camera it uses
FILM=dict(
 count=(3.4,14.,SCENES['count'],True),
 chase=(4.,14.,SCENES['race'],True),
 ghost=(4.,14.,SCENES['ghost'],True),
 ground=(2.4,31.,dict(SCENES['ground'],who={n:(Y+GAP[n],RACE[n]) for n in GAP}),True),
 side=(2.6,42.,SCENES['side'],True),
 sky=(3.,50.,dict(SCENES['sky'],who={n:(Y+6+GAP[n],RACE[n]*.6) for n in GAP}),True),
 finish=(3.2,14.,SCENES['finish'],False),
)
def travel(who,n0,frames,back):
    """Everybody runs on from where the still picture has them. `back` runs up to it instead, so the last frame is the still."""
    for n,ch in RUN.items():
        r=ch['rig']; r.rotation_mode='XYZ'; on=n in who
        for q in ch['parts']: q.hide_render=not on
        for f in range(-2,frames+3):
            if on:
                y=who[n][0]-Y+n0+V*((f-frames) if back else f); o=who[n][1]; x=px(y,o); sl=math.atan2(float(pathx(np.array(y+.6))-pathx(np.array(y-.6))),1.2)
                r.location=(x,y,g(y)*.5+gz(x,y)*.5-ch['low']+.004); r.rotation_euler=(0,0,-sl)
            else: r.location=(0,-900,-900)
            r.keyframe_insert('location',frame=f); r.keyframe_insert('rotation_euler',frame=f)
if os.environ.get('ENGINE')=='eevee':
    sc.render.engine='BLENDER_EEVEE'; sc.eevee.taa_render_samples=SAMPLES_; sc.render.use_persistent_data=False
    for k,v in dict(use_raytracing=True,use_shadows=True,motion_blur_steps=2).items():
        if hasattr(sc.eevee,k): setattr(sc.eevee,k,v)
sc.render.image_settings.quality=94
for it in (FILM if SHOTS=='all' else SHOTS.split(',')):
  n,_,only=it.partition(':'); secs,y0,s,follow=FILM[n]; N=int(secs*FPS)
  gate=[]
  if s['arch']:
    old=set(bpy.data.objects); arch(y0-Y+s['arch']+(1.6 if n=='count' else 0)); gate=[o for o in bpy.data.objects if o not in old]
  travel(s['who'],y0,N,n=='finish')
  for shape in ([only] if only else SIZE):
    p,t,lens,sx,sy,fd,fs=s['cam'][shape]; co.animation_data_clear(); d0=y0-Y
    for f in range(-2,N+3):
        k=d0+(V*f if follow else 0); mv=lambda q: Vector((q[0]-px(q[1],0)+px(q[1]+k,0),q[1]+k,q[2]-g(q[1])+g(q[1]+k)))
        look(mv(p),mv(t),lens); co.keyframe_insert('location',frame=f); co.keyframe_insert('rotation_euler',frame=f)
    cam.shift_x,cam.shift_y=sx,sy; cam.dof.use_dof=True; cam.dof.focus_distance=fd; cam.dof.aperture_fstop=fs
    sc.render.resolution_x,sc.render.resolution_y=SIZE[shape]; sc.render.resolution_percentage=int(os.environ.get('SCALE','100'))
    a,b,step=0,N-1,1
    if PART: q,_,w_=PART.partition('/'); a,b=(int(v) for v in q.split('-')); b=min(b,N-1); step=int(w_ or 1)
    out=os.path.join(DEST,f'{n}-{shape}'); os.makedirs(out,exist_ok=True); import time
    for f in range(a,b+1,step):
        name=os.path.join(out,f'{f:04d}.jpg')
        if os.path.exists(name): continue
        t0=time.time(); sc.frame_set(f); sc.render.filepath=name; bpy.ops.render.render(write_still=True); print('FRAME',n,shape,f,round(time.time()-t0,2),flush=True)
  for o in gate: bpy.data.objects.remove(o)
