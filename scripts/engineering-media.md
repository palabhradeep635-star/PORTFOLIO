# Engineering Journey media

The three stills in public/engineering/source are Chromium captures of syntax-highlighted excerpts. The desktop versions are 1800 and 900 pixels wide. The portrait versions wrap the same lines for narrow screens.

- 0 uses [model.py lines 1–10](https://github.com/palabhradeep635-star/PLANT-DISEASE---AI-PROJECT/blob/63aed68d2525c3330ed8b7aca63977c25ed5503b/model.py#L1-L10)
- 1 uses [app.py lines 96–108](https://github.com/palabhradeep635-star/PLANT-DISEASE---AI-PROJECT/blob/63aed68d2525c3330ed8b7aca63977c25ed5503b/app.py#L96-L108)
- 2 uses server.ts lines 572–584 at 05ada31

## Hardware

Keep frameCount at zero until approved footage is available. Run `python scripts/pack-disassembly.py /path/to/approved.mp4` from the repository root with FFmpeg and Pillow installed. Use a trimmed 16:9 clip starting closed and ending open. The script refuses to replace an existing pack. Review both posters and the three atlas tiers, then set frameCount in src/components/engineeringMedia.ts to the printed value. Reassembly uses the same frames in reverse. The legacy journey.mp4 and frames-v1 through frames-v3 at the engineering root contain the earlier illustrative render.

For 1080p or larger inputs the packer also produces four-frame 1080p atlases. Set fullHD in engineeringMedia.ts to the printed value alongside frameCount. Both values remain disabled until review. The high tier is reserved for large displays with a fine pointer and sufficient memory and bandwidth. A missing atlas drops playback to the next tier.

Review the original at full size and scrub both directions before activation. Check fastener paths, lid clearance, board continuity and module markings. Reject invented labels, changing component counts or geometry that blends between frames. Keep the source master outside public and use a fresh output directory for every review.
