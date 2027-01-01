"""Pictures for Telo Run's round 1 designs. They use the approved runners and motion of ../../runner-and-cameras,
on the same invented coast, in clear morning light, with white flowers so that pink belongs to you alone.
Every runner stands where the race's numbers say.

   TELO_LOOK=<folder filled by fetch.sh> BLENDER_USER_RESOURCES=$TELO_LOOK/blender-user \
   blender -b --factory-startup -P straight-in.py -- <scene[:shape],scene...|all> <out dir> [samples]

Shapes: tablet (1800x940), wide (2000x840) and tall (900x1130), the space above the line on each screen, and strip (2400x800)
for finish and solo above the results page, and for final on a phone held sideways. Without one, every shape of the scene is drawn."""
import bpy, sys, os, math
HERE=os.path.dirname(os.path.abspath(__file__)); BUILD=os.path.normpath(HERE+'/../../runner-and-cameras/build')+'/'
ARG=sys.argv[sys.argv.index('--')+1:]; WANT=ARG[0]; DEST=ARG[1]; SAMPLES=int(ARG[2]) if len(ARG)>2 else 72
sys.argv=sys.argv[:sys.argv.index('--')+1]+['none',DEST,'1800','1260',str(SAMPLES)]
SIZE=dict(tablet=(1800,940),wide=(2000,840),tall=(900,1130),strip=(2400,800))

def swap(t,a,b):
    assert a in t,'film.py changed: '+a[:60]
    return t.replace(a,b)
src=open(BUILD+'film.py').read()
# morning instead of sunset: a clear sky, blue haze, a higher and whiter sun
src=swap(src,"HAZE=(0.74,0.46,0.38,1)","HAZE=(0.50,0.66,0.80,1)")
src=swap(src,"[(0,'#e8906f'),(.03,'#f5a47c'),(.09,'#f3ad90'),(.18,'#dba6a6'),(.34,'#8fa9bd'),(.6,'#4d86a6'),(1,'#2f6688')]","[(0,'#d6e6ee'),(.03,'#cfe2ee'),(.09,'#b4d4ea'),(.18,'#8fc0e4'),(.34,'#5fa3d6'),(.6,'#3a82c0'),(1,'#22629f')]")
src=swap(src,"g[1].color=(1.0,.50,.20,1)","g[1].color=(1.0,.86,.62,1)"); src=swap(src,"q.color=(.20,.09,.035,1)","q.color=(.16,.13,.09,1)"); src=swap(src,"q.color=(.62,.32,.13,1)","q.color=(.55,.45,.32,1)")
src=swap(src,"math.tan(math.radians(9))","math.tan(math.radians(19))"); src=swap(src,"s.color=(1,.70,.46)","s.color=(1,.90,.76)"); src=swap(src,"srgb('#ffdccb')","srgb('#ffffff')")
# sea campion, white, where the pink thrift grew
src=swap(src,"[(0,'#d9668f'),(.5,'#ec8fae'),(1,'#f6b9cb')]","[(0,'#e3e9ec'),(.6,'#ffffff'),(1,'#fff2b8')]")
src=swap(src,"exec(open('%scast.py'%PY).read())","exec(CASTING)"); src=swap(src,"exec(open(PY+'shots.py').read())","")
CASTING=open(BUILD+'cast.py').read()
CASTING=swap(CASTING,"top=(1,.10,.16)","top=(1,.055,.17)")
# your last run is you again, one stride apart
you=CASTING.split(" dict(name='you',take='09_01',")[1].split("\n")[0]
CASTING=swap(CASTING,"RUN={}","CAST.append(dict(name='ghost',take='09_01',"+you.rstrip(',')+")\nRUN={}"); CASTING=swap(CASTING,"[0,9,4,14,7,17][i]","[0,9,4,14,7,17,23][i]")
__file__=BUILD+'film.py'; exec(compile(src,__file__,'exec'))

FPS=30; sc.render.fps=FPS; F=44; V=PACE*.985/FPS
def g(y): return gz(px(y,0),y)
white=fabric('ghost','#ffffff',True)
for q in RUN['ghost']['parts']:
    if hasattr(q.data,'materials'):
        q.data.materials.clear(); q.data.materials.append(white)
