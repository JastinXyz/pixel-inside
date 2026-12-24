# pixel-inside
Open source agent skill (MIT) that makes 9:16 pixel-art explainer videos from code. Used to produce `@unrendered.lab`.
Edge over AI video tools: deterministic, free to render, consistent style.

## Keep the docs current
- A change to behavior, layout or commands updates the matching doc in the same commit.
- Before ending a session: update Status, append one line to docs/session-log.md.

| Doc | Read when |
|---|---|
| skills/pixel-inside/SKILL.md | always: it is the product |
| docs/decisions.md | before changing direction |
| docs/roadmap.md | picking the next task |

## Commands
From `skills/pixel-inside/examples/bone`: `node video.mjs still OUT.png t...`, `check`, `video OUT.mp4`. Run `check` on the example and the template after touching `lib/`, and `node lib/sprite.test.mjs` after touching the sprite tool, `node lib/leg.test.mjs` after touching the leg tool, `node lib/hand.test.mjs` after touching the hand tool.

## Working rules
- No dependencies: Node standard library and ffmpeg only.
- Repo content in English. Conventional Commits, no AI attribution, commit or push only when asked.
- Finished videos, covers and captions live outside the repo in `../unrendered-lab/`.

## Status
- v0.1 built: lib, template, bone example. GitHub repo is private for now.
- Second video (scooter engine on a dyno) done. It added `lib/sprite.mjs` and the "Outside scenes" rules.
- Videos three (eardrum), four (shark bite), five (finger in a door), six (knocked-out tooth), seven (step in lava), eight (airsoft BB in the eye), nine (lightning strike), ten (stepping on glass), eleven (hand in liquid nitrogen), twelve (bare hand in space), thirteen (car over a foot), fourteen (arrow through the hand), fifteen (bare hand on asphalt), sixteen (hand in a hydraulic press), seventeen (foot in piranha water), eighteen (hand in hot oil), nineteen (bug in the ear) and twenty (foot in motorcycle spokes) done, all drawn fully in code. Five added `lib/flesh.mjs`, six its `grain` option. Twenty-one (bare knee on a treadmill) is rendered and added `lib/leg.mjs` and `lib/surface.mjs`.
- Video 22 (bare hand in space, remake of 12) is rendered and waits for the user to review it with sound. It added `lib/hand.mjs`.
- Video 23 (hammer on a thumb) is rendered and waits for the user to review it with sound. It split `relief` out of `lib/hand.mjs`, so other hand poses can use it.
