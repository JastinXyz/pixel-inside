# Session log

- 2026-12-22: Built v0.1 from the bone video prototype.
- 2026-12-22: Made the second video (scooter engine failure, in `../unrendered-lab/02-motor-jebol/`). The hand-drawn rider and street looked stiff, so the outside became a dyno room with a bike sprite made from a picture. Added `lib/sprite.mjs`; `synth()` now also returns `add`.
- 2026-12-22: Added `lib/publish.mjs`: upload files for TikTok and Instagram with optional watermark, cover in the first 2 frames for TikTok.
- 2026-12-22: Phones cropped the sides of the video. Added `SAFE` margins for tag, inset, watermark and labels; re-rendered both videos.
- 2026-12-22: Third video (cotton swab and eardrum, in `../unrendered-lab/03-eardrum/`). A converted ear photo looked like a photo, so it was redrawn by tracing.
- 2026-12-22: fourth video (shark bite) built outside the repo, no lib change. Learned: with fast motion at the loop point `check` reports a high seam (23%); compare it with the difference between neighbouring frames before calling it a jump.
- 2026-12-22: shark bite redrawn after comparing it with the reference video: traced leg, torn layered tissue, healing stages, matching scar. Rules added to references/drawing.md.
- 2026-12-22: Added caption rules for search to SKILL.md.
- 2026-12-22: fifth video (finger in a door, side cut of a fingertip). Added `lib/flesh.mjs` for traced skin shapes.
- 2026-12-22: sixth video (knocked-out tooth, side cut of tooth, socket and lip). `bakeFlesh` got a `grain` option (0 = clean tone planes for faces).
- 2026-12-22: added rules for impacts (any body part or object), faces and friendly covers. Redrew the covers of videos four, five and six.
- 2026-12-23: seventh video (leg breaks through a lava crust; burn front, dead layer shaved off, meshed skin graft).
- 2026-12-23: eighth video (airsoft BB in the eye; side cut of the eyeball bent by one displacement function, torn iris, blood that settles and drains, iris sewn back).
- 2026-12-23: ninth video (lightning strike; the camera follows the current down the arm to a four-chamber heart that stops, quivers, is pumped, shocked and beats again; fern mark that fades).
- 2026-12-23: tenth video (heel on a broken glass; the tip snaps off and stays in, gets walled in, shows on an x-ray, is pulled out with tweezers; tissue fills from the deep end).
- 2026-12-23: eleventh video (hand in liquid nitrogen; fingertip where ice, thaw, blister and the dead black shell are all fronts in the distance to the skin; the shell cracks into plates and falls off).
- 2026-12-23: `video` mode now deletes its temp folder after every render, also when a part fails. Old renders had left 1.7 GB behind.
- 2026-12-23: twelfth video (bare hand in space) built. New here: moving sunlight from per-pixel normals, bubbles that push the tissue aside by warping a reference picture, and a pixel portal instead of a cut. All of it lives in the video folder, not in `lib/` yet.
