"""Pacing and outline revision of the registered Python reveal, with the Live i/heart ending.

Preserves the baseline renderer and exports a separate heart-loop-v2 package.
Run --preview for a storyboard; run without arguments for frames, WebM and GIF.
"""
from io import BytesIO
from pathlib import Path
import hashlib
import importlib.metadata
import json
import math
import platform
import subprocess
import sys
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageOps

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / '.tmp/wordmark-tools'))
import resvg_py

BASE = ROOT / 'asset-briefs/outputs/animation'
LAYERS = BASE / 'layers'
OUT = BASE / 'heart-loop-v2'
OUT.mkdir(parents=True, exist_ok=True)
registration = json.loads((LAYERS / 'registration.json').read_text(encoding='utf-8'))
W, H = registration['canvas']
mp, wp = registration['room_transform'], registration['wordmark_transform']
target = Image.open(BASE / 'roomcove-brand-poster.png').convert('RGBA')
original = Image.open(LAYERS / 'room-reference.png').convert('RGBA')
base = Image.open(LAYERS / 'room-base-spark-free.png').convert('RGBA')
word = Image.open(LAYERS / 'wordmark-colored.png').convert('RGBA')
halo = Image.open(LAYERS / 'halo.png').convert('RGBA')


def svg_image(text, width=None, height=None):
    return Image.open(BytesIO(resvg_py.svg_to_bytes(svg_string=text, width=width, height=height,
                                                   skip_system_fonts=True))).convert('RGBA')


def outline(name, old, new, width=None, height=None):
    root = ET.fromstring((LAYERS / name).read_text(encoding='utf-8'))
    changed = 0
    for element in root.iter():
        if element.get('stroke-width') == old:
            element.set('stroke-width', new)
            changed += 1
    assert changed > 0
    text = ET.tostring(root, encoding='unicode')
    (OUT / name).write_text(text, encoding='utf-8')
    return svg_image(text, width, height)


room_outline = outline('room-outlines.svg', '2.4', '3.2')
word_outline = outline('wordmark-outlines.svg', '13', '18', round(wp['width']), round(wp['height']))
spark_raw = Image.open(ROOT / 'asset-briefs/outputs/generated-sources/spark.png').convert('RGBA')
spark = spark_raw.crop(spark_raw.getchannel('A').point(lambda a: 255 if a > 10 else 0).getbbox())
spark.thumbnail((103, 112), Image.Resampling.LANCZOS)
neutral = ImageOps.grayscale(base).convert('RGBA')
neutral.putalpha(base.getchannel('A').point(lambda a: round(a * .16)))
glyphs = [{**g, 'image': Image.open(LAYERS / 'glyphs' / g['filename']).convert('RGBA')}
          for g in registration['glyphs']]
assert len(glyphs) == 27
yy, xx = np.mgrid[0:original.height, 0:original.width]
room_reveal = np.clip(np.sqrt(((xx - 252) / 530) ** 2 + ((yy - 238) / 450) ** 2), 0, 1)
room_alpha = np.array(original.getchannel('A'))
word_alpha = np.array(word.getchannel('A'))
word_columns = np.linspace(0, 1, word.width)[None, :]
sx, sy = mp['x'] + 252, mp['y'] + 238

# Playback seconds -> original authored timeline seconds. Shorten the empty
# opening/settled-spark pauses while retaining all beats and the 10.5s resolve.
TIME_MAP = [(0, 0), (.6, .8), (.85, 1.5), (1.9, 2.5), (2.1, 3),
            (3.3, 4.2), (5.1, 6), (5.9, 7), (10.5, 10.5)]


def ease(value):
    value = max(0, min(1, value))
    return value * value * (3 - 2 * value)


def fade(image, opacity):
    if opacity >= .999:
        return image
    result = image.copy()
    result.putalpha(image.getchannel('A').point(lambda a: round(a * max(0, opacity))))
    return result


def put(canvas, image, x, y, opacity=1):
    if opacity > 0:
        canvas.alpha_composite(fade(image, opacity), (round(x), round(y)))