def put(who):
    """who: {runner: (metres along the path, metres to the right of its middle)}"""
    for n,ch in RUN.items():
        r=ch['rig']; r.rotation_mode='XYZ'; a=r.animation_data.action; on=n in who
        for q in ch['parts']: q.hide_render=not on
        for f in (F-4,F-2,F,F+2,F+4):
            if on: y=who[n][0]+V*(f-F); o=who[n][1]; x=px(y,o); sl=math.atan2(float(pathx(np.array(y+.6))-pathx(np.array(y-.6))),1.2); r.location=(x,y,g(y)*.5+gz(x,y)*.5-ch['low']+.004); r.rotation_euler=(0,0,-sl)
            else: r.location=(0,-900,-900)
            r.keyframe_insert('location',frame=f); r.keyframe_insert('rotation_euler',frame=f)
# ---- scenes: who is where, and the camera for each shape: position, target, lens, shift x, shift y, focus, f-stop
def at(y,o,h): return (px(y,o),y,g(y)+h)
def S(who,tablet,tall,arch=None,strip=None):
    wide=tablet[:2]+(tablet[2]*.83,)+tablet[3:]   # the same view, a little wider
    return dict(who=who,cam=dict(tablet=tablet,wide=wide,tall=tall,**(dict(strip=strip) if strip else {})),arch=arch)
