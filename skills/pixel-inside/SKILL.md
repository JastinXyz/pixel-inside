---
name: pixel-inside
description: Make vertical (9:16) pixel-art explainer videos that zoom inside something, rewind, and show the process in time-lapse, rendered entirely from code (Node + ffmpeg, no video model, no npm install). Use when the user wants a pixel-art science or "what happens inside" animation, a cross-section explainer, or a looping short for TikTok, Reels or Shorts.
---

# pixel-inside

Everything on screen is drawn by code (plus an optional reference picture turned into pixels) at 270x480 (4 screen pixels per drawn pixel) and scaled to 1080x1920 at 60 fps. Music and sound effects are synthesized. Needs Node 20+ and ffmpeg.

## Workflow

1. **Pick a topic with bait.** Read `references/story.md`. If the first second does not make people wince, or the ending is not satisfying, propose a better topic before drawing.
2. **Research before drawing.** List every on-screen claim (order, timing, who does what, colors of tissue) and check each against a source. Keep the links for the caption. Say what is simplified.
3. **Copy `template/video.mjs`** next to the user's work and fix its `../lib` imports. Study `examples/bone/` for a full production.
4. **Ask for a reference picture** if the outside needs an object people know by heart (motorbike, car, shoe). See "Outside scenes" in `references/drawing.md`.
5. **Draw in this order:** hook, inside, transitions, audio. Read `references/drawing.md`.
6. **Review the first sequence before building the rest.** Follow “Visual review” in `references/drawing.md`. Open the stills beside an accepted reference. Fix a confusing contact or cut before drawing later stages or adding audio. Never judge from code.
7. **Check, then render.** For impact timing, music or loop changes, show a sound-on preview that plays the ending straight into the opening and includes the key hits. Follow “Impact timing and loop review” in `references/drawing.md`. For still artwork, show the user a preview image (key stills plus a close crop of what changed) and wait for their OK, also after every later drawing change. Then `node video.mjs check` (blank frames, loop seam), then `node video.mjs video out.mp4` (about 30 s for a 32 s video on 8 cores).
8. **Make the upload files.** Ask the user once if they want a watermark and which handle (optional, skip if they say no). Then `node lib/publish.mjs video.mp4 cover.png [handle]` writes:
   - `video-tiktok.mp4`: TikTok and Instagram logos plus the handle. The cover replaces the first 2 frames, because TikTok only takes a cover from the video itself. Length, sound and loop stay the same.
   - `video-instagram.mp4`: only the Instagram logo plus the handle. The cover is uploaded separately.
9. **Hand over** the video and ask the user to watch once with sound: you cannot hear the audio. If another finished video is waiting, suggest posting them on different days, so their first-day numbers can be compared. Do not claim that this brings more views.

## Rules

- Cover: use the outside scene just before it happens (the ball next to the face, the door about to close). No blood, wounds, scars or organs. Put the title below the main object, not over it: a small first line, then the topic in large letters.
- Caption, pinned comment and cover use the same language as the labels in the video. Do not mix in a second language.
- Caption, written for search:
  - First line: the question a viewer would type ("What happens inside your leg when a shark bites?"), then the hook. It must work when the rest is cut off.
  - Second paragraph: one or two plain sentences that contain the other search words (injury, treatment, healing, scar). No keyword lists.
  - Keep the note on what is simplified to a few words ("Simplified, not to scale"). At most one checked fact.
  - Five hashtags or fewer, all about what is on screen. Skip broad ones such as #science.
  - Sources and the question to viewers go in the pinned comment, not in the caption.
  - Do not claim that a keyword is popular without data. Suggest that the user checks the app's search suggestions.
- Never mix the watermark into `frame(t)`. It is added by `publish.mjs`, so the clean video stays clean.
- `frame(t)` is a pure function of time. No state between frames, no `Math.random` (use `hash`). This is what makes rewind, parallel rendering and the loop work.
- Text is 1-2 simple words per label (English, or the audience's own slang for a local topic), about 10 labels, plus the time tag. No subtitles: if a scene needs a sentence, fix the drawing.
- Nothing appears, vanishes or breaks without a visible cause and a way in or out. See “Nothing appears or breaks without a cause” in `references/drawing.md`.
- Whenever the location changes, show how we got there. For cutaways, use the shared `callouts` for tracked pointers, `inset` for a synchronized outside view and `timeTag` for white playback arrows. Check all three before rendering (see “Cutaway overlays” in `references/drawing.md`).
- The hit in the opening scene must hurt to look at: skin stretches, splits and snaps back, and the body part flinches. See "The hit seen from outside" in `references/drawing.md`.
- Code draws the inside. Do not hand-draw whole people, vehicles or city streets: viewers spot every wrong proportion.
- Own look: do not copy another creator's characters, event and shot order. Give each series its own signature.
- Do not ship visuals that show a real person being hurt. Anatomy and cartoon injury are fine.
