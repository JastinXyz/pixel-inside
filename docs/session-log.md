# Session log

Changes to the skill only. Notes about single videos live with the videos, outside this repo.

- 2026-12-22: Built v0.1 from the bone video prototype.
- 2026-12-22: Added `lib/sprite.mjs` (picture to pixel sprite) and the "Outside scenes" rules; `synth()` now also returns `add`.
- 2026-12-22: Added `lib/publish.mjs`: upload files for TikTok and Instagram with optional watermark, cover in the first 2 frames for TikTok.
- 2026-12-22: Phones cropped the sides of the video. Added `SAFE` margins for tag, inset, watermark and labels.
- 2026-12-22: Added caption rules for search to SKILL.md.
- 2026-12-22: Added `lib/flesh.mjs` for traced skin shapes, then its `grain` option (0 = clean tone planes for faces).
- 2026-12-22: Added rules for traced limbs, torn tissue, impacts, faces and friendly covers.
- 2026-12-23: `video` mode now deletes its temp folder after every render, also when a part fails.
- 2026-12-23: Added `stab` and `bloodRun` to `lib/flesh.mjs` and the rules "The hit seen from outside" and "Depth inside the body".
- 2026-12-23: `inset(src,q,k)` takes a pixel size, default 5.
- 2026-12-23: `check` judges the loop seam against a normal step, because fast motion changes many pixels in every frame.
- 2026-12-23: Added `lib/beat.mjs` (separate buses, softer highs, about -14 LUFS, effects on the beat) and the `audio` mode.
- 2026-12-24: Added the rules "People in the scene".
- 2026-12-24: Added `lib/leg.mjs` (leg and shoe in real proportions, any pose) with a test, and `lib/surface.mjs` (cloth folds, shadows, metal beams, pipes).
- 2026-12-24: Added `lib/hand.mjs` with a test: hand in real proportions, bare, swollen or gloved.
- 2026-12-24: `lib/hand.mjs` exports `relief` (any body part from outlines) and `drawRelief` takes a `warp`.
- 2026-12-24: Moved notes about single videos out of this repo.
- 2026-12-24: `studio` in `lib/beat.mjs` takes `fx` and `duck` to keep music above the effects; default sound unchanged. New drawing rules: visible pixels, believable accidents, boot openings, several hits in a row.
- 2026-12-24: Colour rule in `drawing.md` changed: colours follow the real place instead of one glowing colour on dark.
- 2026-12-27: Added reference comparison and two still strips for checking contact, internal changes and zoom continuity before full production. No renderer changes.
- 2026-12-27: Documented fixed-grid outside zooms, projected contours and macro redraws in drawing.md.
- 2026-12-27: Added a cutaway review step for tracked labels, synchronized 2× insets and white playback arrows. Documentation only.
- 2026-12-27: Added continuity checks for repeated impacts and matching section geometry.
- 2026-12-27: Documented beat-synced contact, tapered scars, continuous pullbacks and sound-on review across the whole ending. No renderer changes.
- 2026-12-27: README rewritten with cover strips and links to both accounts. Added `lib/view.mjs` and rules for steady pixel size, rider view, healing steps and muffled music inside the body.
- 2026-12-27: README redesigned: demo GIF, pixel title and icons, cover rows for both accounts, `npx skills add` for any coding agent (not tried yet), folder tree.
- 2026-12-27: Added rules for toes, for causes behind breaking and appearing things, and a frame-by-frame check for pop-ins. No renderer changes.
