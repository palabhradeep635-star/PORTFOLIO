"""Crop shared sprite bounds and create small transparent WebP assets.
Usage: python scripts/pack-frost.py /tmp/frost-render public/frost
Requires Pillow.
"""
from PIL import Image
from pathlib import Path
import sys
source, target = map(Path,sys.argv[1:3])
target.mkdir(parents=True,exist_ok=True)
frames=[Image.open(source/f'tractor-{i}.png').convert('RGBA') for i in range(4)]
bounds=[frame.getbbox() for frame in frames]
box=(min(b[0] for b in bounds),min(b[1] for b in bounds),max(b[2] for b in bounds),max(b[3] for b in bounds))
for i, frame in enumerate(frames):
    frame=frame.crop(box)
    frame.thumbnail((320,260),Image.Resampling.LANCZOS)
    frame.save(target/f'tractor-ground-{i}.webp',quality=90,method=6)
for name in ['tree','gifts']:
    frame=Image.open(source/f'{name}.png').convert('RGBA')
    frame=frame.crop(frame.getbbox())
    frame.thumbnail((300,300),Image.Resampling.LANCZOS)
    frame.save(target/f'{name}.webp',quality=90,method=6)
