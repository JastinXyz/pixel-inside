# pixel-inside

An agent skill that makes pixel-art "what happens inside" videos for TikTok, Reels and Shorts. You name a topic, and your coding agent draws the accident, zooms into the body, and shows the damage and the healing.

Pictures, music and sound effects all come from code. There is no video model, no render fee and nothing to install from npm.

## Made with it

**unrendered.lab**: what everyday accidents do inside your body.<br>
[TikTok](https://www.tiktok.com/@unrendered.lab) · [Instagram](https://www.instagram.com/unrenderedlab/)

[![Five unrendered.lab covers: propeller, space, Everest, zipline and hangnail](docs/unrendered-lab.png)](https://www.tiktok.com/@unrendered.lab)

**unshadedlab**: what superpowers and monsters would do to a real body.<br>
[TikTok](https://www.tiktok.com/@unshadedlab) · [Instagram](https://www.instagram.com/unshadedlab/)

[![Five unshadedlab covers: laser eyes, werewolf, zombie bite, vampire and kraken](docs/unshadedlab.png)](https://www.tiktok.com/@unshadedlab)

## Use it

You need [Claude Code](https://claude.com/claude-code), [Node](https://nodejs.org) 20+ and [ffmpeg](https://ffmpeg.org).

```bash
git clone https://github.com/JastinXyz/pixel-inside
mkdir -p ~/.claude/skills
cp -r pixel-inside/skills/pixel-inside ~/.claude/skills/
```

Then ask Claude Code:

> make a pixel-inside video about a cavity being drilled

The agent researches the topic, shows you still frames to approve, then renders:

- a clean 1080x1920 video at 60 fps, about 32 seconds, that loops
- a TikTok and an Instagram version, with your handle as a watermark if you want one
- a cover, and a caption written for search

Watch it once with the sound on before you post. The agent cannot hear the audio.

## Render the example

The repo includes one full video, a broken bone healing:

![Frames from the broken bone example](docs/preview.png)

```bash
cd pixel-inside/skills/pixel-inside/examples/bone
node video.mjs still frames.png 0.5 6.4 10.6 18 23   # a few frames
node video.mjs check                                  # blank frames and loop seam
node video.mjs video bone.mp4                         # full render
```

It is simplified for a general audience and is not medical advice.

## What is in the repo

Everything is in `skills/pixel-inside/`:

| Path | What |
|---|---|
| `SKILL.md` | Workflow and rules the agent follows |
| `references/` | How to pick a topic, structure the story, draw and mix the sound |
| `lib/` | Drawing engine, camera, flesh, hands and legs, labels, music and sound effects, upload files |
| `template/` | Smallest complete video to start from |
| `examples/bone/` | The broken bone video |

## License

MIT
