# Drawing

`lib/engine.mjs`: `Buf` with `px bl rect poly line stroke disc ell ring ball cap spr`, plus `spline cells ramp noise hash ss lerp mix text`.
`lib/kit.mjs`: `blit keys shake wipe burst brackets glitch rewindFx timeTag callouts inset synth main`. `synth()` also returns `add(t, len, fn)` for custom sounds such as an engine.
`lib/sprite.mjs`: `makeSprite drawSprite`, picture to pixel sprite.
`lib/flesh.mjs`: `stab` and `bloodRun` (see "The hit seen from outside"), and `bakeFlesh(w, h, outlines)`, lit skin from traced outlines. `lib/leg.mjs`: `drawLeg drawShoe kneeOf`, a bare leg and a running shoe from the side in real proportions, for any pose (see "Hands and limbs").
`lib/hand.mjs`: `bakeHand drawRelief`, the back of a large hand, bare, swollen or in a space glove, and `relief` for any other pose or body part.

`lib/view.mjs`: `View dot ramp`, a buffer that keeps one pixel size on screen while the camera zooms (see "Pixel size").

`lib/surface.mjs`: `shade fold` for cloth, `beam pipe` for metal and grips (see "Clothes and machines").

On `bakeFlesh`: overlapping outlines (hand and fingers) merge into one shape. For a face, pass `grain` 0 (last argument) and draw the light and shadow planes yourself: the default grain looks like dirt on a large area.

## Visual review

Before drawing, open an accepted sequence with a similar action or body part, not just the latest draft. Use the bone example if there is no series yet. Identify one technique worth reusing (outline, hinge, deformation or camera path). Reuse compatible local geometry before tracing it again. Do not import another episode's timeline.

Make two strips with `node video.mjs still out.png 0.5 1 1.2 2 3 4` (replace times and filename for each). Inspect the images at phone size beside the reference, first with text and insets covered, then with them visible.

- **Story:** setup, contact, consequence, wide cutaway, first internal change, next change. Point to the contact site in each. Keep a recognizable edge, joint or object across the cut. If the view turns, establish the new angle before zooming. For a signal, show the path from source to destination rather than repeating a close-up with a different label.
- **Motion:** sample just before, during and after contact and on both sides of each zoom. Use adjacent frames for fast hits. Check that the surfaces meet, tissue moves with the force, and the aftermath stays attached. A zoom into a vessel must begin on that vessel, not a nearby nerve. Derive the zoom center from the same transformed point used to draw the target.

If the cause disappears at phone size, widen the view or simplify competing texture before adding detail. If two stages look identical without words, draw the missing change or combine them. Repeat the failed strip before asking for approval. A clean `check` cannot establish any of this.

## Look

- Every shape: 4-6 step color ramp, light from the top left, dithered by `ramp`, dark outline tinted toward the hue (never pure black).
- Tissue: `cells()` bakes Voronoi cells once. Bake static texture at startup, animate by sampling it with an offset.
- Outside is bright (sky, teal, warm skin). Inside is saturated on dark. Put pale things against dark red.
- Growth and decay: compare a per-pixel order (noise + distance) with a 0..1 progress value.
- Pixel size: follow "Pixel size" below. Never enlarge an already drawn frame, and do not blur it to compensate.
- Sample relief at enough resolution for the closest view. Trace the silhouette after projection so a thin outline cannot break up. At macro scale redraw curved edges, highlights and folds instead of enlarging the wide shot. Compare setup and closest contact at the same output width: the subject should grow, not the pixel steps.
- Take the colours from the real place: space is black with a blue planet, a kitchen is not a sunset. Use one warm glow on dark only where the topic has it (lava, fire, evening). The main body part fills the frame and stands out from the background, so dim clouds, foam or walls that share its colour.
- Swarms: position is a formula of `i` and `t`, with `hash(i, n)` for variety.

## Pixel size

