# RoomCove walkthrough narration

The narration is written once in `beats.json`, one entry per part of `hackathon/deck/loom-script.md`. Playwright runs the screens while the voice-over is recorded, and the two are joined afterwards by timestamp.

## How it fits together

1. **Script** (`beats.json`): each beat has an `id`, the section of the Loom script it belongs to, the `step` the driver runs, the words to speak, and a note of what is on screen.
2. **Screen** (`web/scripts/loom-walkthrough.mjs`): runs each beat's step, then holds the screen for the length of its narration (words at 150 per minute, at least 2 seconds). It writes `walkthrough-shots/timeline.json` with the real start and end of every beat.
3. **Voice** (`audio/<id>.mp3`): one clip per beat, generated from the text in `beats.json` with any text-to-speech tool you choose.
4. **Join** (ffmpeg): each clip is delayed to its beat's `startMs` and mixed over the recording.

Because the screen run waits for each beat, the offsets in the timeline match what is on screen. AI steps can take a few minutes, and the timeline records their real length, so the join always lines up.

## Steps

Check the timing first, without a browser:

```powershell
cd web
node scripts/narration-timing.mjs
```

Run the walkthrough with the app and n8n workflows on (see `hackathon/deck/loom-script.md`):

```powershell
cd web
$env:ROOM_PHOTO = "C:\path\to\room.jpg"
node --env-file-if-exists=.env.local scripts/loom-walkthrough.mjs
```

Generate one clip per beat. Save each as `hackathon/deck/narration/audio/<id>.mp3`, using the `id` values in `beats.json`. The `voice` beat is spoken over a separate take, because voice entry is not driven by the script.

Join the clips to the recording with the mix script. It reads the run's `timeline.json` and the `page@*.webm` video, places each clip at its beat, and writes `narrated.mp4` and `mix-report.json` in the same folder:

```powershell
node hackathon/deck/narration/mix.mjs --run web/walkthrough-shots
```

It needs ffmpeg with the H.264 and AAC encoders. The copy bundled with Playwright does not have them, so use a full build on your PATH, or pass `--ffmpeg <path>`. Use `--allow-missing` to skip beats with no clip yet.

The script prints each beat's start time in the video, its clip length and its section length. It warns when a clip is longer than its section, or runs past the end of the video.

## Notes

- Beat times in `timeline.json` are measured from when Enter is pressed. The Playwright video starts earlier, when the page opens, and `videoOffsetMs` is that gap. The mix adds it to every beat, so no manual shift is needed.
- The `ai` beat talks over the live AI screens and `status` talks over `/coming-soon`. Neither uses slides.
- The intro can run on its own with `ONLY_BEATS="problem,promise,who,does,features,checks"`.
- The narration uses the speaking pace in `NARRATION_WPM`, not measured audio. After you generate the clips, you can set the holds from their real lengths.
- Keep the walkthrough under 5 minutes, as the judges require. `narration-timing.mjs` shows the speaking time for the whole script.
