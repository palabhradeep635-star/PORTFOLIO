"""Render original, orthographic miniatures for the navbar snowman-building animation.
Run blender -b -t 8 -P scripts/render-frost-children.py -- /tmp/frost-children
Then python scripts/pack-frost-children.py /tmp/frost-children public/frost
"""
from pathlib import Path
# Reuse the same materials, lighting and soft-edge geometry helpers as the tractor.
helpers = Path(__file__).with_name('render-frost.py').read_text()
exec(helpers.split('\nreset()\n',1)[0])
import math
coat1=mat('Berry wool',(.64,.096,.13),.8)
coat2=mat('Forest teal wool',(.055,.37,.34),.8)
skin1=mat('Warm skin',(.78,.40,.23),.85)
skin2=mat('Golden skin',(.50,.25,.13),.85)
knit=mat('Cream knitted scarf',(.95,.83,.60),.9)
navy=mat('Midnight trousers',(.065,.11,.18),.8)
boot=mat('Chocolate winter boots',(.14,.063,.037),.6)
coal=mat('Ink-black eyes',(.008,.008,.009),.72)
blush=mat('Warm peach cheeks',(.69,.23,.16),.82)
carrot=mat('Carrot',(.95,.26,.04),.65)
hatmat=mat('Burgundy felt hat',(.29,.047,.052),.83)
twig=mat('Cinnamon twigs',(.24,.10,.046),.8)
def mix(a,b,t):return a+(b-a)*t
def ease(t):return t*t*(3-2*t)
def child(x,angle,coat,skin,bend,reach,wave=0,hand=None,hand2=None,step=0,hop=0):
    # Rounded little winter clothes, physical feet, mittened arms, beanies.
    # Face camera slightly, but lean the head and hands toward the snowman.
    before=set(bpy.context.scene.objects) if hop else None
    sx=1 if angle>0 else -1
    y=-.11
    upper=(x+sx*bend*.12,y,.69-bend*.10)
    head=(x+sx*bend*.17,y-.025,1.24-bend*.17)
    for foot in [-.14,.14]:
        stride=step*(1 if foot>0 else -1)
        lift=abs(stride)*.17
        ball('Boot',(x+foot+stride*.11,y-.04,.115+lift),(.115,.155,.10),boot)
        rod('Trouser leg',(x+foot+stride*.11,y,.19+lift),(x+foot*.72,y,.40),.096,navy)
    ball('Padded coat',upper,(.405,.345,.40),coat)
    for z in [.51,.65]:
        ball('Coat button',(upper[0],y-.348,z-bend*.07),(.025,.018,.025),knit)
    ball('Scarf collar',(head[0],y,head[2]-.31),(.323,.298,.085),knit)
    cube('Scarf tail',(head[0]-sx*.15,y-.299,head[2]-.43),(.093,.05,.26),knit,.035)
    # The head faces the viewer even as the pose leans into snow. A high
    # beanie and low scarf expose the cheeks; eyes sit IN FRONT of the facial
    # surface rather than disappearing into it under the camera's slight tilt.
    ball('Round face',head,(.348,.315,.34),skin)
    for eye in [-.118,.118]:
        ball('Large ink eye',(head[0]+eye,y-.336,head[2]+.018),(.044,.035,.047),coal)
    for cheek in [-.19,.19]:
        ball('Peach cheek',(head[0]+cheek,y-.28,head[2]-.06),(.043,.027,.028),blush)
    ball('Tiny nose',(head[0],y-.348,head[2]-.038),(.026,.026,.023),skin)
    # A compact upturned mouth stays simple at the 25–30px display size.
    for dx,z in [(-.028,-.104),(0,-.112),(.028,-.104)]:
        ball('Smile',(head[0]+dx,y-.333,head[2]+z),(.016,.018,.016),coal)
    ball('Beanie',(head[0],y+.015,head[2]+.227),(.355,.330,.185),coat)
    ball('Beanie cuff',(head[0],y-.003,head[2]+.152),(.356,.333,.066),knit)
    ball('Pom',(head[0],y+.016,head[2]+.412),(.072,.072,.072),knit)
    # Near arm makes the actual rolling/stacking gesture, far arm balances or waves.
    start=(upper[0]+sx*.25,y-.09,upper[2]+.15)
    end=hand if hand else (x+sx*(.35+reach*.19),y-.17,.49+reach*.88)
    arm_delta=Vector(end)-Vector(start)
    if arm_delta.length>.78:end=tuple(Vector(start)+arm_delta.normalized()*.78)
    rod('Mitten arm',start,end,.096,coat)
    ball('Mitten',end,(.105,.095,.105),knit)
    other=(upper[0]-sx*.26,y-.015,upper[2]+.145)
    end2=hand2 if hand2 else (x-sx*.34,y-.08,.53+wave*.85)
    rod('Other arm',other,end2,.088,coat);ball('Other mitten',end2,(.10,.093,.10),knit)
    if before is not None:
        for obj in bpy.context.scene.objects:
            if obj not in before:obj.location.z+=hop