- Use one size for the whole video, outside and inside, also during zooms: 4 screen pixels per drawn pixel (270×480 buffer). 5 looked coarse in busy scenes, and about 3.7 with a blurred background looked too smooth. Keep hard edges and limited colors at every size.
- Most of the "too pixelated" feeling comes from zooming into a finished picture: at camera scale 1.7 a 5 px drawing becomes 8.5 px blocks. Draw the cutaway through `View` from `lib/view.mjs` (`look` takes the same camera as `callouts`), then `blit(view, [135, 240, .8])`. Bake static tissue at two or three sizes and sample the nearest one.
- Texture belongs to the object. Noise, stripes and stains computed from screen x, y slide over the skin during a zoom and look like cloth. Convert the pixel back to the units of the body part first (`View` does this for color functions; in a ray scene, intersect the ray with the surface). Only dither follows the screen grid. Check with three stills of one zoom: the same spot must keep the same mark.
- Fine repeating lines (treads, grilles, small letters) in a wide shot break into noise. Draw only that background at twice the size, average it, then snap it back to a limited palette. Keep the body part and its outline hard. Merge ribs that would be narrower than about 4 drawn pixels.
- A raw nail bed or open flesh is uneven and wet: darker at the rim, blotches, a few small highlights. Even parallel stripes read as fabric.

## Layout (1080x1920)

- Tall phones scale the video to fill the screen and crop up to about 110 px off the left and right. App menus cover the top 220 px and the bottom 370 px. The web player shows everything, so a desktop preview hides this.
- Keep every label, inset, main object and cover text inside x 120-960. `SAFE` in `lib/kit.mjs` places the time tag, inset and watermark; labels go between y 400 and 1500.
- Check stills with the sides cut off: `ffmpeg -i still.png -vf crop=iw*0.8:ih out.png` (one frame per still).
- Font is uppercase A-Z, 0-9 and a little punctuation. Unknown characters are skipped silently.

## Outside scenes

- Keep them small: one object in one plain room (test bench, workshop, table), or a close-up. No full bodies, unless the situation cannot be read without them (see "People in the scene").
- Stage a believable accident. Ask "how would this really happen?" before drawing: a normal moment, one clear cause, and a person who does not see it coming. Nobody holds a foot or hand out towards the danger, so the body often faces away from it.
- Objects people know by heart come from a picture. Ask the user for one they own or generated: straight side view, whole object in frame, plain background, even light, at least 1500 px wide, no logos.
- If a shape is hard to draw and looks wrong after one retry, stop redrawing. Give the user a copy-paste image prompt, say why, and ask for the file path. Template:

```
Exact side view of <object with 4-6 concrete visible details: colors, materials, parts>, facing right. No people, no logos, no text. <Moving parts, e.g. both wheels> perfectly round and fully visible, camera level with the object, no perspective distortion, even studio lighting, plain light grey background, full object in frame, sharp details, landscape 3:2.
```

- In the prompt, pick a backdrop color the object does not have (grey for a blue bike, green for a silver one): the converter removes the background by color. Name parts that must move so they are not hidden or cropped.
- Look at the picture before converting: view angle, cropped edges, stray logos or text. If it is off, adjust the prompt instead of patching the sprite.
- Tell the user a generated picture may need the platform's AI content label.
- Choose by surface. **Hard and smooth** (vehicle, tool, shoe): convert the picture with `makeSprite`. **Skin, hair, fur, cloth, food**: do not convert, the soft gradients still look like a photo. Trace it instead: read outline points off the picture, scale them, `spline` them, then fill with flat `ramp` colors, dark outline, hair as `noise` locks with clean spikes. The picture is only a guide for proportions.
- Compare an outside still next to an inside still. If one looks like a photo, redraw it.
- Convert a hard object once and save the result:

```js
const m = makeSprite('ref.png', { width: 246, seeds: [[375, 540]], keep: (x, y, rgb) => inWheel(x, y) ? false : undefined })
writeFileSync('ref.json', JSON.stringify(m))   // later: drawSprite(buf, m, x, y)
```

- `seeds` clears backdrop trapped inside the object. `keep` returning false cuts out parts that move (wheel spokes, fans), so code can draw them behind the sprite. Source x, y times `m.k` gives sprite position.
- Leave 200 px or more of width for the object, and give the wall a middle tone so dark parts stay readable.

