"""Original miniature Christmas assets, rendered offline with Blender 4.3.
Run: blender -b -t 8 -P scripts/render-frost.py -- /tmp/frost-render
"""
import bpy, math, random, sys
from mathutils import Vector
from bpy_extras.object_utils import world_to_camera_view
import json
from pathlib import Path
from math import sin, cos, pi
OUT=Path(sys.argv[sys.argv.index('--')+1]); OUT.mkdir(parents=True,exist_ok=True)
random.seed(24)
def mat(name, color, rough=.4, metallic=0, emit=0):
    m=bpy.data.materials.new(name); m.diffuse_color=(*color,1); m.use_nodes=True
    p=m.node_tree.nodes.get('Principled BSDF');p.inputs['Base Color'].default_value=(*color,1);p.inputs['Roughness'].default_value=rough;p.inputs['Metallic'].default_value=metallic
    if emit: p.inputs['Emission Color'].default_value=(*color,1);p.inputs['Emission Strength'].default_value=emit
    return m
def assign(o,m): o.data.materials.append(m);return o
def smooth(o):
    for f in o.data.polygons:f.use_smooth=True
    return o
def cube(n,loc,dim,m,bevel=.08):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc);o=bpy.context.object;o.name=n;o.dimensions=dim;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    b=o.modifiers.new('Soft molded edges','BEVEL');b.width=bevel;b.segments=4;o.modifiers.new('Normals','WEIGHTED_NORMAL');return assign(o,m)
def ball(n,loc,scale,m):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=12,location=loc);o=bpy.context.object;o.name=n;o.scale=scale;return assign(smooth(o),m)
def cyl(n,loc,r,dep,m,rot=(0,0,0)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=48,radius=r,depth=dep,location=loc,rotation=rot);o=bpy.context.object;o.name=n;b=o.modifiers.new('Rounded lip','BEVEL');b.width=min(.035,dep*.3);b.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL');return assign(smooth(o),m)
def rod(n,a,b,r,m):
    a,b=Vector(a),Vector(b);o=cyl(n,(a+b)/2,r,(b-a).length,m);o.rotation_euler=(b-a).to_track_quat('Z','Y').to_euler();return o
def cone(n,loc,r1,r2,depth,m):
    bpy.ops.mesh.primitive_cone_add(vertices=48,radius1=r1,radius2=r2,depth=depth,location=loc);o=bpy.context.object;o.name=n;b=o.modifiers.new('Soft needles','BEVEL');b.width=.09;b.segments=4;return assign(smooth(o),m)
def reset():
    bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
    s=bpy.context.scene;s.render.engine='CYCLES';s.cycles.samples=48;s.cycles.use_denoising=False;s.render.resolution_x=480;s.render.resolution_y=480;s.render.resolution_percentage=100;s.render.film_transparent=True;s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA'
    s.world.color=(.32,.32,.32);s.view_settings.view_transform='AgX'
    return s