def snowball(x,z,r):
    ball('Rolled snowball',(x,.13,z),(r,r*.91,r),snow)
def complete_features(hat_offset=0,hat_x=0):
    # Warm scarf, jaunty top hat, button eyes and carrot nose.
    ball('Scarf band',(0,.10,1.27),(.315,.285,.085),red)
    cube('Scarf end',(.17,-.14,1.09),(.12,.07,.32),red,.04)
    for x in [-.10,.10]:ball('Coal eye',(x,-.145,1.52),(.035,.035,.035),coal)
    nose=cone('Carrot nose',(0,-.23,1.465),.056,.006,.23,carrot);nose.rotation_euler[0]=math.pi/2
    for z in [.65,.94,1.11]:ball('Coal button',(0,-.25,z),(.037,.026,.037),coal)
    cyl('Hat brim',(hat_x,.13,1.75+hat_offset),.315,.075,hatmat)
    cyl('Hat crown',(hat_x,.13,1.89+hat_offset),.216,.25,hatmat)
    cyl('Hat ribbon',(hat_x,.13,1.79+hat_offset),.222,.07,red)
    for sx in [-1,1]:
        rod('Twig arm',(sx*.31,.12,1.03),(sx*.58,.11,1.25),.025,twig)
        rod('Twig finger',(sx*.48,.11,1.17),(sx*.49,.11,1.34),.018,twig)


# One continuous 24-fps story. Keys share their endpoint poses; the clock
# never resets the scene between phases. Each child reaches an actual
# position on the snowball, and the ball remains present as its radius grows.
FPS=24
BUILD_FRAMES=168
WAVE_FRAMES=36
IDLE_ACTIONS=('wave','look','hop')
def lerp(a,b,t):return mix(a,b,ease(max(0,min(1,t))))
def at(t,a,b):return max(0,min(1,(t-a)/(b-a)))
def arm(x,z):return (x,-.11,z)
def hands(x,z,r):
    return arm(x-r*.91,z),arm(x+r*.91,z)

# Phase poses take each ball from the ground to its final stack location.
# Fields: child positions, bend, active ball x,z,r.
keys=[
 (0., -1.32,1.06,.12, -.28,.08,.08),
 (1.3,-.99,.81,.85, -.11,.19,.19),
 (2.35,-.68,1.08,.72,.20,.43,.43),
 (2.8,-1.12,1.12,.50,.0,.43,.43),
]
def interpolate(t, keys):
    for a,b in zip(keys,keys[1:]):
        if t<=b[0]:return [lerp(x,y,at(t,a[0],b[0])) for x,y in zip(a[1:],b[1:])]
    return list(keys[-1][1:])

def pose(i):
    if i>=BUILD_FRAMES:
        action,local=divmod(i-BUILD_FRAMES,WAVE_FRAMES)
        t=local/(WAVE_FRAMES-1)
        return (IDLE_ACTIONS[action],t,-1.04,1.04,0.,0.,1.49,.26)
    t=i/FPS
    if t<2.8:return ('base',t,*interpolate(t,keys))
    if t<4.8:return ('middle',t,*interpolate(t,[
       (2.8,-1.12,1.12,.50,.56,.07,.07),
       (3.45,-.69,1.17,.80,.58,.30,.30),
       (3.87,-.65,1.14,.58,.50,.35,.35),
       (4.37,-.85,.87,.10,.0,1.02,.35),
       (4.8,-1.08,1.08,.15,.0,1.02,.35)]))
    if t<6.32:return ('head',t,*interpolate(t,[
       (4.8,-1.08,1.08,.15,-.62,.07,.07),
       (5.21,-1.10,.76,.64,-.50,.25,.25),
       (5.85,-.79,.82,.05,.0,1.49,.26),
       (6.32,-.91,.91,0.,.0,1.49,.26)]))
    return ('hat',t,*interpolate(t,[(6.32,-.91,.91,0.,.0,1.49,.26),(6.9167,-1.04,1.04,0.,.0,1.49,.26)]))