- Start in motion and with depth. A still, flat side view as the first picture looks like a diagram. Showing the ride or the fall from the person's own eyes, with things that rush past in perspective, tells the place and the danger at once.
- Through the person's own eyes: put the camera where the eyes really are, above the feet and slightly behind the toes. Then the feet stand at the bottom edge and the danger comes from above. A camera behind the heels puts huge shins or trouser legs in front of the feet. Hold this view about a second before zooming, so the place can be read.
- Do not mix views in one picture: a foot from the side on a floor seen from above cannot be read. Use one camera for the body part, the floor and the danger, also in the close-up.
- Name the place in the first frame when it could be mistaken: a sign plus the real equipment and surroundings.
- A hard object seen at an angle is a solid: give it real sizes, use the camera of the scene, and find each pixel with a ray (or project the corners). Never skew a side-view drawing and add a fake edge: the wrong side shows and the far end does not get smaller. Check which faces the viewer can see (from below: the underside, not the top).
- Two views of one scene are joined by one fast turn, smeared sideways for about 0.2 s. For a zoom, use one unbroken push.
- Long zoom on one scene: describe the scene in real units (cm) and draw every frame again at the size it is shown, instead of enlarging a finished picture. Pixels keep their size, and new detail appears as the camera gets closer.
- Seen from above, give each layer its own height (floor, table, body) and scale it by its distance to the camera. The zoom then has real depth.
- The closing view before the loop gets the same care as the opening: about 1.5 s, something in it moves or acts, and no label covers the body part.

## Hands and limbs

These fail most often, so draw them large and look at them.

- Large skin seen close up (finger, calf, sole): write one function that gives the height of the skin at (across, along) in real units, with nail, folds and creases as small bumps and dents. Take the light from the slope between neighbouring pixels. Use the same function for every finger in the picture, so they match.
- Blend left and right halves and every zone of that function softly. A hard switch shows up as a dark line or a square patch of colour.
- A lump under the skin (cramp, swelling) is one mound with a soft edge, a little off centre, with a groove on one side. A sharp edge looks like a ball stuck on the skin, two equal mounds look like a cleft.
- Bare leg from the side: use `drawLeg(o, hip, ankle, s)` and `drawShoe(o, ankle, turn, s)`, s = pixels per meter. Give hip and ankle, the knee is computed. Do not trace a new leg. Extend the tables in `lib/leg.mjs` if a pose looks wrong, so the next video gets the fix too.
- What makes a leg look real: the knee is a round end about 13 cm deep with a low kneecap, never a corner. The calf is the widest part below the knee (about 16 cm on a runner), it bulges only at the back, a third of the way down, and the shin stays nearly straight. The ankle is about half as wide as the calf.
- Shoe: about 30 cm long, a third of the foot length lies behind the front of the ankle. The sock comes out of the collar and follows the leg, the foam sole is a separate thick shape with a lifted toe. Not a slipper stuck on a round ankle.
- A low boot or shoe looks stuck on when its opening is narrower than the ankle or keeps the angle of the sole. Make the opening as wide as the ankle, turn it with the shin, let the sole follow the foot, and check it enlarged in every pose.
- Draw the bare leg alone in 4 or 5 poses (straight, slightly bent, 90 degrees, kneeling) and judge that before adding clothes and wounds: they hide mistakes from you, not from the viewer.
- Shorts end at mid-thigh, so the thigh and the calf can both be seen.
- Other limb seen whole (foot, arm): trace ONE outline of 30 or more points that includes the joints: knee, calf bulge, narrow ankle, heel, arch. Light it from a blurred copy of the shape in 5 or 6 hard steps without dither, then draw kneecap, tendon, muscle edge, ankle bone, toes and nails on top. A tube with a width per point reads as a sausage; keep that for a limb that is mostly hidden.
- Toes grow out of the foot. Start each toe far back under the skin of the foot, give it an outline only from the gap between two toes forward, and mix both skins behind that point. Toes that begin with their own outline look like claws or a shell glued on. From the outer side the little toe is nearest and lowest, and each next toe reaches further forward. From the inner side one thick big toe hides the others.
- View every new body part alone on a plain background at the three sizes the video uses (close, middle, far), without water, blood or labels over it. Do the same for the limb in the background: the closing shot often shows it large.
- Check the pose first: what does the body rest on, which way do knee and foot point, what is in front of what?
- Back of a hand, large and fingers up: use `bakeHand(s, {swell, curl, glove})` and `drawRelief`, s = pixels per millimeter. It is a left hand seen from the back; other views still have to be drawn.
- Hand in another pose: trace each part as its own outline (thumb, index finger, rest of the hand), give each a `relief`, add knuckles, creases and nails, then draw them from back to front. An object goes between the parts. `warp` in `drawRelief` squashes a finished part.
- A thumb must read as a thumb at once: clearly thicker than the fingers, a wide nail, one joint, a clear V-shaped gap between it and the index finger (dark curled fingers may fill it), and at least one more finger in view. A thumb of finger width lying along the index finger reads as a little finger.
- What makes a hand creepy: fingers that bend in an even arch like a hose, fingers too long, a big empty hole inside the grip, veins and deep creases drawn as lines. Bones run about 45 : 26 : 20 from knuckle to tip with a corner at each joint, idle fingers curl up behind the grip and fill it with dark skin, creases stay short and faint, and the tip touches what it holds.
- Accident with a tool: show it working once (hammer hits the nail), then the miss. Without that the viewer does not know what went wrong.
- Hand in another view: a wide palm first, fingers side by side from an arc of knuckles, different lengths, thumb from the side near the wrist, then nails and joint creases. Fingers fanning out of one point look like a spider.
- A break: shift the lower part sideways. A plain bend reads as a joint.

