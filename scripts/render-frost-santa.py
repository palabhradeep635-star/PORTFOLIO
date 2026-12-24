"""Render the same miniature, orthographic style used by the Christmas navbar.
blender -b -t 6 -P scripts/render-frost-santa.py -- /tmp/frost-santa
python scripts/pack-frost-santa.py /tmp/frost-santa public/frost
"""
from pathlib import Path
helpers=Path(__file__).with_name('render-frost.py').read_text()
exec(helpers.split('\nreset()\n',1)[0])
velvet=mat('Santa velvet',(.62,.023,.047),.72)
fur=mat('Warm white fur',(.99,.95,.88),.86)
skin=mat('Rosy skin',(.85,.46,.30),.78)
coal=mat('Coal eyes',(.025,.018,.018),.72)
leather=mat('Black boot leather',(.052,.035,.039),.55)
sleigh=mat('Cranberry lacquer',(.44,.025,.05),.32,.22)
sack=mat('Burlap gift sack',(.62,.41,.19),.88)
reindeer=mat('Warm chestnut',(.42,.20,.09),.85)
muzzle=mat('Light fawn',(.76,.42,.21),.82)
antler=mat('Cinnamon antlers',(.32,.15,.07),.72)
# A side-on sleigh with brass runners, Santa and a little reindeer. 3 poses, fixed camera.
for i in range(3):
    s=reset();s.render.resolution_x=420;s.render.resolution_y=240;s.cycles.samples=28;s.cycles.use_denoising=False
    # Sleigh body and runners.
    cube('Sleigh base',(-.94,0,.45),(1.64,.83,.31),sleigh,.14)
    cube('Sleigh seat',(-1.04,0,.76),(1.22,.71,.17),velvet,.07)
    ball('Curled back',(-1.63,0,.78),(.28,.45,.46),sleigh)
    for y in [-.46,.46]:
        rod('Runner',(-1.78,y,.14),(-.17,y,.14),.064,gold)
        rod('Runner upturn',(-.17,y,.14),(.15,y,.36),.064,gold)
        ball('Runner tip',(.15,y,.36),(.079,.079,.079),gold)
        rod('Sleigh support',(-1.43,y,.15),(-1.43,y,.40),.045,gold)
        rod('Sleigh support',(-.48,y,.15),(-.48,y,.40),.045,gold)
        rod('Sleigh rim',(-1.61,y,.67),(-.29,y,.67),.042,gold)
    # Santa, soft rounded velvety suit, belt, flowing beard, hat and wave.
    ball('Padded jacket',(-.92,0,1.21),(.33,.32,.42),velvet)
    ball('Black belt',(-.92,0,1.03),(.33,.332,.084),leather)
    cube('Gold buckle',(-.91,-.326,1.04),(.145,.055,.13),gold,.018)
    ball('Coat fur collar',(-.92,-.015,1.52),(.26,.28,.088),fur)
    for y in [-.14,.14]:
        ball('Boot',(-.43,y,.72),(.21,.13,.12),leather)
        rod('Leg',(-.87,y,.83),(-.49,y,.76),.115,velvet)
    head=(-.88,-.035,1.77)
    ball('Face',head,(.24,.213,.244),skin)
    ball('Full beard',(-.84,-.14,1.61),(.235,.205,.214),fur)
    ball('Moustache',(-.86,-.232,1.70),(.19,.067,.063),fur)
    ball('Button nose',(-.82,-.255,1.75),(.067,.056,.058),skin)
    for x in [-.963,-.797]:ball('Eye',(x,-.222,1.80),(.025,.020,.027),coal)
    ball('Fur hat brim',(-.88,-.022,1.93),(.257,.23,.075),fur)
    hat=cone('Soft pointed cap',(-.94,0,2.10),.25,.045,.36,velvet);hat.rotation_euler[1]=-.26
    ball('Pompom',(-1.03,0,2.29),(.082,.082,.082),fur)
    # Sack of gifts and one visible ribboned box.
    ball('Gift sack',(-1.51,.10,1.05),(.29,.23,.40),sack)
    ball('Tied sack tip',(-1.53,.08,1.40),(.12,.115,.105),sack)
    cube('Gift',(-1.53,-.16,.86),(.27,.23,.25),green,.04)
    cube('Gift ribbon',(-1.53,-.16,.89),(.065,.25,.28),gold,.01)
    # Gloved wave in a gentle 3-frame loop.
    t=[0.0,.75,1.0][i]
    shoulder=(-.73,-.18,1.42);hand=(-.44,-.23,1.55+.44*t)
    rod('Waving sleeve',shoulder,hand,.102,velvet)
    ball('Fur cuff',hand,(.103,.103,.10),fur)
    ball('Waving mitten',(hand[0]+.04,hand[1],hand[2]+.065),(.096,.078,.105),leather)
    # Harness and reindeer, a right-facing rounded body with bouncing hooves.
    body=(.94,.045,.91);ball('Reindeer body',body,(.49,.23,.28),reindeer)
    rod('Neck',(1.22,.05,.94),(1.42,.02,1.34),.153,reindeer)
    ball('Head',(1.54,.02,1.40),(.245,.16,.18),reindeer)
    ball('Muzzle',(1.70,-.012,1.34),(.18,.14,.104),muzzle)
    ball('Red nose',(1.825,-.025,1.35),(.072,.072,.072),velvet)
    ball('Eye',(1.56,-.133,1.445),(.028,.024,.028),coal)
    for y in [-.105,.12]:
        ear=ball('Ear',(1.43,y,1.56),(.08,.055,.14),reindeer);ear.rotation_euler[1]=-.38
        rod('Antler',(1.43,y,1.55),(1.36,y,1.85),.025,antler)
        rod('Antler branch',(1.38,y,1.71),(1.51,y,1.84),.019,antler)
        rod('Antler branch',(1.36,y,1.80),(1.26,y,1.89),.019,antler)
    for j,x in enumerate([.67,1.22]):
        for k,y in enumerate([-.13,.15]):
            offset=[-.17,.04,.17][i]*(-1 if (j+k)%2 else 1)
            knee=(x+offset*.40,y,.48);hoof=(x+offset,y,.18+abs(offset)*.25)
            rod('Upper leg',(x,y,.82),knee,.062,reindeer);rod('Lower leg',knee,hoof,.047,reindeer)
            ball('Hoof',hoof,(.082,.053,.061),leather)
    rod('Tail',(.51,.07,.90),(.36,.07,1.04),.075,reindeer)
    rod('Gold harness',(-.12,-.18,.69),(1.04,-.18,.96),.023,gold)
    ball('Harness bell',(1.13,-.205,1.02),(.07,.07,.07),gold)
    lighting((.00,0,1.18),4.45,(.20,-10,2.9))
    render('santa-%02d'%i)
