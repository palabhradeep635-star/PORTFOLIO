"""Build 648 native 720p scroll frames from the 36s author-supplied master.
Video only: original audio is not copied into the website.
Usage: python scripts/pack-engineering-frames.py /path/to/Engineering-Journey.mp4 public/engineering/frames-v3
"""
from pathlib import Path
import subprocess, sys
from PIL import Image
from concurrent.futures import ThreadPoolExecutor
source, out = Path(sys.argv[1]), Path(sys.argv[2]); out.mkdir(parents=True, exist_ok=True)
W,H,COLS,ROWS,COUNT=1280,720,3,4,648
PER=COLS*ROWS
p=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-i',str(source),'-map','0:v:0','-vf','fps=18,scale=1280:720:flags=lanczos','-frames:v',str(COUNT),'-pix_fmt','rgb24','-f','rawvideo','pipe:1'],stdout=subprocess.PIPE)
def write(i, atlas):
    dst=out/f'atlas-{i:02d}.webp'; atlas.save(dst,'WEBP',quality=78,method=3); return dst.stat().st_size
sizes=[]; futures=[]
with ThreadPoolExecutor(max_workers=4) as executor:
    for n in range(COUNT):
        frame=p.stdout.read(W*H*3)
        if len(frame)!=W*H*3: raise RuntimeError(f'missing frame {n}: {len(frame)} bytes')
        offset=n%PER
        if offset==0: atlas=Image.new('RGB',(W*COLS,H*ROWS))
        atlas.paste(Image.frombytes('RGB',(W,H),frame),((offset%COLS)*W,(offset//COLS)*H))
        if offset==PER-1:
            futures.append(executor.submit(write,n//PER,atlas))
            if len(futures)>=6: sizes.append(futures.pop(0).result())
    sizes.extend(f.result() for f in futures)
assert p.wait()==0 and len(sizes)==COUNT//PER
print(f'{len(sizes)} atlases, {COUNT} frames, {W}×{H}; total {sum(sizes)} bytes; maximum {max(sizes)} bytes')