## People in the scene

For a situation that needs people (riding pillion, sitting on a bench). Crop above the shoulders: no heads.

- Pick one scale in pixels per meter and size everything with it. Adult: foot 0.27 m, shin 0.43, thigh 0.45, hand 0.19; motorcycle wheel 0.64, seat 0.78 high. A foot that is too big for the wheel makes the whole scene look wrong.
- Place the contact points first (seat, footrest, grip), then find the knee and elbow between them from the bone lengths. Limbs that just hang down read as someone standing next to the object.
- The first frame must show who is where and doing what. Zoom in only at the hit.
- Bent clothed limb: ONE outline from hip to cuff, so no line crosses the joint. Never lay a shin on top of a thigh: that reads as two sausages. The knee is a blunt corner, the back of the knee a sharp one.
- Sitting: back, buttock and thigh are one flowing line. The buttock bulges back past the lower back and lies flat on the seat. The top's hem lies over the hip; a thigh that starts as a round end in front of the torso reads as a sausage.
- Clothes: creases start at the inside of the bend and fan out 2 or 3 ways, thick at the pinch and thin at the end, with a lit edge below. A side seam that runs through the bend shows the form better than more folds. Keep the noise of `bakeFlesh` at 0.05 or less, or plain cloth gets camouflage spots.
- If the limb moves, build the outline from the joint positions and bake it again for each rounded position. Do not rotate a stiff piece over a fixed one.
- Small hands (under about 80 px) look broken even when every finger is there. Pick a pose people really use that keeps the hand out of sight: arms round the waist, with the sleeve turning round the far edge of the belly, no cuff at the end (a cuff there looks like a stump). Do not invent a pose to hide it, such as a hand in someone else's pocket. If the hand must be seen, make it large and follow "Hands and limbs".
- Check knees, hands and feet in a crop at 3x before the full render. At full size these mistakes are easy to miss.

## Clothes and machines

- Folds are shapes, not lines. `fold(o, path, width, tones)` steps along the ramp of the cloth: dark core, soft side, lit ridge. Start each fold where the cloth is pinched (hip crease, waist, under the arm). A dotted or thin single line reads as a scratch.
- Bent parts get more and wider folds, stretched parts almost none. Tie the width to the bend.
- Clothes stand off the body: the hem is wider than the limb and throws a shadow on the skin (`shade` with -1 or -2 below the hem). The shirt throws one on the shorts.
- Two or three things that a real garment has are enough: doubled hem with stitches, side panel with piping, a slit, mesh, sweat down the spine.
- Machines are built from parts with a job: feet, frame, profile, cover with seam and vents, screws, bracket, grip, warning colour. Give metal separate faces with `beam` instead of one soft blob, and let every post end in a boot or bracket.
- Use the parts that say what the machine is and keep them in frame (treadmill: belt with seam, foot rail with grip, motor cover, grip bar, red safety key).
- Background: the same kind of machine again, a window with a time of day, one row of coloured props. Blur it slightly, keep the floor in front sharp. Its colours must differ from skin and clothes at the edge of the body.

## Wounds

