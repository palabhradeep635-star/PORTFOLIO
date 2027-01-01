"""Independent winter preparation crew, rendered using the original miniature rig.
Run blender -b -t 4 -P scripts/render-frost-prep.py -- /tmp/prep 0 192
"""
from pathlib import Path
source=Path(__file__).with_name('render-frost-children.py').read_text()
exec(source.split('\nfor i in range(BUILD_FRAMES+WAVE_FRAMES*len(IDLE_ACTIONS)):',1)[0])
from mathutils import Vector
import sys
FRAMES=48;ACTIONS=('lights','carry','roll','cheer')
arg=sys.argv[sys.argv.index('--')+1:];start=int(arg[1]) if len(arg)>1 else 0;end=int(arg[2]) if len(arg)>2 else len(ACTIONS)*FRAMES
coat3=mat('Dusk blue parka',(.13,.29,.55),.8)
coat4=mat('Ochre wool',(.79,.41,.075),.82)
coat5=mat('Rose wool',(.62,.19,.32),.85)
ribbon=mat('Gold ribbon',(.88,.57,.12),.52)
boxmat=mat('Dark garnet box',(.58,.12,.16),.75)
def pulse(t,a,b):return math.sin(math.pi*at(t,a,b))**2 if a<t<b else 0
def person(x,angle,coat,skin,bend=0,reach=0,wave=0,hand=None,hand2=None,step=0,hop=0,size=1.):
 before=set(bpy.context.scene.objects)
 child(x,angle,coat,skin,bend,reach,wave,hand,hand2,step,hop)
 origin=Vector((x,-.11,.01))
 if size!=1.:
  for o in bpy.context.scene.objects:
   if o not in before:
    o.location=origin+(o.location-origin)*size;o.scale*=size
def present(x,y,z,s=.20):
 cube('Gift crate',(x,y,z),(s,s*.8,s*.8),boxmat,.026)
 cube('Ribbon A',(x,y-.405*s,z),(.038*s/.2,.015,s*.81),ribbon,.006)
 cube('Ribbon B',(x,y,z+s*.41),(s*.99,.045*s/.2,.02),ribbon,.006)
def string_lights(adjust):
 # A fixed line between hooks that droops under its own weight. The left
 # helper adjusts the low point rather than detaching it from both supports.
 points=[]
 for i in range(9):
  x=-1.70+i*.50
  z=1.95-.25*math.sin(math.pi*i/8)+adjust*math.sin(math.pi*i/8)
  points.append((x,.36,z))
 for i in range(8):rod('Light string',points[i],points[i+1],.014,twig)
 for i in (1,3,5,7):
  x,y,z=points[i]
  rod('Lamp hanger',(x,y,z),(x,y,z-.068),.012,twig)
  ball('Warm lantern',(x,y,z-.10),(.07,.06,.098),[gold,red,light,green2][(i-1)//2])
 for x in [-1.70,2.30]:
  rod('Snowy post',(x,.36,.02),(x,.36,1.98),.045,twig)
  ball('Snow cap',(x,.36,2.01),(.08,.08,.048),snow)
def build(n):
 scene=reset()
 for pool in (bpy.data.meshes,bpy.data.cameras,bpy.data.lights,bpy.data.curves):
  for asset in list(pool):
   if asset.users==0:pool.remove(asset)
 scene.render.resolution_x=260;scene.render.resolution_y=142;scene.cycles.samples=8;scene.cycles.use_denoising=False
 a,i=divmod(n,FRAMES);t=i/(FRAMES-1);act=ACTIONS[a]
 l=-1.18;m=.08;r=1.27
 lb=mb=rb=0.;ls=ms=rs=0.;lh=arm(l+.38,.65);mh=arm(m+.38,.65);rh=arm(r-.38,.65)
 l2=m2=r2=None;lhop=mhop=rhop=0.;adjust=0.
 bx=m+.38;bz=.12;br=0;ballx=r-.20;ballz=.06
 if act=='lights':
  q=pulse(t,.04,.87);adjust=.19*q
  lh=arm(l+.43,.65+.78*q);l2=arm(l-.28,.56+.32*q)
  mb=.19*pulse(t,.30,.86);mh=arm(m+.44,.65+.28*pulse(t,.29,.87))
  rb=.35*pulse(t,.4,.98);rh=arm(r-.42,.65-.26*rb)
 elif act=='carry':
  m,mb,bx,bz=interpolate(t,[(0.,.08,0.,.46,.12),(.18,.12,.72,.46,.17),(.42,.27,.18,.61,.55),(.64,.38,.13,.73,.49),(.83,.12,.55,.49,.13),(1.,.08,0.,.46,.12)])
  if t>.06 and t<.92:
   mh=arm(bx+.13,bz);m2=arm(bx-.13,bz)
  else:mh=arm(m+.38,.65)
  ms=.4*pulse(t,.20,.51)-.30*pulse(t,.65,.93)
  lb=.16*pulse(t,.20,.63);lh=arm(l+.40,.65+.16*pulse(t,.35,.73))
  rb=.24*pulse(t,.48,.91)
 elif act=='roll':
  r,rb,ballx,ballz,br=interpolate(t,[(0.,1.27,0.,1.02,.06,0.),(.15,1.25,.70,1.00,.10,.06),(.40,1.16,.83,.90,.16,.15),(.66,1.12,.75,.78,.16,.155),(.84,1.21,.18,.66,.16,.10),(1.,1.27,0.,.62,.12,0.)])
  if br>.02:rh=arm(ballx+br*.85,ballz);r2=arm(ballx-br*.85,ballz);ball('Packed snowball',(ballx,-.14,ballz),(br,br*.91,br),snow)
  else:rh=arm(r-.38,.65)
  mb=.20*pulse(t,.20,.78);mh=arm(m+.32,.65+.24*pulse(t,.55,.94))
  ls=.28*pulse(t,.3,.54)-.28*pulse(t,.54,.88)
 elif act=='cheer':
  a=pulse(t,.07,.65);b=pulse(t,.25,.92);c=pulse(t,.40,.98)
  lh=arm(l+.35,.65+.74*a);l2=arm(l-.36,.57+.61*a)
  mh=arm(m+.39,.65+.74*b);m2=arm(m-.35,.57+.62*b)
  rh=arm(r-.35,.65+.72*c);r2=arm(r+.32,.57+.61*c)
  lhop=.13*a;mhop=.16*b;rhop=.14*c
 string_lights(adjust)
 present(bx,-.05,bz,.24);present(-.32,.19,.09,.19)
 ball('Snowbank',(.60,-.14,.08),(.23,.13,.08),snow)
 person(l,1,coat3,skin1,lb,hand=lh,hand2=l2,step=ls,hop=lhop,size=1.06)
 person(m,1,coat4,skin2,mb,hand=mh,hand2=m2,step=ms,hop=mhop,size=1.03)
 person(r,-1,coat5,skin1,rb,hand=rh,hand2=r2,step=rs,hop=rhop,size=.80)
 lighting((.28,0,1.10),4.55,(.28,-10,2.15));render('prep-%03d'%n)
for n in range(start,end):build(n)
