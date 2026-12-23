![Kathputli](skills/kathputli/styles/brand/sign.png)

# Kathputli

Painted puppets, animated in code. A Claude Code skill.

An image model paints a character, its parts and its world once. After that, code moves everything: walks, gestures, camera, lip sync. New scenes and new dialogue cost no video-generation credits, and every frame can be changed.

Kathputli (कठपुतली) is the string puppetry of Rajasthan: *kath* is wood, *putli* is doll.

![All 21 looks](skills/kathputli/styles/picker.jpg)

## What it does

- **21 looks:** paper puppet, pop-up diorama and book, toy and shadow theatre, papercut lightbox, folk scroll, matchbox, comic, felt, Kaavad box, tin toy, truck art, pixel, three moving walls and four cartoon side-scrollers.
- **A visual picker.** Claude shows you every look moving, and you answer with a number.
- **Talking characters** in Hindi, Hinglish or English, from an ElevenLabs voice and eight mouth drawings.
- **A guard** that plays a scene before rendering and flags torn joints, sliced limbs, hovering feet and hands that miss their prop.
- **Sprite sheet tools:** a pose guide for the image model, then a check for the usual faults (same leg landing twice, sliding feet, changing size).

A style is only a look and a way of moving. Your brief brings the characters and the story.

## Install

```
/plugin marketplace add abhiprabhu95-svg/kathputli
/plugin install kathputli@kathputli
```

Or copy `skills/kathputli/` into `~/.claude/skills/`. Then type `/kathputli`.

## You need

- Node 22 or newer, Chrome, ffmpeg, and Python 3.10 or newer with `pip install -r skills/kathputli/requirements.txt`
- An image model. The prompts were written for Nano Banana (characters and sets) and GPT Image (sprite sheets).
- For voices: an ElevenLabs key in `ELEVENLABS_API_KEY`

Sound effects are not included. Put your own `name.mp3` files in an `sfx` folder beside your scenes.

## Try it without spending anything

Two finished scenes are included, silent.

```
python skills/kathputli/tools/kit.py libs examples/rubber-hose
cd examples/rubber-hose
npx --yes hyperframes@0.10.56 render -f 24 -q high --browser-gpu -o out.mp4
```

`examples/paper-puppet` works the same way and has joints, so the guard runs on it too:

```
python skills/kathputli/tools/kit.py libs examples/paper-puppet
node skills/kathputli/tools/guard.mjs examples/paper-puppet
```

## Layout

```
skills/kathputli/
  SKILL.md      what Claude reads
  engine/       paper, animal, flat and sprite engines, acting, guard
  tools/        cutting, voice, lip sync, scene setup, checks, mixing, picker
  styles/       picker, previews, one row per look
  reference/    craft rules, lessons, research, scene code for every look
examples/       two scenes that render as they are
```

## Licence

MIT for the code and docs. Third-party parts are listed in [NOTICE.md](NOTICE.md).
