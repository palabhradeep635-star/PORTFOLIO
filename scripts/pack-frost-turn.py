"""Pack the original tractor's grounded 180-degree turn and four left-drive tread frames."""
from PIL import Image
from pathlib import Path
import json,sys
source,target,manifest=map(Path,sys.argv[1:4])
frames=[Image.open(source/f'turn-{i:02d}.png').convert('RGBA') for i in range(22)]
points=json.loads((source/'turn-projection.json').read_text())
bounds=[f.getchannel('A').point(lambda a:255 if a>9 else 0).getbbox() for f in frames]
base=bounds[0];bw=base[2]-base[0];bh=base[3]-base[1];cx=(base[0]+base[2])/2;by=base[3]
dy=[by-b[3] if i<=18 else by-bounds[18][3] for i,b in enumerate(bounds)]
crop=(min(b[0] for b in bounds)-2,min(b[1]+s for b,s in zip(bounds,dy))-2,
      max(b[2] for b in bounds)+2,max(b[3]+s for b,s in zip(bounds,dy))+2)
rw=crop[2]-crop[0];rh=crop[3]-crop[1];scale=144/bw;cw=round(rw*scale);ch=round(rh*scale)
cols=6;rows=4;atlas=Image.new('RGBA',(cw*cols,ch*rows));normalized=[]
for i,(frame,shift,pts) in enumerate(zip(frames,dy,points)):
    tile=Image.new('RGBA',(rw,rh));tile.paste(frame,(-crop[0],shift-crop[1]))
    atlas.paste(tile.resize((cw,ch),Image.Resampling.LANCZOS),((i%cols)*cw,(i//cols)*ch))
    normalized.append({k:[round((q[0]-cx)/bw,5),round((q[1]+shift-by)/bh,5)] for k,q in pts.items()})
data={'columns':cols,'cellWidth':cw,'cellHeight':ch,'frames':len(frames),'xOffset':round((crop[0]-cx)/bw,5),
      'yOffset':round((crop[1]-by)/bh,5),'widthFactor':round(rw/bw,5),'heightFactor':round(rh/bh,5),'poses':normalized}
target.mkdir(parents=True,exist_ok=True);atlas.save(target/'tractor-turn-atlas.webp',quality=84,method=4)
manifest.write_text('// Original Blender tractor, grounded half-turn and left-drive frames.\nexport const TRACTOR_TURN_ATLAS = '+json.dumps(data,separators=(',',':'))+' as const;\n')
print(f'{atlas.width}×{atlas.height}, {len(frames)} aligned frames, {(target/"tractor-turn-atlas.webp").stat().st_size:,} bytes')
