# pixel-inside

An agent skill for making pixel-art "what happens inside" videos for TikTok, Reels and Shorts. Pictures and sound come from code: no video model, no npm install. A reference picture for a familiar object, such as a motorbike, is optional.

![Frames from the broken bone example](docs/preview.png)

## Use it

Needs [Node](https://nodejs.org) 20+ and [ffmpeg](https://ffmpeg.org).

```bash
git clone https://github.com/JastinXyz/pixel-inside
cp -r pixel-inside/skills/pixel-inside ~/.claude/skills/
```

Then ask Claude Code: `make a pixel-inside video about a cavity being drilled`.

## Render the example

```bash
cd pixel-inside/skills/pixel-inside/examples/bone
node video.mjs still frames.png 0.5 6.4 10.6 18 23   # a few frames, about a second
node video.mjs check                                  # blank frames and loop seam
node video.mjs video bone.mp4                         # full render
```

## What is inside

| Path | What |
|---|---|
| `skills/pixel-inside/SKILL.md` | Workflow and rules the agent follows |
| `skills/pixel-inside/references/` | How to pick a topic, structure 32 s, and draw |
| `skills/pixel-inside/lib/` | Rasterizer, camera, transitions, labels, picture-to-sprite converter, chiptune synth, encoder |
| `skills/pixel-inside/template/` | Smallest complete video to start from |
| `skills/pixel-inside/examples/bone/` | Full example: a broken bone healing |

The bone example is simplified for a general audience and is not medical advice.

Videos made with it: `@unrendered.lab` on TikTok and Instagram.

## License

MIT