def reveal_frame(playback, gif_mode=False):
    if playback >= 10.5:
        return target.copy()
    t = float(np.interp(playback, *zip(*TIME_MAP)))
    image = Image.new('RGBA', (W, H))
    fade_in = ease(t / .8)
    progress = ease((t - 7) / 3.4)
    put(image, neutral, mp['x'], mp['y'], fade_in * (1 - progress))
    put(image, room_outline, mp['x'], mp['y'], fade_in * (1 - progress))
    put(image, word_outline, wp['x'], wp['y'], fade_in * (1 - progress))
    if progress > 0:
        amount = np.clip((progress - room_reveal) * 7 + progress * .6, 0, 1)
        colored = original.copy()
        colored.putalpha(Image.fromarray((room_alpha * amount).astype('uint8')))
        put(image, colored, mp['x'], mp['y'])
        fill = np.broadcast_to(np.clip((progress - word_columns) * 5 + .25, 0, 1), word_alpha.shape)
        colored_word = word.copy()
        colored_word.putalpha(Image.fromarray((word_alpha * fill).astype('uint8')))
        put(image, colored_word, wp['x'], wp['y'])
    if 1.5 < t < 10.3:
        appear = ease((t - 1.5) / 1.0)
        strength = .18 * appear if t < 6 else (.7 + math.sin((t - 6) * 5) * .12) * (1 - ease((t - 8) / 2.3))
        scale = .3 if t < 6 else .3 + ease((t - 6) / 1.1) * .3
        glow = halo.resize((round(1000 * scale), round(600 * scale)), Image.Resampling.BILINEAR)
        put(image, glow, sx - glow.width / 2, sy - glow.height / 2, strength)
        angle = 0
        if 3 < t < 3.6:
            angle = -360 * ease((t - 3) / .6)
        elif 3.6 <= t < 4.2:
            angle = math.sin((t - 3.6) / .6 * 4 * math.pi) * 12 * (1 - (t - 3.6) / .6)
        size = .24 + .76 * appear
        star = spark.resize((max(1, round(spark.width * size)), max(1, round(spark.height * size))), Image.Resampling.LANCZOS)
        star = star.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
        # GIF cannot express the low-alpha emergence: retain its scale growth
        # at full coverage so the small spark is not hidden for half a second.
        star_opacity = (1 if appear > 0 else 0) if gif_mode else appear
        put(image, star, sx - star.width / 2, sy - star.height / 2, star_opacity * (1 - ease((t - 9.7) / .6)))
    for j, g in enumerate(glyphs):
        if t < g['release']:
            continue
        fly = ease((t - g['release']) / .86)
        x = sx + (g['scatter_x'] - sx) * fly
        y = sy + (g['scatter_y'] - sy) * fly - 170 * math.sin(math.pi * fly)
        angle = g['angle'] * fly
        landed = t - g['release'] - .86
        if fly >= 1:
            bounce = max(0, 1 - landed / .7)
            y -= abs(math.sin(landed * 12)) * 14 * bounce
        arrange = ease((t - 7 - g['arrange_delay']) / 2.6)
        # Previously these glyphs froze between landing and organizing. Retain
        # small, deterministic seeking movements until their final placement.
        seeking = ease((landed - .2) / .5) * (1 - arrange)
        phase = (t - 5) * 2 + j * .7
        x += math.sin(phase) * 5 * seeking
        y += math.sin(phase * 1.3) * 4 * seeking
        angle += math.sin(phase) * 1.7 * seeking
        x += (g['x'] - x) * arrange
        y += (g['y'] - y) * arrange
        angle *= 1 - arrange
        sprite = g['image']
        if abs(angle) > .1:
            sprite = sprite.rotate(angle, resample=Image.Resampling.BICUBIC, expand=True)
        put(image, sprite, x - (sprite.width - g['width']) / 2, y - (sprite.height - g['height']) / 2,
            ease((t - g['release']) / .12))
    settle = ease((t - 10.05) / .45)
    return Image.blend(image, target, settle) if settle > 0 else image


