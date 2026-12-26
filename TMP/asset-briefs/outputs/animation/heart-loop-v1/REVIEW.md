# i / heart ending — v1

User-requested variation: after the existing tagline resolves at 10.5s, rotate the lowercase i in “Live” (sentence index 24) to a small terracotta heart and back. The i in “it!” remains unchanged. Two 1.2s turns run in the ending, followed by 0.1s on the original lockup. This variation intentionally supersedes the brief's final 75-frame still hold. Original baseline exports and renderer are unchanged.

The original Baumans i pixels return on the front face; the reverse face is a local vector heart. No emoji font dependency. Only this glyph's immediate region changes; other typography, gradients, geometry, and reveal timing are preserved. The animated GIF repeats the whole 13s sequence. The WebM is single-play unless its player loops it.

Editable source: `../../../tools/build_heart_loop.py` (from the animation directory's parent outputs folder, see repository path `asset-briefs/tools/build_heart_loop.py`). Rebuild from the repository root with `rtk proxy python asset-briefs/tools/build_heart_loop.py`. Requires the existing baseline PNG frames, Pillow, and resvg_py in `.tmp/wordmark-tools`, plus FFmpeg.

## Checks performed

- Render completed with exit code 0; all 390 input frames supplied to FFmpeg.
- First 315 input frames read directly from the existing lossless sequence.
- Renderer checked every changed ending frame stays within the selected glyph region; final input frame equals original poster RGBA.
- ffprobe counted 390 VP9 frames, 2444 × 735, 30 fps, 13.000s, alpha_mode=1, and no audio stream.
- Reviewed the storyboard at opening, release, organizing pulse, resolve, heart face, and final i.
- Decoded 11.1s with libvpx-vp9 to `alpha-check.png` and visually reviewed placement and transparency. Alpha metadata and a decoded transparent frame are checked; target-browser compositing has not been tested.
- GIF uses binary alpha; no claim of matching smooth WebM alpha.
- Hyperframes checks do not apply: this derivative preserves the existing Python rendering workflow.
- Graph query found no `graphify-out/graph.json`. The attempted graph update was declined and was not completed.
