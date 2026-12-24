"""Pack the three shared-bound frames into one lightweight WebP sprite atlas."""
from PIL import Image
from pathlib import Path
import sys
source,target=map(Path,sys.argv[1:3]);target.mkdir(parents=True,exist_ok=True)
frames=[Image.open(source/f'santa-{i:02}.png').convert('RGBA') for i in range(3)]
boxes=[im.getbbox() for im in frames]
box=(min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes))
frames=[im.crop(box) for im in frames]
for im in frames: im.thumbnail((180,112),Image.Resampling.LANCZOS)
w,h=frames[0].size
atlas=Image.new('RGBA',(w*3,h))
for i,im in enumerate(frames): atlas.paste(im,(i*w,0))
atlas.save(target/'santa-sleigh.webp',quality=86,method=6)
print('cell',w,h,'bytes',(target/'santa-sleigh.webp').stat().st_size)
