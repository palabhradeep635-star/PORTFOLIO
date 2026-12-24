"""Pack grounded, original-model articulated unload frames and projected attachment points.
Usage: python scripts/pack-frost-dump.py /tmp/frost-dump-render public/frost src/components/tractorDumpAtlas.ts
The atlas preserves the forward sprite's scale and anchor across every yaw/tip pose.
"""
from PIL import Image
from pathlib import Path
import json,sys
source,target,manifest = map(Path,sys.argv[1:4])
frames=[Image.open(source/f'dump-{i:02d}.png').convert('RGBA') for i in range(21)]
points=json.loads((source/'dump-projection.json').read_text())
bounds=[frame.getchannel('A').point(lambda a:255 if a>9 else 0).getbbox() for frame in frames]
base=bounds[0]; basew=base[2]-base[0];baseh=base[3]-base[1]
cx=(base[0]+base[2])/2;by=base[3]
# Ground contact remains pixel-aligned across all poses. Camera yaw is physically
# modeled; only the projection of the nearest tire can change by a few pixels.
# After yaw finishes the wheel contact is unchanged; the hinged blade may
# extend lower as it tips, but must NEVER lift the wheel baseline with it.
dy=[by-b[3] if i<=10 else by-bounds[10][3] for i,b in enumerate(bounds)]
crop=(min(b[0] for b in bounds)-2,min(b[1]+shift for b,shift in zip(bounds,dy))-2,
      max(b[2] for b in bounds)+2,max(b[3]+shift for b,shift in zip(bounds,dy))+2)
raww=crop[2]-crop[0];rawh=crop[3]-crop[1]
scale=160/basew; cw=round(raww*scale);ch=round(rawh*scale)
cols=7;rows=3;atlas=Image.new('RGBA',(cw*cols,ch*rows))
normalized=[]
for i,(frame,shift,pts) in enumerate(zip(frames,dy,points)):
    tile=Image.new('RGBA',(raww,rawh))
    tile.paste(frame,(-crop[0],shift-crop[1]))
    tile=tile.resize((cw,ch),Image.Resampling.LANCZOS)
    atlas.paste(tile,((i%cols)*cw,(i//cols)*ch))
    normalized.append({k:[round((q[0]-cx)/basew,5),round((q[1]+shift-by)/baseh,5)] for k,q in pts.items()})
data={'columns':cols,'cellWidth':cw,'cellHeight':ch,'frames':len(frames),
      'xOffset':round((crop[0]-cx)/basew,5),'yOffset':round((crop[1]-by)/baseh,5),
      'widthFactor':round(raww/basew,5),'heightFactor':round(rawh/baseh,5),'poses':normalized}
target.mkdir(parents=True,exist_ok=True)
atlas.save(target/'tractor-dump-atlas.webp',quality=87,method=4)
manifest.write_text('// Generated from the original Blender tractor by scripts/pack-frost-dump.py.\nexport const TRACTOR_DUMP_ATLAS = '+json.dumps(data,separators=(',',':'))+' as const;\n')
print(f'{atlas.width}×{atlas.height}, {len(frames)} aligned frames, {(target/"tractor-dump-atlas.webp").stat().st_size:,} bytes')
