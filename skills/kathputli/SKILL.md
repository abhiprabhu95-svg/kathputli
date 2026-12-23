---
name: kathputli
description: 'Kathputli: painted puppets animated in code. An image model paints the character, parts, mouths, props and sets once; HyperFrames and three.js move them, so scenes and dialogue cost no video-generation credits. Covers jointed paper puppets, pop-up dioramas, talking characters with Hindi, Hinglish or English lip sync, shadow theatre, pop-up books, papercut lightboxes, folk scrolls, matchbox art, comic panels, felt, toy theatre, tin toys, truck art, moving wall paintings (Egyptian, haveli fresco, Warli) and sprite-sheet side-scrollers (pixel, street cartoon, rubber hose, ink brush, clay). Use when the user invokes /kathputli, asks for paper puppet, cut-out, diorama, shadow puppet, pop-up book, toy theatre, moving mural, sprite sheet or side-scroller animation, or wants a painted character to move or talk without video generation.'
user-invocable: true
---

# Kathputli
The model paints, the code pulls the strings.

Read before building: `reference/craft.md` (working rules), `reference/lessons.md` (mistakes already made, so you skip them) and the style's row in `styles/INDEX.md`. For side-scrollers and moving walls also read `reference/sprites/RULES.md`.
Background: `reference/research_report.md`.

## First: show the styles
Before any pitch or question, show the picker: `styles/picker.html`, sent as a file the user can open, or opened in their browser. It shows every look moving, numbered. Where a page cannot be shown, use `styles/picker.jpg`.
Then one short line: ask for a number or a name, and say which one you would pick if there is a brief. Wait for the answer.
Skip this when the message already names a look, or continues a video in progress.

**Styles are open.** A style is a look and a way of moving, nothing else. The brief brings the subject, the story and the words. The monkey, the bear and the mango in the previews are samples: never carry them, or what they do, into someone's project. Any style can carry a product, a person, a place, a number or an idea.

## Workflow
1. **Pitch in chat:** style, setting, cast, beats, script. Wait for a yes.
2. **Sheets:** design sheet, then parts sheet (`reference/sheets.md`). Quote the cost of every paid step first, and get the sheets approved before spending on anything else.
3. **Voice first** if anyone talks: `tools/voice.py`, then `tools/lips.py`. The picture is timed to the finished voice.
4. **Cut** the sheets into parts: `tools/cut_animal.py` and `tools/cut_hands.py` for animals, `tools/sprites.py` for sprite sheets, `reference/cutting-example/` for a jointed human.
5. **Scene:** `tools/new_scene.py` or `tools/new_sprite_scene.py` sets up a folder. Write one `scene.js` in which everything is a pure function of time, with cue times in one `CUE` object shared by picture and sound. Start from the closest file in `reference/scenes/` or `reference/sprites/examples/`.
6. **Guard before any render** of a scene with joints: `node tools/guard.mjs <scene folder>`. It plays the whole scene and saves a ringed picture of each fault. Do not render until it says clean. Silence a fault with `GUARD.ok` only when two parts are sewn together by design.
   Then look up close at what it cannot judge: which way an elbow bends, which way a hand faces, how a prop is gripped.
7. **Sound:** voice on top at about -16 LUFS, effects 10 to 17 dB under it. `tools/mixlib.py` places effects on the same cue times as the picture.
8. **Render:** `npx --yes hyperframes@0.10.56 render -f 24 -q high --browser-gpu -o out.mp4` from the scene folder, in the background. Check strips of the render itself (`tools/strip.py`), then send.

## A scene in short
```js
window.SCENE = { DUR: 7.5, CUE: {}, async init(canvas) { /* load art, build cards */ }, draw(t) { /* place everything for time t */ } };
```
No clocks, no randomness without a seed, no state carried from one frame to the next.

## Files
- `engine/paper.js`: cards, lens blur, soft shadows, puppet with bendable sleeves, mouths and eyes. `engine/animal.js`: animal rig. `engine/act.js`: mouth from the voice, nods, blinks, breath, moves with wind-up and settle.
- `engine/flat.js`: flat stage for print, scroll, comic, papercut and felt looks. `engine/sprite.js`: sheets, walls, scrolling strips.
- `engine/guard.js` + `tools/guard.mjs`: the joint guardrail. Load `guard.js` before `paper.js` and register props with `GUARD.part(name, mesh)` and floors with `GUARD.stand(...)`.
- `tools/`: every script explains itself in its first lines.
- `styles/`: `styles.json` holds the rows, `INDEX.md` the recipes, `tools/picker.py` builds the picker.
- `reference/scenes/`: the scene code behind the previews, to read and borrow from.

## Talking, in short
Write Hindi in Devanagari and English words in Latin letters. Eight mouth drawings (A to H) on one sheet. Mouth on every frame and slightly early, body on every second frame. Face call: `head: { mouth: V.mouth(t), eyes: "Blink" | "Down" | "Smile" | "Up" | "Left" | "Right" | "None" }`.

## Adding a look
Build one clip, add a row to `styles/styles.json` (next free number, never renumber, look and movement only), put the film in a folder and run `python tools/picker.py --cut --lab <that folder>`.