- Tissue never tears along a clean line. Give each side its own noisy edge, and let each muscle bundle end at another depth.
- Fill the layers: flat dead cells on top, round cells, a dark bottom row, a wavy membrane, capillary loops, a nerve, a vessel with moving cells, fat, muscle.
- Show the debris (loose cells, fat drops, sand, bacteria) and the stages: redness, fibrin and platelets, white cells, new tissue from the bottom up, scab, scar.
- A scar keeps the shape of the wound, inside and outside. The top skin layer grows back normal; the scar sits below it.
- Compare stills side by side with the reference video before calling it done.

## Depth inside the body
The inside has to look as alive as the outside. Check these before calling it done.
- Never leave a plain colour behind the cross-section. Draw the real place out of focus (sky and grass, operating lamps, a hospital window at night, a morning window): large simple shapes, box blur, then back to a limited dithered palette. Change it with the time jumps and let it drift slowly.
- Light comes from the open side: brighter near the surface, darker with depth and towards the sides. The object throws a shadow on the tissue next to it. Wet spots glint near the wound.
- Round the muscle bundles: light in the middle, dark between them.
- Tissue resists. Layers are dragged along with the tip, fibres stretch over it and snap one by one, fat bursts into drops, bone throws splinters, and a short ripple runs out from every hit.
- Swelling: stretch the fat, but draw vessels and nerves on top at their own width. Baked into the stretched tissue they turn into wide bands.
- An open hole is a tunnel, not a black gap: show its back wall with the same layers, curved and darker, light falling in, dust, clots, and torn fibres hanging from both sides.
- Hanging fibres need random side, length, angle and gaps. Mirrored pairs look like a fish bone.
- Healing in order: clots and a fibrin net, immune cells, builder cells pulling threads, new vessels sprouting from the healthy side (around bone and tendon, never across them), then woven tissue that fades into normal tissue. Uneven lines; a regular zigzag looks like knitting.

- Give the inside its own time: about 25 s for a deep injury, however long the opening is. Fill it with new events, not slower ones, and give each label about a second.
- Start inside with a short tour of the healthy layers: dim everything except the layer that is named. After that the viewer understands what gets destroyed.
- Follow the body's answer step by step, each with its own drawing: nerves fire, vessels bleed, squeeze shut, platelets plug the ends, a fibrin net forms, white cells eat germs.
- Give the repair as many visible steps as the damage: treatment, builder cells and new capillaries crossing the closed gap, new bone, new surface. While the inside heals, let the inset show the same body part from outside (stitches, old nail gone, new nail growing).
- Do not let a wound close by itself when the source says it needs surgery. Show the treatment (rinse, cover, graft, stitches).

## Nothing appears or breaks without a cause

Viewers notice when something is suddenly there, or suddenly in pieces, even if every still looks right.

- Breaking takes four visible steps: something pulls or bends it, a crack runs across it, it snaps with crumbs, and the pieces move on from exactly the pose they had. If a thing breaks twice, show what caused the second break too (tweezers tug twice, the cracks grow with each tug, then it crumbles).
- The label names the event at the moment it happens, not a stage later.
- Everything needs a way in and a way out: tools slide in from the edge, grip, work and leave; cells squeeze out of a vessel and go back into it; thread follows a needle and is pulled out later; a new background wipes in.
- Use one tool that goes from place to place, not a copy at every place.
- Looping particles (drops, bubbles, sparks, signals): compute when each one was born and skip those born before the event started. Otherwise a full cloud is there on the first frame. Grow each one from nothing and shrink it to nothing at the end of its life.
- Things that move along a line need positions between its points. Taking the nearest point makes them hop.
- If a speed changes over time, add up the distance. Multiplying time by the changing speed makes everything jump.
- Check it by measuring, not only with stills: hold the camera still, render every frame of the inside, and list the areas whose colours were nowhere within 3 pixels one frame earlier. Each hit on the list must be an impact, a cut or a wipe you planned. Split the time range over parallel processes.

## Impact timing and loop review

