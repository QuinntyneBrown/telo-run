"""The pictures that round 1 did not have: racing your last run to the line, and running a distance alone.
The coast, light, runners and cameras are those of ../../round-1/art/straight-in.py, so they match its pictures.

   TELO_LOOK=<folder filled by fetch.sh> BLENDER_USER_RESOURCES=$TELO_LOOK/blender-user \
   blender -b --factory-startup -P more-scenes.py -- <scene[:shape],scene...|all> <out dir> [samples]

Shapes and SCALE are the same as there. Every runner stands where the race's numbers say."""
import sys, os
HERE=os.path.dirname(os.path.abspath(__file__)); STILLS=os.path.normpath(HERE+'/../../round-1/art')+'/straight-in.py'
def swap(t,a,b):
    assert a in t,'straight-in.py changed: '+a[:60]
    return t.replace(a,b)
text=open(STILLS).read()
text=swap(text,"sc.render.engine='CYCLES'","exec(MORE); sc.render.engine='CYCLES'")
text=swap(text,"n not in('finish','sky','wide')","n.split('-')[0] not in('finish','sky','wide')")
MORE='''
OLD=set(SCENES)
def like(scene,who): return dict(SCENES[scene],who=who)
SCENES.update({
 # You have just gone past your last run. It is 2 metres, 0.7 seconds, behind.
 'passed-ghost':like('passed',{'you':(Y,.2),'ghost':(Y-2.0,-.45)}),
 # The same moment for somebody who asks for less movement: the camera stays behind you, and Amara is 7 metres ahead.
 'race-passed':like('race',{'you':(Y,.55),'amara':(Y+7,-.5)}),
 # 80 metres to go, and your last run is 12.5 metres, 4.0 seconds, ahead. Amara is 38 metres ahead.
 'final-ghost':like('final',{'you':(Y,.65),'ghost':(Y+12.5,-1.05),'amara':(Y+38,1.0)}),
 # You beat your last run: it is 3 seconds, 9.3 metres, behind.
 'finish-ghost':like('finish',{'you':(Y+1.2,-.15),'ghost':(Y-8.1,-.9)}),
 # Your last run was 4 seconds faster, so it is 12.5 metres past the line that you are crossing. Seen from behind you.
 'behind-ghost':S({'you':(Y+1.2,.55),'ghost':(Y+13.7,-.5),'amara':(Y+36,-1.1)},(at(Y-4.0,.25,1.5),at(Y+7,-.15,1.9),20,-.10,.0,5.2,5.),(at(Y-4.9,.2,1.5),at(Y+7,-.1,1.75),33,.0,.0,6.1,5.),arch=Y,
  strip=(at(Y-4.0,.25,1.5),at(Y+7,-.15,1.9),11.5,-.12,-.01,5.2,5.)),
 # A distance on your own, and the start of a free run
 'count-solo':like('count',{'you':(Y,.05)}),
 'final-solo':like('final',{'you':(Y,.65)}),
 'finish-solo':like('finish',{'you':(Y+1.2,-.15)}),
})
if WANT=='all': WANT=','.join(n for n in SCENES if n not in OLD)
'''
__file__=STILLS; exec(compile(text,STILLS,'exec'))
