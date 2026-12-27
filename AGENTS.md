# pixel-inside
Open source agent skill (MIT) that makes 9:16 pixel-art explainer videos from code.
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
From `skills/pixel-inside/examples/bone`: `node video.mjs still OUT.png t...`, `check`, `video OUT.mp4`. Run `check` on the example and the template after touching `lib/`, and `node lib/sprite.test.mjs` after touching the sprite tool, `node lib/leg.test.mjs` after touching the leg tool, `node lib/hand.test.mjs` after touching the hand tool, `node lib/view.test.mjs` after touching the zoom tool.

## Working rules
- No dependencies: Node standard library and ffmpeg only.
- Repo content in English. Conventional Commits, no AI attribution, commit or push only when asked.
- This repo holds only the skill. Videos, topics, view numbers and account decisions stay outside it; bring back only tools and rules that help any video.

## Status
- Drawing rules cover toes that grow out of the foot, and a visible cause for everything that appears or breaks.
- Impact review ties picture and percussion to shared beats, follows marks through healing and checks the entire return shot with sound.
- Repeated impacts track the contact path on the body and preserve cut order across views.
- Cutaway review covers tracked pointers, synchronized outside views and white time arrows.
- Visual review compares story and motion strips to a reference and checks that outside zooms preserve pixel size.
- v0.1 plus tools for flesh, hands, legs, surfaces, picture sprites, sound and upload files. GitHub repo is private for now.
- `lib/surface.mjs` has no test; `relief` and `warp` in `lib/hand.mjs` are only tested through `bakeHand`.