def lighting(target,scale,pos):
    s=bpy.context.scene
    bpy.ops.object.camera_add(location=pos);cam=bpy.context.object;cam.rotation_euler=(Vector(target)-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=scale;s.camera=cam
    for loc,power,color,size in [((-4,-5,7),950,(1,.78,.55),5),((4,-2,5),650,(.64,.82,1),4),((1,5,6),1100,(1,.68,.42),3)]:
        bpy.ops.object.light_add(type='AREA',location=loc);o=bpy.context.object;o.data.energy=power;o.data.color=color;o.data.shape='DISK';o.data.size=size;o.rotation_euler=(Vector(target)-o.location).to_track_quat('-Z','Y').to_euler()
def render(name):
    bpy.context.scene.render.filepath=str(OUT/(name+'.png'));bpy.ops.render.render(write_still=True)
orange=mat('Honey orange enamel',(.86,.25,.045),.29,.15);cream=mat('Vanilla',(.91,.82,.59),.45);rubber=mat('Tire rubber',(.028,.033,.044),.8);tread=mat('Raised tread',(.045,.053,.064),.7);steel=mat('Snowplough steel',(.37,.48,.54),.27,.72);dark=mat('Chassis',(.055,.073,.08),.55,.35);glass=mat('Blue tinted cab',(.095,.28,.34),.19,.35);light=mat('Warm headlights',(1,.71,.24),.3,0,2.5);red=mat('Red felt',(.55,.027,.03),.8);snow=mat('Snow',(.91,.96,1),.78);gold=mat('Champagne gold',(.83,.52,.15),.28,.5);green=mat('Pine velvet',(.055,.25,.14),.75);green2=mat('Pine tips',(.10,.36,.20),.7);cranberry=mat('Cranberry',(.46,.035,.07),.48);blue=mat('Night blue',(.065,.18,.29),.46)
reset()
cube('Chassis',(0,0,.63),(2.05,.89,.38),dark,.12)
cube('Hood',(.61,0,1.02),(1.08,.88,.63),orange,.24)
cube('Cab',(-.49,0,1.44),(.91,.94,1.04),orange,.16)
cube('Roof',(-.49,0,2.01),(1.05,1.06,.19),cream,.10)
cube('Side glazing',(-.49,-.481,1.57),(.64,.055,.55),glass,.075)
cube('Back glazing',(-.965,0,1.58),(.055,.68,.52),glass,.075)
cube('Windshield',(-.01,0,1.58),(.06,.73,.55),glass,.075)
cube('Cab sill',(-.48,-.51,1.21),(.69,.08,.08),cream,.025)
cube('Door handle',(-.28,-.528,1.33),(.16,.065,.05),gold,.02)
cube('Step',(-.44,-.63,.71),(.49,.30,.09),steel,.04)
cube('Front grille',(1.145,0,1.01),(.07,.60,.38),dark,.07)
for i in range(6):cube('Grille slat',(1.19,0,.86+i*.055),(.035,.48,.022),steel,.009)
for y in [-.38,.38]:ball('Headlight',(1.15,y,1.22),(.11,.105,.11),light)
cyl('Exhaust',(.38,.40,1.55),.072,.54,dark);cyl('Exhaust cap',(.38,.40,1.84),.11,.06,steel)
# Santa hat on the cab: curved plush cone with pompom
ball('Felt brim',(-.60,0,2.13),(.31,.29,.10),snow)
hat=cone('Santa cap',(-.60,0,2.34),.27,.055,.44,red);hat.rotation_euler[1]=-.25
ball('Pompom',(-.73,0,2.58),(.12,.12,.12),snow)
# shovel frame and plough, wide rounded cutting edge
for y in [-.31,.31]:
    rod('Lift arm',(1.0,y,.58),(1.66,y,.53),.105,dark);rod('Hydraulic piston',(1.02,y,.84),(1.72,y,.59),.055,steel)
blade=cube('Plough blade',(1.83,0,.43),(.21,1.45,.61),steel,.13);blade.rotation_euler[1]=-.21
cube('Rubber cutting edge',(1.90,0,.14),(.20,1.49,.10),dark,.04)
for y in [-.60,.60]:ball('Blade bolt',(1.94,y,.51),(.06,.055,.055),gold)
# Wheels with independent tread rotation around their axle
wheels=[]
for x,r in [(-.67,.57),(.82,.34)]:
    for y in [-.55,.55]:
        z=r+.04; parent=bpy.data.objects.new('Wheel axle',None);bpy.context.collection.objects.link(parent);parent.location=(x,y,z);bpy.context.view_layer.update()
        parts=[cyl('Tire',(x,y,z),r,.36 if r>.5 else .28,rubber,(pi/2,0,0))]
        oy=y+(-1 if y<0 else 1)*(.19 if r>.5 else .15)
        parts+=[cyl('Inset rim',(x,oy,z),r*.61,.045,cream,(pi/2,0,0)),cyl('Hub',(x,oy+(-.035 if y<0 else .035),z),r*.27,.06,orange,(pi/2,0,0))]
        for i in range(14):
            a=2*pi*i/14;o=cube('Tread',(x+sin(a)*r*.97,y,z+cos(a)*r*.97),(.15 if r>.5 else .10,.38 if r>.5 else .30,.07),tread,.022);o.rotation_euler[1]=a;parts.append(o)
        for i in range(5):
            a=2*pi*i/5;parts.append(ball('Rim bolt',(x+sin(a)*r*.38,oy-.035 if y<0 else oy+.035,z+cos(a)*r*.38),(.032,.025,.032),steel))
        for o in parts:o.parent=parent;o.matrix_parent_inverse=parent.matrix_world.inverted()
        wheels.append((parent,r))
# Optional unload atlas: same exact model, orthographic camera and light rig.
# Use separate rigid chassis yaw and real linkage pivot; wheels remain on z=0.
if '--dump-atlas' in sys.argv or '--turn-atlas' in sys.argv:
    turning='--turn-atlas' in sys.argv
    scene=bpy.context.scene
    if turning:
        # The original forward shot never exposed the opposite cab wall.
        # Match its actual window, sill and step for the 180-degree return pose.
        cube('Far side glazing',(-.49,.481,1.57),(.64,.055,.55),glass,.075)
        cube('Far cab sill',(-.48,.51,1.21),(.69,.08,.08),cream,.025)
        cube('Far door handle',(-.28,.528,1.33),(.16,.065,.05),gold,.02)
        cube('Far step',(-.44,.63,.71),(.49,.30,.09),steel,.04)
    bucket=bpy.data.objects.new('Blade hinge',None);bpy.context.collection.objects.link(bucket)
    bucket.location=(1.65,0,.59);bpy.context.view_layer.update()
    for o in list(scene.objects):
        if o.name.startswith(('Plough blade','Rubber cutting edge','Blade bolt')):
            o.parent=bucket;o.matrix_parent_inverse=bucket.matrix_world.inverted()
    root=bpy.data.objects.new('Grounded chassis yaw',None);bpy.context.collection.objects.link(root)
    bpy.context.view_layer.update()
    for o in list(scene.objects):
        if o!=root and not o.parent:
            o.parent=root;o.matrix_parent_inverse=root.matrix_world.inverted()
    lighting((.30,0,1.28),5.4 if turning else 4.25,(1.15,-10,2.12))
    resolution=300 if turning else 360
    scene.render.resolution_x=resolution;scene.render.resolution_y=resolution
    scene.cycles.samples=24 if turning else 32;scene.cycles.use_denoising=False
    poses=([(i/18,0) for i in range(19)]+[(1,0)]*3) if turning else [(i/10,0) for i in range(11)]+[(1,i/10) for i in range(1,11)]
    metadata=[]
    def point(p):
        a=world_to_camera_view(scene,scene.camera,p)
        return [a.x*resolution,(1-a.y)*resolution]
    for i,(yaw,tip) in enumerate(poses):
        root.rotation_euler.z=-yaw*math.radians(180 if turning else 38)
        bucket.rotation_euler.y=tip*math.radians(43)
        if turning:
            # Steering and tire roll stay in the ground plane; after the half-turn
            # use three actual left-facing tread positions for the return drive.
            for o,r in wheels:o.rotation_euler[1]=max(0,i-18)*(2*pi/14)/4*(.57/r)
        bpy.context.view_layer.update()
        metadata.append({
            'front':point(bucket.matrix_world @ Vector((1.94-1.65,-.38,.18-.59))),
            'roofLeft':point(root.matrix_world @ Vector((-1.00,-.49,2.11))),
            'roofRight':point(root.matrix_world @ Vector((.02,-.49,2.11)))
        })
        if turning:
            corners=[point(root.matrix_world @ Vector((x,y,2.11))) for x in (-1.0,.02) for y in (-.49,.49)]
            metadata[-1]['roofLeft']=min(corners,key=lambda p:p[0])
            metadata[-1]['roofRight']=max(corners,key=lambda p:p[0])
            metadata[-1]['front']=point(bucket.matrix_world @ Vector((1.94-1.65,0,.18-.59)))
        render(f'{"turn" if turning else "dump"}-{i:02d}')
    (OUT/('turn-projection.json' if turning else 'dump-projection.json')).write_text(json.dumps(metadata))
    sys.exit(0)
lighting((.30,0,1.28),4.25,(1.15,-10,2.12))
for i in range(4):
    for o,r in wheels:o.rotation_euler[1]=i*(2*pi/14)/4*(.57/r)
    render('tractor-'+str(i))
# Puffy layered pine with scalloped snow caps, baubles and star
reset()
cyl('Trunk',(0,0,.23),.17,.46,dark)
for k,(z,r,depth) in enumerate([(.62,.84,.94),(1.12,.68,.95),(1.62,.48,.95),(2.06,.31,.73)]):
    cone('Pine tier',(0,0,z),r,.055,depth,green if k%2==0 else green2)
    for j in range(12):
        a=j*2*pi/12+k*.43
        ball('Fluffy branch tip',(cos(a)*r*.74,sin(a)*r*.74,z-depth*.33),(r*.34,r*.34,.18),green2 if k%2==0 else green)
        ball('Snow cap',(cos(a)*r*.65,sin(a)*r*.65,z-depth*.20),(r*.30,r*.30,.105),snow)
        if j%2==0:
            rr=r*.88;ball('Bauble',(cos(a)*rr,sin(a)*rr,z-depth*.18),(.065,.065,.065),[gold,cranberry,light][(j//2+k)%3])
    cone('Snowy top',(0,0,z+depth*.20),r*.58,.035,depth*.56,snow)
# star, extruded points facing camera
verts=[]
for y in [-.055,.055]:
    for j in range(10):
        a=pi/2+j*pi/5;r=.22 if j%2==0 else .095;verts.append((cos(a)*r,y,2.61+sin(a)*r))
faces=[tuple(range(9,-1,-1)),tuple(range(10,20))]+[(j,(j+1)%10,(j+1)%10+10,j+10) for j in range(10)]
me=bpy.data.meshes.new('Star');me.from_pydata(verts,[],faces);o=bpy.data.objects.new('Star',me);bpy.context.collection.objects.link(o);assign(o,gold);b=o.modifiers.new('Soft star','BEVEL');b.width=.025;b.segments=3;o.modifiers.new('Normals','WEIGHTED_NORMAL')
lighting((0,0,1.39),3.2,(3,-8,4.3));render('tree')
# presents: soft cubes and oversized tied ribbons
reset()
def present(x,y,w,h,base,ribbon,angle=0):
    root=bpy.data.objects.new('Gift',None);bpy.context.collection.objects.link(root);root.location=(x,y,0);bpy.context.view_layer.update()
    parts=[cube('Box',(x,y,h/2),(w,w*.87,h),base,.07),cube('Lid',(x,y,h-.035),(w*1.06,w*.92,.14),base,.045),cube('Vertical ribbon',(x,y,h/2),(w*.19,w*.90,h+.015),ribbon,.018),cube('Cross ribbon',(x,y,h/2),(w*1.015,w*.17,h+.03),ribbon,.018)]
    for side in [-1,1]:
        o=ball('Bow loop',(x+side*w*.19,y,h+.11),(w*.24,.105,.08),ribbon);o.rotation_euler[1]=side*.40;parts.append(o)
    parts.append(ball('Knot',(x,y,h+.115),(.085,.085,.07),ribbon))
    for side in [-1,1]:
        o=cube('Ribbon tail',(x+side*w*.11,y-.17,h+.025),(.11,.31,.036),ribbon,.02);o.rotation_euler[2]=side*.45;parts.append(o)
    for o in parts:o.parent=root;o.matrix_parent_inverse=root.matrix_world.inverted()
    root.rotation_euler[2]=angle
present(-.43,.17,.78,.72,cranberry,gold,-.13);present(.42,.13,.67,.54,green,cream,.19);present(.03,-.45,.49,.39,blue,gold,-.2)
lighting((0,0,.47),2.2,(3,-7,4));render('gifts')
