"""Pack 192 fixed-ground preparation poses into a single transparent WebP."""
from PIL import Image
from pathlib import Path
import sys
source,target=map(Path,sys.argv[1:3]);frames=[Image.open(source/f'prep-{i:03}.png').convert('RGBA') for i in range(192)]
boxes=[im.getbbox() for im in frames]
box=(min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes))
# Respect original scene proportions and keep identical crop for every frame.
w=150;h=round((box[3]-box[1])*w/(box[2]-box[0]))
frames=[im.crop(box).resize((w,h),Image.Resampling.LANCZOS) for im in frames]
neutral=frames[0].copy();cols=16;rows=12
atlas=Image.new('RGBA',(w*cols,h*rows))
for i,im in enumerate(frames):
 k=i%48
 if k in (0,47):im=neutral
 elif k in (1,46):im=Image.blend(neutral,im,.55)
 elif k in (2,45):im=Image.blend(neutral,im,.82)
 atlas.paste(im,((i%cols)*w,(i//cols)*h))
dest=target/'winter-preparation-crew.webp';atlas.save(dest,quality=78,method=4)
print('cell',w,h,'crop',box,'atlas',atlas.size,'bytes',dest.stat().st_size)