Y=14.
DUEL,DUELT=(at(Y-1.9,.25,1.72),at(Y+7,-.1,1.35),25,-.10,.02,2.0,6.),(at(Y-2.3,.25,1.78),at(Y+7,-.1,1.3),42,0,.03,2.4,6.)
SCENES=dict(
 # Home: the whole place, and you are already in it. Start brings the camera in behind you.
 home=S({'you':(Y+.6,.1)},(at(Y-4.9,3.3,2.45),at(Y+14,-.4,.6),25,-.02,-.06,6.3,6.),(at(Y-5.6,2.6,2.5),at(Y+14,-2.6,.7),33,.0,-.02,6.5,6.)),
 # Countdown: everybody is already moving. The line is nine metres away.
 count=S({'you':(Y,.05),'mateo':(Y+1.7,-.75),'ingrid':(Y+.7,.85),'kenji':(Y+3.1,.35),'amara':(Y+3.9,-.45),'finn':(Y+5.4,.55)},(at(Y-4.3,.5,1.62),at(Y+6,0,1.2),24,-.08,-.03,4.3,5.),(at(Y-5.2,.3,1.75),at(Y+6,0,1.2),36,0,.0,5,5.),arch=Y+9),
 race=S({'you':(Y,.55),'mateo':(Y+12,-.5),'amara':(Y+32,.3)},(at(Y-3.7,.35,1.4),at(Y+6,-.1,1.0),23,-.10,-.01,3.7,5.),(at(Y-4.3,.3,1.5),at(Y+6,-.1,1.05),36,.0,.0,4.3,5.)),
 passed=S({'you':(Y,.2),'ingrid':(Y-1.9,-.45)},(at(Y+.9,5.0,1.0),at(Y-.55,0,.95),33,-.12,.0,4.9,2.8),(at(Y+1.6,5.4,1.05),at(Y-.5,0,.95),40,0,.0,5.4,2.8)),
 side=S({'you':(Y,.2)},(at(Y+.9,4.7,1.0),at(Y-.1,0,.95),33,-.10,.0,4.6,2.8),(at(Y+1.4,5.0,1.05),at(Y,0,.95),42,0,.0,5.,2.8)),
 front=S({'you':(Y,-.1),'ingrid':(Y-7,.35)},(at(Y+4.2,-.75,.85),at(Y-1,.1,1.0),29,-.12,.01,4.2,4.),(at(Y+4.6,-.6,.9),at(Y-1,.1,1.0),40,0,.0,4.6,4.)),
 # Duel is a close shot over your shoulder, cut at the waist on purpose, in every shape.
 duel=S({'you':(Y,.65),'mateo':(Y+7.5,-.45),'amara':(Y+31,.25)},DUEL,DUELT),
 ground=S({'you':(Y,.3),'mateo':(Y+9,-.7)},(at(Y-2.7,.2,.26),at(Y+3,-.1,1.0),19,-.10,.02,2.8,5.6),(at(Y-3.0,.15,.28),at(Y+3,-.1,1.05),30,0,.0,3.,5.6)),
 sky=S({'you':(Y+6,0),'mateo':(Y+18,-.4),'amara':(Y+38,.3),'ingrid':(Y-1,.4)},(at(Y-9,9.5,9.5),at(Y+16,-1.5,-.5),30,-.05,.0,18,8.),(at(Y-9,8,10.5),at(Y+15,-.5,-.5),32,0,.0,18,8.)),
 # Final stretch: eighty metres to go. The camera rises, so the arch stands clear over Mateo's head.
 # Amara is 7.6 seconds ahead and Mateo 0.9.
 final=S({'you':(Y,.65),'mateo':(Y+2.8,-.85),'amara':(Y+23.6,.55)},(at(Y-5.6,-.25,2.8),at(Y+12,-.3,1.5),29,-.06,-.095,5.8,6.),(at(Y-6.0,-.2,2.9),at(Y+12,-.3,1.5),42,0,-.065,6.0,6.),arch=Y+80,
  strip=(at(Y-5.6,-.25,2.8),at(Y+12,-.3,1.5),18.2,-.04,-.06,5.8,6.)),
 # Finish: you have crossed. Mateo is two seconds, 5.7 metres, behind, as the results say.
 finish=S({'you':(Y+1.2,-.15),'mateo':(Y-4.5,-.8)},(at(Y+5.9,-.9,.8),at(Y,0,1.35),25,-.16,.0,4.7,4.),(at(Y+6.4,-.7,.85),at(Y,0,1.35),35,0,.0,5.2,4.),arch=Y,
  strip=(at(Y+5.9,-.9,.8),at(Y,0,1.35),15.,-.14,-.015,4.7,4.)),
 ghost=S({'you':(Y,.6),'ghost':(Y+4,-.55),'amara':(Y+11,.1)},(at(Y-3.7,.35,1.4),at(Y+6,-.1,1.0),23,-.10,-.01,3.7,6.),(at(Y-4.3,.3,1.5),at(Y+6,-.1,1.05),36,.0,.0,4.3,6.)),
 solo=S({'you':(Y+9,.05)},(at(Y+5.2,.95,1.35),at(Y+16,-.2,1.05),23,-.10,.02,3.8,5.),(at(Y+4.6,.7,1.45),at(Y+16,-.3,1.05),36,.0,.0,4.4,5.),
  strip=(at(Y+5.2,.95,1.35),at(Y+16,-.2,1.05),14.5,-.12,-.05,3.8,5.)),
 eyes=S({'mateo':(Y+12,-.35),'amara':(Y+32,.2)},(at(Y,.2,1.6),at(Y+12,-.2,1.15),26,-.08,.0,10,8.),(at(Y,.2,1.6),at(Y+12,-.2,1.15),34,.0,.0,10,8.)),
 wide=S({'you':(Y+8,0),'mateo':(Y+20,-.3),'amara':(Y+40,.2),'ingrid':(Y+1,.3)},(at(Y-7,-9,3.6),at(Y+16,1,.4),30,-.05,.0,17,8.),(at(Y-7,-7,4),at(Y+16,0,.6),38,0,.0,17,8.)),
)
# The same cameras when you race your last run, and when you run alone. The ghost is four metres ahead.
def cast(scene,who): return dict(SCENES[scene],who=who)
LAST={'you':(Y,.6),'ghost':(Y+4,-.55),'amara':(Y+11,.1)}
up=lambda who,d: {n:(y+d,o) for n,(y,o) in who.items()}
SCENES.update({
 'count-ghost':cast('count',{'you':(Y,.05),'ghost':(Y+1.7,-.75),'ingrid':(Y+.7,.85),'kenji':(Y+3.1,.35),'amara':(Y+3.9,-.45)}),
 'duel-ghost':cast('duel',LAST),'ground-ghost':cast('ground',LAST),
 'sky-ghost':cast('sky',dict(up(LAST,6),ingrid=(Y-1,.4))),'wide-ghost':cast('wide',dict(up(LAST,8),ingrid=(Y+1,.3))),
 'eyes-ghost':S({'ghost':(Y+4,-.45),'amara':(Y+11,.35)},(at(Y,.2,1.6),at(Y+12,-.2,1.15),24,-.08,-.075,10,8.),(at(Y,.2,1.6),at(Y+12,-.2,1.15),34,.0,.0,10,8.)),
 'front-solo':cast('front',{'you':(Y,-.1)}),'ground-solo':cast('ground',{'you':(Y,.3)}),
 'sky-solo':cast('sky',{'you':(Y+6,0)}),'wide-solo':cast('wide',{'you':(Y+8,0)}),'eyes-solo':cast('eyes',{}),
})
sc.render.engine='CYCLES'; pr=bpy.context.preferences.addons['cycles'].preferences; pr.compute_device_type='METAL'; pr.get_devices(); [setattr(d,'use',True) for d in pr.devices]; sc.cycles.device='GPU'
sc.cycles.samples=SAMPLES; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.cycles.transparent_max_bounces=10; cam.clip_start=.05
sc.render.use_persistent_data=True; sc.render.use_motion_blur=True; sc.render.motion_blur_shutter=.30
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - High Contrast'; sc.view_settings.exposure=.2; sc.render.image_settings.file_format='JPEG'; sc.render.image_settings.quality=88
def outline(path):
    """Your last run is white on a pale path, so it gets an ink outline, like its dot on the line.
    The ghost is drawn again alone to find its shape, then the outline is painted around it."""
    shown=[o for o in bpy.data.objects if not o.hide_render and o not in RUN['ghost']['parts'] and o!=cam]
    for o in shown: o.hide_render=True
    mask=path[:-4]+'-mask.png'; fmt=sc.render.image_settings; was=sc.cycles.samples
    sc.render.film_transparent=True; fmt.file_format='PNG'; fmt.color_mode='RGBA'; sc.cycles.samples=24; sc.render.filepath=mask; bpy.ops.render.render(write_still=True)
    sc.render.film_transparent=False; fmt.file_format='JPEG'; fmt.color_mode='RGB'; fmt.quality=88; sc.cycles.samples=was
    for o in shown: o.hide_render=False
    im=bpy.data.images.load(path); mk=bpy.data.images.load(mask); w,h=im.size
    px_=np.array(im.pixels[:],dtype=np.float32).reshape(h,w,-1); al=np.array(mk.pixels[:],dtype=np.float32).reshape(h,w,4)[:,:,3]
    R=max(2.,h*(.0062 if h>w else .0056)); k=int(R)+1; wide=np.zeros_like(al)
    for dy in range(-k,k+1):
        for dx in range(-k,k+1):
            f=min(1.,max(0.,R+.5-math.hypot(dx,dy)))
            if f: wide=np.maximum(wide,np.roll(al,(dy,dx),(0,1))*f)
    ink=np.array([.063,.161,.184]); edge=(wide*(1-al))[:,:,None]; rgb=px_[:,:,:3]
    body=rgb+(1-rgb)*.45*al[:,:,None]
    px_[:,:,:3]=body*(1-edge)+ink*edge
    im.pixels[:]=px_.ravel(); im.filepath_raw=path; im.file_format='JPEG'; im.save(quality=88); ys,xs=np.where(al>.5)
    print('GHOST',os.path.basename(path),'middle',round(float((xs.min()+xs.max())/2/w),4),'head',round(1-float(ys.max())/h,4),flush=True)
    bpy.data.images.remove(im); bpy.data.images.remove(mk); os.remove(mask)
