"""Pack fixed-bound transparent sprite frames; preserves the shared ground contact."""
from PIL import Image
from pathlib import Path
import sys
source,target=map(Path,sys.argv[1:3]);target.mkdir(parents=True,exist_ok=True)
frames=[Image.open(source/f'children-{i:02}.png').convert('RGBA') for i in range(22)]
boxes=[im.getbbox() for im in frames]
box=(min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes))
# 4×6 atlas: one fetch, stable cell dimensions, no per-frame texture decode.
for i,im in enumerate(frames):
    cropped=im.crop(box); cropped.thumbnail((160,100),Image.Resampling.LANCZOS); frames[i]=cropped
w,h=frames[0].size
atlas=Image.new('RGBA',(w*4,h*6))
for i,im in enumerate(frames):atlas.paste(im,((i%4)*w,(i//4)*h))
atlas.save(target/'snowman-children.webp',quality=84,method=6)
print('cell',w,h,'asset bytes',(target/'snowman-children.webp').stat().st_size)
