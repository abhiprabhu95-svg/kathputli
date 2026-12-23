# Animal puppets
Files: `tools/cut_animal.py` (sheets to pieces), `engine/animal.js` (rig), `engine/guard.js`. Load order: guard, paper, animal, act.
**Sheets (6 credits a character):** design; parts (head, body, scarf / one-piece arm ending in a wrist band, one-piece leg with foot, tail, four hands), light-grey ground; twelve heads in 3 rows of 4 (mouths A-D / E-H / blink, happy, surprise, sly).
**Settings file:** see `reference/scenes/cut_settings_monkey.json`. `gaze: false` when pupils touch the eye outline (dark-faced animals); the eyes then stay painted in.
**Rig:** `PAPER.animal(tex, rig, proportions)`; proportions live in `cast.js` (example in `reference/scenes/cast.js`). `.pose({lean, sq, bob, hip, head:{mouth, eyes, gaze, tilt}, A:{to, side, hand, turn, z}, B, feet, tail})`.
## Rules learned
- Arms, legs and tail are one bendable strip. No elbow or knee seam exists, so none can break.
- `to` is the wrist, not the fingertips. Keep it at least 0.55 of the arm length from the shoulder or the elbow pinches.
- A stretched arm thins only between shoulder and wrist; the wrist band keeps its width.
- Arms stay behind the scarf and chin. A held prop is its own card in front of the paw.
- A reaching or pointing hand must clear the ear: test the silhouette.
- Chest pat uses the hand on the side away from the scarf tail, wrist low, `turn` about 1.
- Upset lines never use the smiling mouths (A, B, C, H): map them to E, G, F.
- Characters do not cast shadows on a far painted backdrop. Put one soft oval under the feet.
- Two characters of different size: place the prop clear of the big one's head before posing the reach.

## Hands
One more sheet per character: hands pointing down, back views (rest, side, flat, pointing) plus hold and lift. Cut with `tools/cut_hands.py` and a small json (see `reference/scenes/cut_settings_hands.json`): names, own-cuff row, tuck. `cut_animal.py` also saves `armRoot.png`, the whole arm that hangs behind the body. In a pose: `A: {to, hand, aim, z}`. A held round prop: hand "Hold", `z: 6`, prop placed with `puppet.inPaw()`.
After `cut_animal.py` and `cut_hands.py`, run `tools/fit_arm.py` (straight arm, square cuff) and `tools/long_wrist.py` for palms, then copy the new sizes and pins from `rig.json` into the scene's `data.js`. `aim` is the direction of the fingers; the engine bends the forearm to reach it.
