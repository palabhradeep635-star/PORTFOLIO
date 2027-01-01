"""Pack a shared crop for the 24-fps, 276-pose snowman story into one WebP."""
from PIL import Image
from pathlib import Path
import sys, math
source,target=map(Path,sys.argv[1:3]);target.mkdir(parents=True,exist_ok=True)
frames=[Image.open(source/f'children-{i:03}.png').convert('RGBA') for i in range(276)]
boxes=[im.getbbox() for im in frames]
box=(min(b[0] for b in boxes),min(b[1] for b in boxes),max(b[2] for b in boxes),max(b[3] for b in boxes))
for i,im in enumerate(frames):
    cropped=im.crop(box)
    cropped.thumbnail((128,82),Image.Resampling.LANCZOS)
    frames[i]=cropped
w,h=frames[0].size
columns=17
rows=math.ceil(len(frames)/columns)
atlas=Image.new('RGBA',(w*columns,h*rows))
for i,im in enumerate(frames):atlas.paste(im,((i%columns)*w,(i//columns)*h))
dest=target/'snowman-children-v4.webp'
atlas.save(dest,quality=76,method=4)
print('cell',w,h,'grid',columns,rows,'asset bytes',dest.stat().st_size)