# Preserve the approved finite heart ending, affecting only the i in Live.
glyph = next(g for g in glyphs if g['sentence_index'] == 24)
assert glyph['character'] == 'i'
box = (math.floor(glyph['x']) - 2, math.floor(glyph['y']) - 2,
       math.ceil(glyph['x'] + glyph['width']) + 2, math.ceil(glyph['y'] + glyph['height']) + 2)
letter = target.crop(box)
clean = target.copy()
clean.paste((0, 0, 0, 0), box)
cx, cy = (box[0] + box[2]) / 2, (box[1] + box[3]) / 2
heart_svg = (BASE / 'heart-loop-v1/heart.svg').read_text(encoding='utf-8')
heart = svg_image(heart_svg)
(OUT / 'heart.svg').write_text(heart_svg, encoding='utf-8')


def frame(index, gif_mode=False):
    if index < 315:
        return reveal_frame(index / 30, gif_mode)
    elapsed = (index - 315) / 30
    if elapsed >= 2.4:
        return target.copy()
    half = ((elapsed % 1.2) / 1.2) * 2
    turn = ease(((half % 1) - .18) / .64)
    cosine = math.cos(math.pi * (math.floor(half) + turn))
    sprite = letter if cosine >= 0 else heart
    result = clean.copy()
    if abs(cosine) > .015:
        face = sprite.resize((max(1, round(sprite.width * abs(cosine))), sprite.height), Image.Resampling.LANCZOS)
        result.alpha_composite(face, (round(cx - face.width / 2), round(cy - face.height / 2)))
    return result


