"""Render the existing resolved i/heart turns as a finite, transparent header accent."""
from pathlib import Path
import hashlib
import json
import subprocess

from build_heart_loop import frame, target, glyph

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'asset-briefs/outputs/animation/header-heart-v1'
OUT.mkdir(parents=True, exist_ok=True)
assert glyph['sentence_index'] == 24 and glyph['character'] == 'i'
output = OUT / 'roomcove-header-heart.webm'
command = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba',
           '-video_size', f'{target.width}x{target.height}', '-framerate', '30', '-i', 'pipe:0',
           '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '24', '-b:v', '0',
           '-deadline', 'good', '-cpu-used', '4', '-row-mt', '1', '-threads', '4', str(output)]
encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
for index in range(315, 387):
    encoder.stdin.write(frame(index).tobytes())
encoder.stdin.close()
assert encoder.wait() == 0
assert frame(386).tobytes() == target.tobytes()
(OUT / 'manifest.json').write_text(json.dumps({
    'source': 'asset-briefs/tools/build_heart_loop.py', 'source_frames': [315, 386],
    'frames': 72, 'fps': 30, 'seconds': 2.4, 'canvas': list(target.size), 'audio': False,
    'glyph_sentence_index': 24, 'cycles': 2, 'ending_matches_poster_rgba': True,
    'sha256': hashlib.sha256(output.read_bytes()).hexdigest(), 'encoder_command': command,
}, indent=2) + '\n')
print(f'Created {output}')
