"""Pack 144 authored play poses with the same 128x76 screen cell as v4."""
from PIL import Image
from pathlib import Path
import sys
root,target=map(Path,sys.argv[1:3])
size=(128,76);cols=12;rows=12;count=144
old=Image.open(target/'snowman-children-v4.webp').convert('RGBA')
i=167;x=i%17*128;y=i//17*76
neutral=old.crop((x,y,x+128,y+76))
# Fixed projection/crop aligned against the v4 neutral pose; include the full ground.
box=(10,9,205,126)
atlas=Image.new('RGBA',(size[0]*cols,size[1]*rows))
for n in range(count):
 im=Image.open(root/f'play-{n:03}.png').convert('RGBA').crop(box).resize(size,Image.Resampling.LANCZOS)
 k=n%48
 # All action endpoints exactly match the constructive atlas neutral pose.
 if k in (0,47):im=neutral.copy()
 elif k in (1,46):im=Image.blend(neutral,im,.5)
 elif k in (2,45):im=Image.blend(neutral,im,.8)
 atlas.paste(im,(n%cols*128,n//cols*76))
dest=target/'snowman-children-play.webp';atlas.save(dest,quality=80,method=4)
print(atlas.size,dest.stat().st_size)