for i in range(BUILD_FRAMES+WAVE_FRAMES*len(IDLE_ACTIONS)):
    if len(sys.argv)>sys.argv.index('--')+2 and i not in range(int(sys.argv[sys.argv.index('--')+2]),int(sys.argv[sys.argv.index('--')+3])):continue
    scene=reset()
    for pool in (bpy.data.meshes,bpy.data.cameras,bpy.data.lights,bpy.data.curves):
        for asset in list(pool):
            if asset.users==0:pool.remove(asset)
    scene.render.resolution_x=224;scene.render.resolution_y=126;scene.cycles.samples=8;scene.cycles.use_denoising=False
    phase,t,l,r,b,x,z,radius=pose(i)
    step=math.sin(i*12/FPS*.96)*.35 if phase!='wave' else 0
    if phase!='base':snowball(0,.43,.43)
    if phase in ('head','hat',*IDLE_ACTIONS):snowball(0,1.02,.35)
    snowball(x,z,radius)
    lh,rh=hands(x,z,radius)
    if phase=='base':
        # The pair scoops opposing tiny snowbanks towards the shared ball,
        # then rolls/packs those clumps in as its lower surface grows.
        q=at(t,0,2.35); bank=.17*(1-q)+.015
        for sx in [-1,1]:
            snowball(sx*lerp(.62,.33,q),bank*.55,bank)
        scooping=(.5-.5*math.cos(math.pi*4*q))*(1-q)
        lh=arm(lerp(-.45,x-radius,q),z-scooping*.12)
        rh=arm(lerp(.45,x+radius,q),z-scooping*.12)
    if phase=='base' and t>2.35:
        release=at(t,2.35,2.8)
        lh=arm(lerp(lh[0],l+.38,release),lerp(lh[2],.57,release))
        rh=arm(lerp(rh[0],r-.38,release),lerp(rh[2],.57,release))
    if phase=='middle' and t<3.45:
        q=at(t,2.8,3.45)
        lh=arm(lerp(l+.38,lh[0],q),lerp(.57,lh[2],q))
        rh=arm(lerp(r-.38,rh[0],q),lerp(.57,rh[2],q))
    if phase=='middle' and t>4.37:
        release=at(t,4.37,4.8)
        lh=arm(lerp(lh[0],l+.38,release),lerp(z,.64,release))
        rh=arm(lerp(rh[0],r-.38,release),lerp(z,.64,release))
    if phase=='head' and t<5.21:
        q=at(t,4.8,5.21)
        lh=arm(lerp(l+.38,lh[0],q),lerp(.64,lh[2],q))
        rh=arm(lerp(r-.38,rh[0],q),lerp(.64,rh[2],q))
    if phase=='head' and t>5.85:
        release=at(t,5.85,6.32)
        lh=arm(lerp(lh[0],l+.36,release),lerp(z,.9,release))
        rh=arm(lerp(rh[0],r-.36,release),lerp(z,.9,release))
    if phase in ('hat',*IDLE_ACTIONS):
        # Hat moves down onto the head, then the arms return naturally.
        q=at(t,6.32,6.65) if phase=='hat' else 1
        hat_x=lerp(-.48,0,q);hat_z=lerp(-.48,0,q)
        complete_features(hat_z,hat_x)
        if phase=='hat':
            release=at(t,6.65,6.9167)
            raise_hat=at(t,6.32,6.6)
            lh=arm(lerp(hat_x-.26,l+.38,release),lerp(1.75+hat_z,.65,release))
            rh=arm(lerp(lerp(r-.36,hat_x+.26,raise_hat),r-.38,release),lerp(lerp(.9,1.75+hat_z,raise_hat),.65,release))
        else:lh=arm(l+.38,.65);rh=arm(r-.38,.65)
    wave=math.sin(math.pi*t)**2 if phase=='wave' else 0
    # After the story, three independent idle clips return to the exact neutral
    # start/end pose. The scheduler can select any without a visual jump.
    # Look: lean in to admire the snowman, then straighten, one at a time.
    # Hop: one bouncy celebratory jump followed by the other, snowman stays put.
    idleleft=math.sin(math.pi*min(1,t/.60))**2 if phase in ('look','hop') else 0
    idleright=math.sin(math.pi*max(0,(t-.40)/.60))**2 if phase in ('look','hop') else 0
    child(l,1,coat1,skin1,b+(.33*idleleft if phase=='look' else 0),0,wave,hand=lh,step=step if phase in ('base','middle','head') else 0,hop=.19*idleleft if phase=='hop' else 0)
    child(r,-1,coat2,skin2,b+(.33*idleright if phase=='look' else 0),0,wave,hand=rh,step=-step if phase in ('base','middle','head') else 0,hop=.19*idleright if phase=='hop' else 0)
    lighting((0,0,1.13),3.85,(0,-10,2.15))
    render('children-%03d'%i)