- Set one timeline of contact times and strengths for the outside action, slow-motion replay and score. Align the visible strike with the beat, not the start of the approach. At 120 BPM try successive strikes 0.5 s apart and their replay 1.5 s apart. Check rendered contact against the beat grid. Vary the strength; save the biggest accent for the deepest hit.
- Let the strike replace a drum hit. Leave space in the groove, lead in with motion sound, land the low hit and crack together, then stagger the release sounds as individual fibres give way. Match a brief camera push and recoil to the same strength, then let the camera settle. Show tension before release instead of adding more blood or constant shake.
- Derive each scar from its original cut in skin coordinates. Taper the ends, vary the width and preserve the skin underneath with a subtle raised highlight and shadow. Avoid uniform pink lines. Let the hand relax as the camera pulls back.
- Plan the return as one shot. Follow the same subject from the final close-up back to the opening framing. Ease its pose, scale and position together. Bring the moving object and its sound back in before frame zero, continuing their phase across the seam. Never jump to a separate opening shot just to pass the loop test.
- Check **every adjacent frame over the last three seconds**, including the seam. Compare sudden changes with neighboring frames and inspect outliers. Split the range over about four processes that run at the same time; one process needs minutes. The default `check` only compares the seam with the preceding step. For review, concatenate the last four seconds and the opening through the replay, with audio in the same order. Check the encoded file too; an inserted platform cover can change the first frames.

## Impacts
For anything that gets hit, squeezed, bitten or dropped: a face, hand, leg, or an object.
- Never cut straight from "about to hit" to "damaged". Use four beats: the threat arrives, contact is held in slow motion (about 0.7 s), the damage happens during that hold, then the part swings back and settles.
- During the hold show soft and hard: flesh dents around the object and ripples outward, a ball flattens, a door or a tooth stays rigid and the flesh gives way around it.
- Move the whole part, not only the contact point: a head tilts, a hand jerks, a leg swings. Let it overshoot once and fade out.
- Dent, wave and tilt are one per-pixel map over the baked part. Move the particle origin and the camera with it, or the damage slides off its place.
- Throw off what fits the part (spit, water, dust, blood) and leave a mark afterwards (redness, print of the object, swelling).
- Give each beat its own sound: hit, low rumble during the hold, crack at the damage, release.
- Use `studio(dur)` from `lib/beat.mjs` for the sound: music and effects have separate buses, effects lose their piercing highs, music dips a little under an effect instead of stopping, and the result lands near -14 LUFS. If effects cover the music, use `studio(dur,{fx:.62,duck:.1})`: `fx` is the level of all effects, `duck` is how far they turn the music down.
- Never leave the action silent: change the parts of the music with `groove([[from, to, 'parts']])`: thin before the hit, full after it.
- Inside the body, keep the same beat running, but muffled, as if heard through the body: low-pass the music bus at about 720 Hz, raise it a little to make up for the loss, and open the filter slowly during the repair. Effects stay clear. A bright tune there breaks the immersion, and only a drone and a heartbeat sounds like silence.
- Keep the drums inside the muffled mix. Drums split off, unfiltered and pushed forward came out far too loud, although the measured beat looked better. Change the beat in small steps and let the user compare versions by ear.
- Judge levels as a phone speaker plays them: high-pass the mix at 250 Hz, then compare the seconds. A low drone (about 50 to 100 Hz) disappears there. Give a heartbeat a short knock around 150 to 400 Hz.
- Make at least two moments where the effects are the drums: put the damage (bites, cracks) and the repair (layers, bones, stitches) on the 120 bpm grid (`grid(t)`, a sixteenth is .125 s) in the picture too, and give the accents a note from `chord(t)`. Lead into them with `riser`, and leave a short gap after the biggest hit.
- The hook must not get stiff because of the beat. Open with one single big hit (`boom`, strong flinch, close camera) and a quarter second without music, then let the attack speed up freely with only its accents on the grid, and bring the full music in when the damage is revealed.
- `node video.mjs audio OUT.wav` prints the level of music and effects for every second. Effects may be up to about 4 dB louder at the biggest hits; elsewhere music leads. Check loudness with ffmpeg `ebur128`.

