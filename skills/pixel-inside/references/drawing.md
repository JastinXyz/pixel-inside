# Drawing

`lib/engine.mjs`: `Buf` with `px bl rect poly line stroke disc ell ring ball cap spr`, plus `spline cells ramp noise hash ss lerp mix text`.
`lib/kit.mjs`: `blit keys shake wipe burst brackets glitch rewindFx timeTag callouts inset synth main`.

## Look

- Every shape: 4-6 step color ramp, light from the top left, dithered by `ramp`, dark outline tinted toward the hue (never pure black).
- Tissue: `cells()` bakes Voronoi cells once. Bake static texture at startup, animate by sampling it with an offset.
- Outside is bright (sky, teal, warm skin). Inside is saturated on dark. Put pale things against dark red.
- Growth and decay: compare a per-pixel order (noise + distance) with a 0..1 progress value.
- Swarms: position is a formula of `i` and `t`, with `hash(i, n)` for variety.

## Layout (1080x1920)

- Time tag top left at y 140, inset top right, labels between y 330 and 1450. Apps cover the bottom 370 px and the right edge.
- Font is uppercase A-Z, 0-9 and a little punctuation. Unknown characters are skipped silently.

## Hands and limbs

These fail most often, so draw them large and look at them.

- Limb: one continuous shape through points with radii, shaded across its width. Stacked capsules look like knees.
- Hand: a wide palm first, fingers side by side from an arc of knuckles, different lengths, thumb from the side near the wrist, then nails and joint creases. Fingers fanning out of one point look like a spider.
- A break: shift the lower part sideways. A plain bend reads as a joint.
