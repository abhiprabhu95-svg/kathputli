# Sprite sheets and moving walls: the rules we use
Distilled from `craft_cycles.md` (animation craft), `repos.md` (GitHub tools) and `scroll_and_walls.md` (parallax, real murals), then tested on styles 18 to 24. Working scenes: `examples/`.

## 1. Paint the sheet (GPT Image `gpt_image_2_6`, high, 2k, 16:9, transparent, 2 credits)
1. Approve one full look frame first. It becomes the style reference for every sheet.
2. Attach two images: the look frame, and a pose guide from `python tools/sprites.py guide walk|run|jump guide.png`. The guide is black (near limbs) and hollow (far limbs). Coloured guides leak into the art.
3. Ask for eight drawings, 4 by 2, and write out all eight poses. Say NEAR and FAR, never left and right. Drawings 5 to 8 repeat 1 to 4 with the legs swapped, and say so in words for each.
4. Far arm and far leg one shade darker in all eight. "Exactly two arms and two legs." Same size, wide gaps, no shadow, no dust, no ground.
5. Walk: contact, down, passing, up. Run: contact, down, push off, in the air. Arms swing opposite to the legs.
6. The approved look names the paint: flat pigment for a wall, wet brush for ink, thumbprints for clay. Without it figures drift to storybook fur.
7. Trains and vehicles come back facing whichever way they like. Look, then run them that way.

**Repair once, never in a chain.** Image 1 = the sheet, Image 2 = the look (or the pose guide if legs are wrong):
> Correct this sprite sheet (Image 1) and keep everything else the same: the same eight drawings in the same 4 by 2 places, same sizes, same paint, transparent background. 1. [hands: four fingers and a thumb; feet: toes and heel, like Image 2, on the dark far limbs too]. 2. Drawing 6: [which limb, where]. Every drawing has exactly two arms and two legs.

If the same leg lands twice, describe drawings 5 to 8 one by one: which leg stands, which swings, which overlaps at the hip.

## 2. Cut and check: `python tools/sprites.py cut sheet.png dir name kind=walk`
Lines drawings up on the head, keeps one ground line, keeps the drawn bob and flight, measures the stride. It warns on the same leg landing twice, a drifting planted foot, a changing head size. Open the contact sheet and look too.
Props: `sprites.py parts sheet.png dir a,b,c`. Add `join=33` for dry brush, or strokes break into crumbs.

## 3. Move it
- **Distance picks the drawing, not time:** `actor.go(distance)`. Then feet cannot slide, even while speeding up.
- Speed = stride per drawing x standing height / frames held. Change the speed, not the hold.
- Drawings cut hard from one to the next. No blending.
- The world may move every frame while a drawing holds.
- Hold still 12 to 18 frames before the first step.
- Jump: crouch 2, stretch off 2, tuck at the top, reach down, squash 2 to 3, back into the run on a fresh contact.
- Obstacles sit at fixed places in the world. The jump is centred on the frame the figure meets one.
- Anything thrown follows an arc whose ends are measured from the hand, not guessed.
- Nothing may stop in mid air. A leap needs a landing.

| Look | Drawing held (24 fps) | Its own rule |
|---|---|---|
| Street cartoon | run 2, action 1 | bold outline, puffs stay behind on the ground |
| Rubber hose | one step per beat (120 a minute = 12 frames, 3 per drawing) | everything alive bends its knees on the beat |
| Ink brush | 2, edge breathes every 4 | faint repeats trail behind, splashes stay where the foot struck |
| Clay | everything on 2, camera too | cast shadow on every piece, tiny jitter |
| Egyptian wall | 3 | profile only, one shared ground line |
| Haveli fresco | 2, birds 3 | borders above and below run the whole way |
| Warli | 2 to 3 | stiff drawings, no squash, tilt instead |

## 4. A painting that moves on a wall
1. Everything is paint. The whole wall slides as one piece: no parallax, no blur, no shadow, no smears, no camera shake.
2. Paint the plaster blank. `tools/wallmaps.py` makes the relief and wear maps, `S.wall` lays pigment into them, so cracks run through the figures.
3. Starting values: paint strength .66 Egypt, .70 haveli, .95 Warli; wear .045 to .07; side light .15 to .2; relief 1.6, or .8 on smooth plaster.
4. **Reserve:** a thin line of bare plaster round each figure (`reserve: 9`), as painters left. It stops a figure melting into a painted tree.
5. **Guard:** less wear over faces (`w.guard`), or a crack eats an eye.
6. Borders and water repeat for the full length. Check that none ends before the clip does.
7. No gods, no sacred scenes. Name the tradition.

## 5. Depth for the other looks
Far layer .12 to .3 of the ground speed, middle .4 to .7, ground 1, blurred foreground 1.6. Mirror a strip to loop it (`tools/strip_join.py`). Mix far layers toward the sky colour.
Blurred props get their room from a padded picture (`padded` in `engine/sprite.js`). Padding inside the shader made them vanish on this graphics card.

## 6. Look before sending
- `python tools/strip.py clip.mp4 60 8 3 out.jpg x,y,w,h`: eight consecutive drawings of the legs. Drawings 3 and 7 must land on different legs.
- The same strip over every jump, throw, catch and landing.
- Sound comes from the same formulas as the picture (`examples/mix.py`), then earshot. It has caught a peacock that sounded like a cat.
- `guard.mjs` does not apply: these scenes have no joints. The strips replace it.

## Start a scene
`python tools/new_sprite_scene.py my-scene 7.5 m=a:walk wall=wall.webp --art art` sets up the folder (page, engine, pictures, silent track). Then copy the closest file from `examples/` as `scene.js` and change it.
