"""The cast: real strides on realistic bodies, baked before the land is made."""
for o in list(bpy.data.objects): bpy.data.objects.remove(o)
import character as C, mocap
LK=C.L; PACE=3.75
CAST=[
 dict(name='you',take='09_01',k=dict(gender=0,race=(.0,.55,.45),muscle=.66,weight=.34,height=.56,skin='young_african_female',hair='braid01',style='singlet',top=(1,.10,.16),trim=(1,.86,.72),shorts=(.008,.045,.06),strim=(1,.10,.16),shoe='shoes06',sc=((1,.12,.16),(1,.72,.1)),bib=LK+'bib7.png')),
 dict(name='mateo',take='35_22',k=dict(gender=1,race=(0,.35,.65),muscle=.74,weight=.36,height=.52,skin='young_african_male',hair='short04',top=(.02,.30,.34),trim=(.9,.95,.9),shorts=(.01,.012,.016),strim=(.02,.3,.34),sc=((.05,.8,.55),(1,1,1)),bib=LK+'bib12.png')),
 dict(name='ingrid',take='09_03',k=dict(gender=0,race=(0,1,0),muscle=.6,weight=.34,height=.6,skin='young_caucasian_female',hair='ponytail01',hairtint=(1.5,1.25,.9),style='singlet',top=(.95,.55,.03),trim=(.05,.06,.1),shorts=(.03,.035,.06),strim=(.95,.55,.03),shoe='shoes06',sc=((.1,.35,1),(1,.9,.3)))),
 dict(name='kenji',take='16_35',k=dict(gender=1,race=(1,0,0),muscle=.66,weight=.32,height=.45,skin='young_asian_male',hair='short02',hairtint=(.5,.45,.45),top=(.88,.9,.9),trim=(.95,.12,.1),shorts=(.55,.03,.05),strim=(.9,.9,.9),sc=((.9,.9,.1),(.1,.1,.1)),bib=LK+'bib31.png')),
 dict(name='amara',take='35_26',k=dict(gender=0,race=(0,0,1),muscle=.68,weight=.33,height=.5,skin='young_african_female',hair='afro01',style='singlet',top=(.25,.06,.5),trim=(1,.8,.2),shorts=(.05,.01,.1),strim=(1,.8,.2),shoe='shoes06',sc=((1,.45,.05),(1,1,1)))),
 dict(name='finn',take='09_01',k=dict(gender=1,race=(0,1,0),muscle=.7,weight=.38,height=.62,skin='young_caucasian_male',hair='short01',hairtint=(3.2,1.7,.9),top=(.03,.09,.42),trim=(.95,.95,.9),shorts=(.02,.02,.03),strim=(.95,.95,.9),sc=((.95,.95,.95),(.1,.3,1)),bib=LK+'bib48.png'))]
RUN={}
for i,r in enumerate(CAST):
    ch=C.make(r['name'],**r['k']); cy=mocap.cycle(LK+f"dl/cmu/{r['take']}.bvh",steps=40); B=ch['rig'].data.bones; leg=(B['LeftUpLeg'].head_local-B['LeftLeg'].head_local).length+(B['LeftLeg'].head_local-B['LeftFoot'].head_local).length
    v=cy['speed']*leg; rate=PACE/v; low=9; sh=ch['parts'][-3]
    for k in range(0,40,2):
        mocap.pose(ch['rig'],cy,k); dg=bpy.context.evaluated_depsgraph_get(); dg.update(); low=min(low,min((sh.matrix_world@x.co).z for x in sh.evaluated_get(dg).data.vertices))
    T=mocap.bake(ch['rig'],cy,rate,30,offset=-[0,9,4,14,7,17][i]); ch.update(low=low,T=T); RUN[r['name']]=ch; print('CAST',r['name'],'nat %.2f m/s rate %.2f frames/stride %.1f low %.3f'%(v,rate,T,low),sh.name)
