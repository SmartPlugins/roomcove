"""Versioned post-resolve i/heart flip; reuse the approved lossless reveal frames."""
from pathlib import Path
import hashlib
import json
import math
import subprocess
import sys
from io import BytesIO

from PIL import Image, ImageChops, ImageDraw

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / '.tmp/wordmark-tools'))
import resvg_py

BASE = ROOT / 'asset-briefs/outputs/animation'
OUT = BASE / 'heart-loop-v1'
OUT.mkdir(parents=True, exist_ok=True)
registration = json.loads((BASE / 'layers/registration.json').read_text())
target = Image.open(BASE / 'roomcove-brand-poster.png').convert('RGBA')
glyph = next(g for g in registration['glyphs'] if g['sentence_index'] == 24)
assert glyph['character'] == 'i'
# Crop original pixels, including their antialiasing; never cover neighbouring letters.
box = (math.floor(glyph['x']) - 2, math.floor(glyph['y']) - 2,
       math.ceil(glyph['x'] + glyph['width']) + 2,
       math.ceil(glyph['y'] + glyph['height']) + 2)
letter = target.crop(box)
clean = target.copy()
clean.paste((0, 0, 0, 0), box)
cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
heart_svg = '''<svg xmlns="http://www.w3.org/2000/svg" width="27" height="27" viewBox="0 0 32 32"><path fill="#C9735A" d="M16 29C12 25 2 18 2 10A7 7 0 0 1 16 7A7 7 0 0 1 30 10C30 18 20 25 16 29Z"/></svg>'''
heart = Image.open(BytesIO(resvg_py.svg_to_bytes(svg_string=heart_svg))).convert('RGBA')
(OUT / 'heart.svg').write_text(heart_svg, encoding='utf-8')


def frame(index):
    if index < 315:
        return Image.open(BASE / 'frames' / f'frame-{index:04d}.png').convert('RGBA')
    # Two finite 1.2s turns, then 0.1s on the exact original lockup.
    elapsed = (index - 315) / 30
    if elapsed >= 2.4:
        return target.copy()
    phase = (elapsed % 1.2) / 1.2
    # Short readable rests at each face; rotate through edge-on at each swap.
    half = phase * 2
    turn = max(0, min(1, ((half % 1) - .18) / .64))
    turn = turn * turn * (3 - 2 * turn)
    angle = math.pi * (math.floor(half) + turn)
    cosine = math.cos(angle)
    sprite = letter if cosine >= 0 else heart
    scale = abs(cosine)
    result = clean.copy()
    if scale > .015:
        face = sprite.resize((max(1, round(sprite.width * scale)), sprite.height), Image.Resampling.LANCZOS)
        result.alpha_composite(face, (round(cx - face.width / 2), round(cy - face.height / 2)))
    return result


def render():
    webm = OUT / 'roomcove-brand-reveal-heart-loop.webm'
    command = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba',
               '-video_size', f'{target.width}x{target.height}', '-framerate', '30',
               '-i', 'pipe:0', '-an', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p',
               '-crf', '24', '-b:v', '0', '-deadline', 'good', '-cpu-used', '4',
               '-row-mt', '1', '-threads', '4', str(webm)]
    encoder = subprocess.Popen(command, stdin=subprocess.PIPE)
    gif_frames = []
    changed = []
    for index in range(390):
        image = frame(index)
        encoder.stdin.write(image.tobytes())
        if index >= 315:
            difference = ImageChops.difference(image, target).getbbox()
            if difference:
                changed.append(index)
                assert difference[0] >= box[0] - 2 and difference[2] <= box[2] + 2
                assert difference[1] >= box[1] and difference[3] <= box[3]
        if index % 2 == 0:
            small = image.resize((1222, 368), Image.Resampling.LANCZOS)
            palette = small.convert('RGB').quantize(colors=255)
            palette.paste(255, mask=small.getchannel('A').point(lambda a: 255 if a < 128 else 0))
            gif_frames.append(palette)
        if index % 60 == 0:
            print(f'Encoded {index}/390 frames', flush=True)
    encoder.stdin.close()
    assert encoder.wait() == 0
    durations = [round((i + 1) * 100 / 15) * 10 - round(i * 100 / 15) * 10 for i in range(195)]
    gif_frames[0].save(OUT / 'roomcove-brand-reveal-heart-loop.gif', save_all=True,
                       append_images=gif_frames[1:], duration=durations, loop=0,
                       transparency=255, disposal=2, optimize=False)
    target.save(OUT / 'poster.png')
    sheet = Image.new('RGB', (1222, 8 * 210), '#F3EDE4')
    draw = ImageDraw.Draw(sheet)
    for row, timestamp in enumerate((.9, 3.7, 6.7, 10.5, 10.8, 11.1, 11.4, 12.9)):
        image = frame(round(timestamp * 30))
        image.thumbnail((1170, 180), Image.Resampling.LANCZOS)
        sheet.paste(image, ((1222 - image.width) // 2, row * 210 + 25), image)
        draw.text((16, row * 210 + 5), f'{timestamp:.1f}s', fill='#1F2A33')
    sheet.save(OUT / 'storyboard.png')
    checks = {'duration_seconds': 13, 'fps': 30, 'frames': 390,
              'canvas': list(target.size), 'audio': False,
              'unchanged_source_frames': [0, 314], 'loop_start_seconds': 10.5,
              'cycle_seconds': 1.2, 'cycles': 2, 'glyph_sentence_index': 24,
              'changed_frames': changed, 'change_bounds': list(box),
              'ending_matches_original_rgba': frame(389).tobytes() == target.tobytes(),
              'superseded_direction': 'User requested motion after resolve; this derivative replaces the 75-frame still hold.',
              'gif_note': 'Binary alpha; full narrative loops, with a direct reset.',
              'source_sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
              'encoder_command': command}
    (OUT / 'manifest.json').write_text(json.dumps(checks, indent=2) + '\n', encoding='utf-8')
    print(f'Created {webm}', flush=True)


if __name__ == '__main__':
    render()
