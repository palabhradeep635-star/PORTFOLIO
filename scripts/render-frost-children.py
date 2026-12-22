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
coal=mat('Coal eyes',(.026,.022,.02),.7)
carrot=mat('Carrot',(.95,.26,.04),.65)
hatmat=mat('Burgundy felt hat',(.29,.047,.052),.83)
twig=mat('Cinnamon twigs',(.24,.10,.046),.8)
def mix(a,b,t):return a+(b-a)*t
def ease(t):return t*t*(3-2*t)
def child(x,angle,coat,skin,bend,reach,wave=0):
    # Rounded little winter clothes, physical feet, mittened arms, beanies.
    # Face camera slightly, but lean the head and hands toward the snowman.
    sx=1 if angle>0 else -1
    y=-.11
    upper=(x+sx*bend*.14,y,.78-bend*.12)
    head=(x+sx*bend*.22,y-.01,1.30-bend*.19)
    for foot in [-.14,.14]:
        ball('Boot',(x+foot,y-.04,.115),(.133,.20,.12),boot)
        rod('Trouser leg',(x+foot,y,.19),(x+foot*.72,y,.48),.109,navy)
    ball('Padded coat',upper,(.30,.22,.39),coat)
    for z in [.57,.73]:
        ball('Coat button',(upper[0],y-.222,z-bend*.09),(.028,.021,.028),knit)
    ball('Scarf collar',(head[0],y,head[2]-.31),(.28,.235,.088),knit)
    cube('Scarf tail',(head[0]-sx*.15,y-.20,head[2]-.46),(.093,.05,.26),knit,.035)
    ball('Round face',head,(.247,.223,.256),skin)
    ball('Nose',(head[0]+sx*.035,y-.217,head[2]-.028),(.045,.049,.045),skin)
    for eye in [-.084,.084]:
        ball('Eye',(head[0]+eye+sx*.019,y-.205,head[2]+.025),(.024,.020,.028),coal)
    ball('Beanie',(head[0],y+.015,head[2]+.14),(.263,.24,.185),coat)
    ball('Beanie cuff',(head[0],y-.006,head[2]+.061),(.264,.236,.076),knit)
    ball('Pom',(head[0],y+.016,head[2]+.325),(.081,.081,.081),knit)
    # Near arm makes the actual rolling/stacking gesture, far arm balances or waves.
    start=(upper[0]+sx*.19,y-.06,upper[2]+.16)
    end=(x+sx*(.35+reach*.19),y-.17,.49+reach*.88)
    rod('Mitten arm',start,end,.093,coat)
    ball('Mitten',end,(.11,.098,.11),knit)
    other=(upper[0]-sx*.19,y-.015,upper[2]+.145)
    end2=(x-sx*.34,y-.08,.53+wave*.85)
    rod('Other arm',other,end2,.088,coat);ball('Other mitten',end2,(.10,.093,.10),knit)
def snowball(x,z,r):
    ball('Rolled snowball',(x,.13,z),(r,r*.91,r),snow)
def complete_features():
    # Warm scarf, jaunty top hat, button eyes and carrot nose.
    ball('Scarf band',(0,.10,1.27),(.315,.285,.085),red)
    cube('Scarf end',(.17,-.14,1.09),(.12,.07,.32),red,.04)
    for x in [-.10,.10]:ball('Coal eye',(x,-.145,1.52),(.035,.035,.035),coal)
    nose=cone('Carrot nose',(0,-.23,1.465),.056,.006,.23,carrot);nose.rotation_euler[0]=math.pi/2
    for z in [.65,.94,1.11]:ball('Coal button',(0,-.25,z),(.037,.026,.037),coal)
    cyl('Hat brim',(0,.13,1.75),.315,.075,hatmat)
    cyl('Hat crown',(0,.13,1.89),.216,.25,hatmat)
    cyl('Hat ribbon',(0,.13,1.79),.222,.07,red)
    for sx in [-1,1]:
        rod('Twig arm',(sx*.31,.12,1.03),(sx*.58,.11,1.25),.025,twig)
        rod('Twig finger',(sx*.48,.11,1.17),(sx*.49,.11,1.34),.018,twig)

# Six frames each for rolling the base, stacking the middle, placing the head;
# then four celebration poses. Same camera and transparent ground throughout.
for i in range(22):
    s=reset();s.render.resolution_x=320;s.render.resolution_y=176;s.cycles.samples=36;s.cycles.use_denoising=False
    if i<6:
        t=ease(i/5)
        snowball(mix(-.46,0,t),.43,.43)
        child(mix(-1.27,-.85,t),1,coat1,skin1,.9,0)
        child(1.18,-1,coat2,skin2,.28,.12)
        snowball(.85,.20,.17)
    elif i<12:
        t=ease((i-6)/5)
        snowball(0,.43,.43)
        snowball(mix(.60,0,t),mix(.36,1.02,t),.35)
        child(-.96,1,coat1,skin1,.12,.18)
        child(mix(1.06,.76,t),-1,coat2,skin2,.7*(1-t),t*.65)
    elif i<18:
        t=ease((i-12)/5)
        snowball(0,.43,.43);snowball(0,1.02,.35)
        snowball(mix(-.56,0,t),mix(.83,1.49,t),.26)
        child(mix(-.95,-.72,t),1,coat1,skin1,.22*(1-t),.38+t*.62)
        child(.94,-1,coat2,skin2,.14,.36)
    else:
        t=(i-18)/3
        snowball(0,.43,.43);snowball(0,1.02,.35);snowball(0,1.49,.26);complete_features()
        child(-1,1,coat1,skin1,0,.18,math.sin(t*math.pi)**2)
        child(1,-1,coat2,skin2,0,.17,math.sin(t*math.pi)**2)
    lighting((0,0,1.04),3.70,(0,-10,2.65))
    render('children-%02d'%i)