def storyboard():
    times = (.6, 1.1, 1.8, 2.6, 3.8, 4.7, 5.5, 7.4, 10.5, 11.1)
    sheet = Image.new('RGB', (1222, 210 * len(times)), '#F3EDE4')
    draw = ImageDraw.Draw(sheet)
    for row, timestamp in enumerate(times):
        image = frame(round(timestamp * 30))
        image.thumbnail((1170, 180), Image.Resampling.LANCZOS)
        sheet.paste(image, ((1222 - image.width) // 2, row * 210 + 25), image)
        draw.text((16, row * 210 + 5), f'{timestamp:.1f}s', fill='#1F2A33')
    sheet.save(OUT / 'storyboard.png')


def render():
    frames = OUT / 'frames'
    frames.mkdir(exist_ok=True)
    webm = OUT / 'roomcove-brand-reveal-heart-loop.webm'
    command = ['ffmpeg', '-y', '-v', 'error', '-f', 'rawvideo', '-pixel_format', 'rgba',
               '-video_size', f'{W}x{H}', '-framerate', '30', '-i', 'pipe:0', '-an',
               '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-crf', '24', '-b:v', '0',
               '-deadline', 'good', '-cpu-used', '4', '-row-mt', '1', '-threads', '4', str(webm)]
    gif_only = '--gif-only' in sys.argv
    encoder = None if gif_only else subprocess.Popen(command, stdin=subprocess.PIPE)
    samples = []
    for index in range(390):
        if gif_only and index % 6:
            continue
        image = Image.open(frames / f'frame-{index:04d}.png').convert('RGBA') if gif_only else frame(index)
        if index >= 315:
            delta = ImageChops.difference(image, target).getbbox()
            if delta:
                assert delta[0] >= box[0] - 2 and delta[2] <= box[2] + 2
                assert delta[1] >= box[1] and delta[3] <= box[3]
        if not gif_only:
            image.save(frames / f'frame-{index:04d}.png', compress_level=3)
            encoder.stdin.write(image.tobytes())
        if index % 6 == 0:
            sample = image.convert('RGB')
            sample.thumbnail((244, 74))
            samples.append(sample)
        if index % 60 == 0:
            print(f'Rendered {index}/390 frames', flush=True)
    if encoder:
        encoder.stdin.close()
        assert encoder.wait() == 0
    # One stable palette prevents frame-to-frame color flicker. A reserved index
    # retains true binary transparency. 25fps uses exact 40ms GIF delays.
    atlas = Image.new('RGB', (244, 74 * len(samples)))
    for row, sample in enumerate(samples):
        atlas.paste(sample, (0, row * 74))
    palette = atlas.quantize(colors=255)
    gif_frames = []
    for index in range(325):
        source = frame(round(index * 30 / 25), gif_mode=True)
        small = ImageOps.pad(source, (1222, 368), method=Image.Resampling.LANCZOS, color=(0, 0, 0, 0))
        indexed = small.convert('RGB').quantize(palette=palette, dither=Image.Dither.NONE)
        indexed.paste(255, mask=small.getchannel('A').point(lambda a: 255 if a < 128 else 0))
        gif_frames.append(indexed)
    gif = OUT / 'roomcove-brand-reveal-heart-loop.gif'
    gif_frames[0].save(gif, save_all=True, append_images=gif_frames[1:], duration=40,
                       loop=0, transparency=255, disposal=2, optimize=False)
    target.save(OUT / 'poster.png')
    assert frame(389).tobytes() == target.tobytes()
    assert reveal_frame(10.5).tobytes() == target.tobytes()
    with Image.open(gif) as check:
        delays = []
        for index in range(check.n_frames):
            check.seek(index)
            delays.append(check.info['duration'])
        assert sum(delays) == 13000
    inputs = [Path(__file__), LAYERS / 'registration.json', LAYERS / 'room-outlines.svg',
              LAYERS / 'wordmark-outlines.svg', BASE / 'roomcove-brand-poster.png',
              LAYERS / 'room-reference.png', LAYERS / 'room-base-spark-free.png',
              LAYERS / 'wordmark-colored.png', LAYERS / 'halo.png', BASE / 'heart-loop-v1/heart.svg',
              ROOT / 'asset-briefs/outputs/generated-sources/spark.png']
    inputs += [LAYERS / 'glyphs' / g['filename'] for g in glyphs]
    checks = {'duration_seconds': 13, 'fps': 30, 'frames': 390, 'canvas': [W, H], 'audio': False,
              'gif_fps': 25, 'gif_duration_ms': sum(delays), 'gif_stored_frames': len(delays),
              'gif_max_stored_delay_ms': max(delays), 'gif_palette': 'shared 255 colors; binary alpha at index 255',
              'gif_emergence': 'Spark grows at full binary coverage; WebM retains smooth opacity emergence.',
              'time_map_playback_to_baseline': TIME_MAP, 'room_outline_width': [2.4, 3.2],
              'wordmark_outline_width': [13, 18], 'color_reveal_starts_seconds': 5.9,
              'glyph_count': 27, 'glyph_seed': registration['seed'], 'heart_glyph_sentence_index': 24,
              'heart_ending_starts_seconds': 10.5, 'ending_matches_original_rgba': True,
              'supersedes': 'heart-loop-v1; preserved alongside this revision',
              'source_sha256': {str(p.relative_to(ROOT)): hashlib.sha256(p.read_bytes()).hexdigest() for p in inputs},
              'runtime': {'python': platform.python_version(),
                          'pillow': importlib.metadata.version('pillow'),
                          'numpy': np.__version__,
                          'resvg_py': importlib.metadata.version('resvg-py'),
                          'ffmpeg': subprocess.check_output(['ffmpeg', '-version'], text=True).splitlines()[0]},
              'encoder_command': command}
    checks['outputs'] = {p.name: {'bytes': p.stat().st_size, 'sha256': hashlib.sha256(p.read_bytes()).hexdigest()}
                         for p in (webm, gif, OUT / 'poster.png')}
    (OUT / 'manifest.json').write_text(json.dumps(checks, indent=2) + '\n', encoding='utf-8')
    print(f'Created {webm} and {gif}', flush=True)


if __name__ == '__main__':
    storyboard()
    if '--preview' not in sys.argv:
        render()
