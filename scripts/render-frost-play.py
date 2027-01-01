"""Original winter miniature play clips. 48 poses at 24 fps each.
Run blender -b -t 4 -P scripts/render-frost-play.py -- /tmp/frost-play 0 144
"""
from pathlib import Path
# Import the same exact models, viewport and material palette, without old frame loop.
source=Path(__file__).with_name('render-frost-children.py').read_text()
exec(source.split('\nfor i in range(BUILD_FRAMES+WAVE_FRAMES*len(IDLE_ACTIONS)):',1)[0])
import sys
PLAY_FRAMES=48
ACTIONS=('pack','toss','powder')
args=sys.argv[sys.argv.index('--')+1:]
start=int(args[1]) if len(args)>1 else 0; end=int(args[2]) if len(args)>2 else PLAY_FRAMES*len(ACTIONS)
def clamp01(t):return min(1,max(0,t))
def pulse(t,a,b):
    return math.sin(math.pi*at(t,a,b))**2 if a<t<b else 0
def key(t,keys):
    return interpolate(t,keys)
def loose(x,y,z,r):
    if r>.012:ball('Snowball',(x,y,z),(r,r*.92,r),snow)
def draw_scene(index):
    scene=reset()
    for pool in (bpy.data.meshes,bpy.data.cameras,bpy.data.lights,bpy.data.curves):
      for asset in list(pool):
        if asset.users==0:pool.remove(asset)
    scene.render.resolution_x=224;scene.render.resolution_y=126;scene.cycles.samples=8;scene.cycles.use_denoising=False
    action,local=divmod(index,PLAY_FRAMES);t=local/(PLAY_FRAMES-1)
    # Shared neutral pose; same finished snowman, face, mittens and ground.
    snowball(0,.43,.43);snowball(0,1.02,.35);snowball(0,1.49,.26);complete_features()
    l=-1.04;r=1.04;lb=rb=0.;ls=rs=0.;lh=arm(l+.38,.65);rh=arm(r-.38,.65);l2=None;r2=None
    if ACTIONS[action]=='pack':
      l,lb,lz,bx,bz,br=key(t,[
       (0.,-1.04,0.,.65,-.82,.04,0.),
       (.14,-1.15,.74,.26,-.86,.10,.08),
       (.37,-1.10,.85,.30,-.80,.16,.15),
       (.56,-1.04,.32,.60,-.64,.55,.15),
       (.73,-.96,.34,.44,-.43,.43,.13),
       (.84,-1.04,.13,.60,-.29,.39,0.),
       (1.,-1.04,0.,.65,-.29,.39,0.)])
      # The rolled clump grows while pressed between the mitten tips,
      # then compresses into the existing snowman's base.
      if br>.02:
       loose(bx,.03,bz,br)
       lh=arm(bx-br*.78,bz);l2=arm(bx+br*.78,bz)
      else:lh=arm(l+.38,lz)
      rb=.35*pulse(t,.25,.93)
      rh=arm(r-.38-.09*rb,.65+.27*rb)
      ls=.32*pulse(t,0,.24)-.23*pulse(t,.68,1)
    elif ACTIONS[action]=='toss':
      r,rb,hz,bx,bz,br=key(t,[
       (0.,1.04,0.,.65,.83,.04,0.),
       (.18,1.13,.78,.27,.85,.11,.07),
       (.38,1.08,.32,.63,.69,.60,.115),
       (.49,1.04,.02,.92,.56,.92,.115),
       (.82,1.04,0.,.65,-.55,.40,.10),
       (1.,1.04,0.,.65,-.30,.43,0.)])
      # Underhand throw follows one continuous gravity arc; the receiver
      # absorbs impact by bending knees and lowering both mittens.
      if t<.49:
       rh=arm(bx+br*.78,bz if br>.01 else hz)
       r2=arm(bx-br*.78,bz) if br>.02 else None
      elif t<.70:
       q=at(t,.49,.70);bx=.56-1.12*q;bz=.92+.42*4*q*(1-q)-.06*q
       rh=arm(r-.38-.08*pulse(t,.49,.70),.65+.45*pulse(t,.49,.74))
      else:
       q=at(t,.70,.91);bx=lerp(-.56,-.29,q);bz=lerp(.86,.43,q);br=.115*(1-q)
       lb=.48*pulse(t,.70,.98);lh=arm(bx+br*.78,bz);l2=arm(bx-br*.78,bz)
       if q>=1:lh=arm(l+.38,.65);l2=None
      if .37<t<.70:lh=arm(l+.44,.65+.26*pulse(t,.37,.70))
      if br>.012:loose(bx,-.32,bz,br)
    else:
      # One child throws a handful of loose powder, while the other
      # instinctively ducks, smiles and dusts the snowman. The powder is
      # ballistic, with gravity and staggered release; no floating sprites.
      bend=pulse(t,.04,.45);l-=.10*pulse(t,0,.42);lb=.83*bend
      raise_arm=pulse(t,.35,.76);lh=arm(l+.37,.65-.36*bend+.58*raise_arm)
      l2=arm(l-.31,.55-.24*bend+.42*raise_arm)
      rb=.48*pulse(t,.49,.88);rh=arm(r-.38,.65+.35*pulse(t,.56,.95))
      for j in range(8):
       a=.48+j*.011; q=at(t,a,a+.35+(.02*(j%3)))
       if 0<q<1:
        x=l+.39+(j%3-1)*.09+(1.0+j*.022)*q
        z=.93+(1.1+.08*(j%4))*q-1.18*q*q
        if z>.04:loose(x,-.35,z,(.045+.012*(j%3))*(1-q*.65))
      rs=.28*pulse(t,.50,.80)-.2*pulse(t,.80,1)
    child(l,1,coat1,skin1,lb,0.,hand=lh,hand2=l2,step=ls)
    child(r,-1,coat2,skin2,rb,0.,hand=rh,hand2=r2,step=rs)
    lighting((0,0,1.13),3.85,(0,-10,2.15))
    render('play-%03d'%index)
for index in range(start,end):draw_scene(index)