## The hit seen from outside
The first two seconds decide whether the viewer winces. A dark ellipse with red dots on top of unchanged skin looks like a sticker. The skin has to react.
- `stab(b, x, y, {up, hole, tear, red, wet, k})` in `lib/flesh.mjs` bends the skin that is already drawn. Call it after the body part and before the object. `bloodRun(b, x, y, len, w)` draws a thick run with a dark edge, a highlight and a drop at the end.
- Order for something sharp: the skin is pushed up and held (about 0.2 s), the tip splits it, the widest part forces the hole open slowly (about 0.3 s), then it breaks free and the skin snaps back tight around the narrow part and wobbles.
- The size of the hole follows the width of the object at skin level in every frame.
- Tears have unequal lengths and angles. Even spikes look like a starfish. Show raw flesh inside, a pale torn edge on the lit side and a dark one on the other.
- Lines on the skin (veins, tendons, creases) bend away from the hole, and redness spreads around it.
- The object casts a shadow on the body, not on the sky. Blood wells up over its foot, runs down it along its length and drips off the end.
- Flying blood is many small drops with short tails, plus a few larger ones: some at the split, most when it breaks free. Spatter on the skin points away from the hole.
- The whole body part answers: fingers curl and spread, the hand is pushed, jerks, then trembles.
- Zoom in on the contact while the skin holds, pull back when it breaks free, and let the move into the body start at the hole itself.
- Damage has to explain itself in one still, without the frames before it. Torn skin starts on the body part with the same tones and no outline between them, wrinkles in the direction of the pull, tears off with raw flesh left behind, and the last fibres snap one by one. Loose lumps next to the object read as food.
- The wound, its blood and its fibres move with the body part in every frame, also when the part is squashed or pulled away.
- Show heat with smoke, redness and boiling cells, not with a transparent coloured oval.
- Separate repeated hits by about 0.3–0.5 s in slow motion. Show each press, split and release. Derive the mark from the moving tip in body-local coordinates, then carry it with the recoil. Vary length, depth and angle with the motion. Test each contact against its mark. Do not invent a jam or bone strike for a glancing pass.
- For several parallel cuts, show the section line crossing them in the inset. Preserve their count, order, spacing and relative depth inside. Use the right anatomy for the new site; changing the outside alone is not enough.
- Blunt, hot or cold damage has no hole, but the same order holds: contact, the skin resists, it gives way, the body part reacts.

## Faces
- Draw the whole head, not a mouth on blank skin: eyes, brows, nose, ears and jaw corners make the anatomy readable and carry the reaction.
- Proportions, front view: brow to nose base equals nose base to chin; the mouth line sits a third of the way from nose to chin; eyes are one eye-width apart.
- Bake one face per expression (calm, sees it coming, eyes shut, in pain) and keep the teeth at the same place in all of them.

## Cutaway overlays

Use `lib/kit.mjs` rather than redrawing these three elements separately. Check them together at phone size, including the watermark area.

- **Pointer:** For a label naming a visible feature, use `callouts(t, cam, rows)` with the actual camera and a target in scene coordinates. Update the target with the same deformation as the tissue each frame. The white line and outlined square must land on the named feature, not a nearby object. Show the full label on a dark plate for about 1.5 seconds or longer. To skip typing, pass only the active row with its start shifted one second earlier. Check the start, middle and end of each move.
- **Time:** Use `timeTag(t, rows)` with white icons and white text. Prefix every string with `> ` for normal or slow playback, `>> ` for time jumps or `<< ` for rewind, e.g. `> SLOW MO`, `>> MINUTES`, `<< REWIND`. The helper draws the arrows; do not substitute colored text or Unicode glyphs.
- **Mini player:** While visible, redraw the outside action from the same timeline as the cutaway. Match contact, recoil and healing. Compare several enlarged crops within each action: the subject must change, not just the marker or frame. Hide the inset if it has nothing useful to show.

## Status inset

The small picture in the corner gets looked at closely, so a rough icon of a few blocks is not enough.

- Reuse the detailed body part from the outside scene (nails, creases, veins, shading) instead of drawing a simpler second one.
- Use finer pixels than the main scene: a 112×136 buffer by default (up to 120×160 for a taller subject) with `inset(src, q, 2)`. The third argument is the screen size of one pixel, default 5.
- Scaling the drawing down drops parts of its outline. Redraw the outline afterwards, on every filled pixel that touches the background.
- Show the whole part with a margin: no cut-off fingertips, and the wound and the object in it both inside the frame.
- Give it a plain dark background with a faint grid, so it stands apart from the tissue behind it.
- Change it with every stage of the story: before, hit, object stuck, object cut, open wound, cleaned, bandage, scar. A bandage follows the outline of the body part and goes on turn by turn; it is not a flat rectangle.
- Check all the states side by side, enlarged, before the full render.