jobs=[(n,s) for it in (SCENES if WANT=='all' else WANT.split(',')) for n,_,s1 in [it.partition(':')] for s in ([s1] if s1 else SCENES[n]['cam'])]
last=None; gate=[]
import time
for n,shape in jobs:
    s=SCENES[n]; t0=time.time()
    if n!=last:
        for o in gate: bpy.data.objects.remove(o)
        gate=[]; put(s['who']); last=n
        if s['arch']: old=set(bpy.data.objects); arch(s['arch']); gate=[o for o in bpy.data.objects if o not in old]
    p,t,lens,sx,sy,fd,fs=s['cam'][shape]; co.animation_data_clear(); follow=n not in('finish','sky','wide')
    for f in (F-1,F,F+1):
        d=Vector((px(p[1]+V*(f-F),0)-px(p[1],0),V*(f-F),g(p[1]+V*(f-F))-g(p[1]))) if follow else Vector((0,0,0))
        look(Vector(p)+d,Vector(t)+d,lens); co.keyframe_insert('location',frame=f); co.keyframe_insert('rotation_euler',frame=f)
    cam.shift_x,cam.shift_y=sx,sy; cam.dof.use_dof=True; cam.dof.focus_distance=fd; cam.dof.aperture_fstop=fs
    sc.render.resolution_x,sc.render.resolution_y=SIZE[shape]; sc.render.resolution_percentage=int(os.environ.get('SCALE','100'))
    sc.frame_set(F); sc.render.filepath=os.path.join(DEST,n+('' if shape=='tablet' else '-'+shape)+'.jpg'); bpy.ops.render.render(write_still=True)
    if n=='final':
        from bpy_extras.object_utils import world_to_camera_view as see
        y=s['arch']; v=see(sc,sc.camera,Vector((px(y,0),y,float(land(np.array([px(y,0)]),np.array([y]))[0])+3.06))); print('ARCH',shape,'middle',round(v.x,4),'top',round(1-v.y,4),flush=True)
    if 'ghost' in s['who']: outline(sc.render.filepath)
    print('SHOT',n,shape,round(time.time()-t0,1),flush=True)
