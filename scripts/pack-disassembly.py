"""Pass one approved 16:9 clip. Copy the printed frame count into engineeringMedia.ts after review."""
import sys
import subprocess
from pathlib import Path
from tempfile import TemporaryDirectory
from PIL import Image

source = Path(sys.argv[1]).resolve(strict=True)
out = Path(sys.argv[2] if len(sys.argv)>2 else 'public/engineering/disassembly')
out.parent.mkdir(parents=True,exist_ok=True)
if out.exists():
    raise FileExistsError(out)
with TemporaryDirectory(dir=out.parent) as scratch:
    pack = Path(scratch)/'pack'
    subprocess.run(['ffmpeg','-v','error','-xerror','-i',str(source),'-map','0:v:0',
                    '-vf','fps=18','-an',scratch+'/%06d.png'],check=True)
    frames = sorted(Path(scratch).glob('*.png'))
    if len(frames)<2:
        raise ValueError('Clip too short')
    with Image.open(frames[0]) as first:
        if first.width<1280 or abs(first.width/first.height-16/9)>.01:
            raise ValueError('Review framing first. Expected 16:9 at 720p or higher.')
        full_hd = first.width >= 1920 and first.height >= 1080
    tiers = [(3,1280,720,3,12),(2,864,486,4,12),(1,432,244,6,24)]
    if full_hd:
        tiers.append((4,1920,1080,2,4))
    for tier,w,h,cols,size in tiers:
        folder=pack/f'frames-v{tier}'
        folder.mkdir(parents=True)
        for start in range(0,len(frames),size):
            sheet=Image.new('RGB',(w*cols,h*(size//cols)))
            for i,path in enumerate(frames[start:start+size]):
                with Image.open(path) as original:
                    tile=original.convert('RGB').resize((w,h),Image.Resampling.LANCZOS)
                sheet.paste(tile,(i%cols*w,i//cols*h))
                if tier==3 and path in (frames[0],frames[-1]):
                    tile.save(pack/f'shot-{int(path==frames[-1])}.webp',quality=92)
            sheet.save(folder/f'atlas-{start//size:02d}.webp',quality=86,method=4)
    pack.rename(out)
    print('frameCount =',len(frames), 'fullHD =', str(full_hd).lower())
