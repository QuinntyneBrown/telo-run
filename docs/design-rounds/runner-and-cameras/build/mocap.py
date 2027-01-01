"""Load a CMU take, cut one clean running stride, and play it on an MPFB cmu_mb rig."""
import bpy, math, numpy as np
from mathutils import Matrix, Vector as V, Quaternion
SKIP={'LThumb','RThumb','LeftFingerBase','RightFingerBase','LeftHandFinger1','RightHandFinger1','LeftHandIndex1','RightHandIndex1'}
def load(path):
    before=set(bpy.data.objects); bpy.ops.import_anim.bvh(filepath=path,axis_forward='-Z',axis_up='Y',use_fps_scale=False,rotate_mode='QUATERNION',update_scene_fps=False,update_scene_duration=False)
    return (set(bpy.data.objects)-before).pop()
def sample(src):
    s=bpy.context.scene; a,b=(int(x) for x in src.animation_data.action.frame_range); rest={x.name:(x.matrix_local.to_quaternion(),(x.tail_local-x.head_local).normalized()) for x in src.data.bones}
    F=[]
    for f in range(a+1,b+1):
        s.frame_set(f); mw=src.matrix_world
        F.append({p.name:((mw@p.matrix).to_quaternion(),mw@p.head) for p in src.pose.bones})
    mq=src.matrix_world.to_quaternion(); rest={k:(mq@q,(mq@d).normalized()) for k,(q,d) in rest.items()}
    return F,rest
def stride(F):
    """First and last frame of the stride that repeats best."""
    names=[n for n in F[0] if n not in SKIP]; X=np.array([[c for n in names for c in (f[n][0].to_matrix()@V((0,1,0)))] for f in F])
    best=None
    for i in range(0,len(F)-60):
        for n in range(60,110):
            if i+n+1>=len(F): break
            e=np.abs(X[i]-X[i+n]).mean()+np.abs((X[i+1]-X[i])-(X[i+n+1]-X[i+n])).mean()*6
            if best is None or e<best[0]: best=(e,i,n)
    return best
def cycle(path,steps=32):
    src=load(path); F,rest=sample(src); e,i,n=stride(F); h=[F[i+k]['Hips'][1] for k in range(n+1)]; go=(h[-1]-h[0]); go.z=0; yaw=math.atan2(go.x,go.y); Q=Quaternion((0,0,1),yaw); legs=(F[i]['LeftLeg'][1]-F[i]['LeftFoot'][1]).length+(F[i]['LeftUpLeg'][1]-F[i]['LeftLeg'][1]).length
    out=[]
    for k in range(steps):
        t=k/steps*n; a=int(t); u=t-a; fr={}
        for b in F[0]:
            q=F[i+a][b][0].slerp(F[i+a+1][b][0],u)
            w=k/steps; d=F[i+n][b][0].rotation_difference(F[i][b][0]); q=(Quaternion().slerp(d,w))@q if False else (F[i][b][0]@F[i+n][b][0].inverted()).slerp(Quaternion(),1-w)@q
            fr[b]=Q@q
        p=F[i+a]['Hips'][1].lerp(F[i+a+1]['Hips'][1],u)-h[0]-go*(k/steps); p=Q@p; p.z=F[i+a]['Hips'][1].z*(1-u)+F[i+a+1]['Hips'][1].z*u-(h[-1].z-h[0].z)*k/steps
        out.append((fr,p))
    rest={k:(Q@q if False else q,d) for k,(q,d) in rest.items()}
    bpy.data.objects.remove(src); return dict(frames=out,rest=rest,leg=legs,len=n/120,speed=go.length/legs/(n/120),err=e,yaw=Q)
ORDER=None
def pose(rig,cyc,k,height=None,lean=0):
    fr,p=cyc['frames'][k%len(cyc['frames'])]; rest=cyc['rest']; B=rig.data.bones
    leg=(B['LeftUpLeg'].head_local-B['LeftLeg'].head_local).length+(B['LeftLeg'].head_local-B['LeftFoot'].head_local).length; sc=leg/cyc['leg']
    todo=[b for b in B if b.parent is None]
    while todo:
        b=todo.pop(0); todo+=list(b.children); pb=rig.pose.bones[b.name]; n=b.name
        if n in fr and n not in SKIP:
            td=(b.tail_local-b.head_local).normalized(); tq=b.matrix_local.to_quaternion(); rq,rd=rest[n]
            D=td.rotation_difference(rd)
            # fr already turned to +y; the rest frame is the take's own
            delta=fr[n]@rq.inverted(); R=delta@D@tq
            if n in('Hips','LHipJoint','RHipJoint','LowerBack','Spine','Spine1','LeftShoulder','RightShoulder','Neck','Neck1','Head','LeftToeBase','RightToeBase','LeftFoot','RightFoot'): R=delta@FACE@tq
            if n.endswith(('ForeArm','Hand')):
                # thumbs up and a little in, as a runner carries the hands
                sd=n[0]; hb=B['LeftHand' if sd=='L' else 'RightHand']; tb=B[sd+'Thumb']; th=(tb.tail_local-hb.head_local).normalized(); ax=(R@tq.inverted())@td; tv=(R@tq.inverted())@th; tv=(tv-ax*tv.dot(ax)).normalized(); up=V((.45 if sd=='L' else -.45,.15,1)); up.x*=INWARD; up=(up-ax*up.dot(ax)).normalized()
                ang=math.atan2(ax.dot(tv.cross(up)),tv.dot(up)); R=Quaternion(ax,ang*(.5 if 'Fore' in n else 1))@R
            head=(V((p.x*sc,p.y*sc,p.z*sc)) if b.parent is None else rig.pose.bones[b.parent.name].matrix@(b.parent.matrix_local.inverted()@b.head_local))
            pb.rotation_mode='QUATERNION'; pb.matrix=Matrix.Translation(head)@R.to_matrix().to_4x4(); bpy.context.view_layer.update()
        else: pb.matrix_basis=Matrix()
    bpy.context.view_layer.update()
FACE=Quaternion()
INWARD=1

def bake(rig,cyc,rate=1.,fps=30,offset=0.):
    """Key one stride on the rig as a loop; returns frames per stride and the lowest point is the caller's to find."""
    n=len(cyc['frames']); T=cyc['len']/rate*fps; last={}
    for k in range(n+1):
        pose(rig,cyc,k%n)
        for pb in rig.pose.bones:
            q=pb.rotation_quaternion.copy() if pb.rotation_mode=='QUATERNION' else None
            if q is None: continue
            if pb.name in last and last[pb.name].dot(q)<0: q.negate(); pb.rotation_quaternion=q
            last[pb.name]=q; t=offset+k/n*T; pb.keyframe_insert('rotation_quaternion',frame=t)
            if pb.parent is None: pb.keyframe_insert('location',frame=t)
    a=rig.animation_data.action
    for fc in curves(a): fc.modifiers.new('CYCLES')
    return T
def curves(a):
    for l in a.layers:
        for st in l.strips:
            for cb in st.channelbags: yield from cb.fcurves
