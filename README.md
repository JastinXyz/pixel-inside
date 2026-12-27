<div align="center">

<img src="docs/title.png" width="480" alt="pixel-inside">

**Name an accident. Get a pixel-art video of what it does inside the body.**<br>
A skill for Claude Code, Codex and other coding agents.<br>
Pictures, music and sound all come from code.

<img src="docs/demo.gif" width="100%" alt="Four videos side by side: a zipline burn, a werewolf hand, a bare hand in space and a kraken, each shown from outside and then from inside">

</div>

## <img src="docs/icons/play.png" width="28" height="28" align="top" alt=""> Watch the videos

**unrendered.lab** · Everyday accidents &nbsp; <a href="https://www.tiktok.com/@unrendered.lab"><img src="docs/icons/tiktok.png" width="20" height="20" align="top" alt=""> TikTok</a> &nbsp; <a href="https://www.instagram.com/unrenderedlab/"><img src="docs/icons/instagram.png" width="20" height="20" align="top" alt=""> Instagram</a>

<a href="https://www.tiktok.com/@unrendered.lab"><img src="docs/unrendered-lab.png" width="100%" alt="Covers: hangnail, Everest in shorts, boat propeller, bare hand in space, zipline"></a>

**unshadedlab** · Superpowers and monsters, if they were real &nbsp; <a href="https://www.tiktok.com/@unshadedlab"><img src="docs/icons/tiktok.png" width="20" height="20" align="top" alt=""> TikTok</a> &nbsp; <a href="https://www.instagram.com/unshadedlab/"><img src="docs/icons/instagram.png" width="20" height="20" align="top" alt=""> Instagram</a>

<a href="https://www.tiktok.com/@unshadedlab"><img src="docs/unshadedlab.png" width="100%" alt="Covers: zombie bite, vampire, laser eyes, kraken, werewolf"></a>

## <img src="docs/icons/make.png" width="28" height="28" align="top" alt=""> Make your own

Add the skill. It works with Claude Code, Codex, Cursor, Gemini CLI, OpenCode and other coding agents:

```bash
npx skills add JastinXyz/pixel-inside -g
```

Then ask your agent:

```text
make a pixel-inside video about a cavity being drilled
```

<table>
<tr>
<td width="33%" align="center" valign="top">
<img src="docs/icons/ask.png" width="48" alt=""><br>
<b>You name the accident</b><br>
Your agent checks the facts and plans the story
</td>
<td width="33%" align="center" valign="top">
<img src="docs/icons/look.png" width="48" alt=""><br>
<b>You approve the frames</b><br>
Say what looks wrong before the full render
</td>
<td width="33%" align="center" valign="top">
<img src="docs/icons/film.png" width="48" alt=""><br>
<b>You get the files</b><br>
Looping video, cover and caption, ready for TikTok and Instagram
</td>
</tr>
</table>

You need [Node](https://nodejs.org) 22.20+ and [ffmpeg](https://ffmpeg.org). Watch the video with sound before you post: your agent cannot hear it.

## <img src="docs/icons/bone.png" width="28" height="28" align="top" alt=""> Render the included example

A broken bone, from the snap to the healed arm. Simplified, not medical advice.

<img src="docs/preview.png" width="100%" alt="Six frames from the broken bone example">

```bash
git clone https://github.com/JastinXyz/pixel-inside
cd pixel-inside/skills/pixel-inside/examples/bone

node video.mjs still frames.png 0.5 6.4 10.6 18 23   # a few frames
node video.mjs check                                 # blank frames and loop seam
node video.mjs video bone.mp4                        # full render
```

## <img src="docs/icons/folder.png" width="28" height="28" align="top" alt=""> Find your way around the code

To see how a video is made, start with [`SKILL.md`](skills/pixel-inside/SKILL.md). To make one by hand, copy [`template/video.mjs`](skills/pixel-inside/template/video.mjs).

```text
skills/pixel-inside/
├── SKILL.md               the workflow your agent follows
├── references/
│   ├── story.md           pick a topic and pace the video
│   └── drawing.md         draw, animate and mix the sound
├── lib/
│   ├── engine.mjs         draws the pixels
│   ├── view.mjs           keeps pixels the same size while the camera zooms
│   ├── kit.mjs            camera, transitions, labels and video export
│   ├── beat.mjs           music and sound effects
│   ├── flesh.mjs          skin and wounds
│   ├── hand.mjs           a hand, bare or gloved
│   ├── leg.mjs            a leg and a running shoe
│   ├── surface.mjs        cloth and metal
│   ├── sprite.mjs         turns a photo into pixel art
│   └── publish.mjs        makes the TikTok and Instagram files
├── template/              the smallest complete video, copy this to start
└── examples/bone/         the broken bone video
```

## Support

The skill is free. If it made you wince, you can [buy me a bandage on Ko-fi](https://ko-fi.com/unrenderedlab).

## License

[MIT](LICENSE)
