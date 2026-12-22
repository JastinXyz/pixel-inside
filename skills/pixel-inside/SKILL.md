---
name: pixel-inside
description: Make vertical (9:16) pixel-art explainer videos that zoom inside something, rewind, and show the process in time-lapse, rendered entirely from code (Node + ffmpeg, no image or video model, no npm install). Use when the user wants a pixel-art science or "what happens inside" animation, a cross-section explainer, or a looping short for TikTok, Reels or Shorts.
---

# pixel-inside

Everything on screen is drawn by code at about 216x384 and scaled to 1080x1920 at 60 fps. Music and sound effects are synthesized. Needs Node 20+ and ffmpeg.

## Workflow

1. **Pick a topic with bait.** Read `references/story.md`. If the first second does not make people wince, or the ending is not satisfying, propose a better topic before drawing.
2. **Research before drawing.** List every on-screen claim (order, timing, who does what, colors of tissue) and check each against a source. Keep the links for the caption. Say what is simplified.
3. **Copy `template/video.mjs`** next to the user's work and fix its `../lib` imports. Study `examples/bone/` for a full production.
4. **Draw in this order:** hook, inside, transitions, audio. Read `references/drawing.md`.
5. **Look at stills constantly.** `node video.mjs still out.png 0.5 3 7 12` takes a second or two. Open the image and judge it. Never judge from code.
6. **Check, then render.** `node video.mjs check` (blank frames, loop seam), then `node video.mjs video out.mp4` (about 30 s for a 32 s video on 8 cores).
7. **Hand over** the video and ask the user to watch once with sound: you cannot hear the audio.

## Rules

- `frame(t)` is a pure function of time. No state between frames, no `Math.random` (use `hash`). This is what makes rewind, parallel rendering and the loop work.
- Text is 1-2 simple English words per label, about 10 labels, plus the time tag. No subtitles: if a scene needs a sentence, fix the drawing.
- Whenever the location changes, show how we got there (a body shot, a locator inset). A cut to a new place with no explanation loses people.
- Own look: do not copy another creator's characters, event and shot order. Give each series its own signature.
- Do not ship visuals that show a real person being hurt. Anatomy and cartoon injury are fine.
