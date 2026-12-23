# Sprite sheets from image models: what the open-source tools do

Research date 2026-12-23. Everything was read on GitHub through the API. Nothing was cloned, installed or run, and no images were made.

**How to read this**
- [CODE] = read in source. [DOC] = the repo's own prompt, skill file or docs. [ISSUE] = a user or maintainer comment. [INFER] = our conclusion, untested.
- Thresholds are the authors' numbers, mostly tuned on small pixel or cartoon sprites. None has been tested on our art.
- Star counts are as seen on the day. They were not used as proof of quality.

## Repos

| Repo | Stars, last push | Licence | Use to us |
|---|---|---|---|
| [0x0funky/agent-sprite-forge](https://github.com/0x0funky/agent-sprite-forge) | 6961, 2026-12-05 | MIT | Best QC code, pose guide, honest test notes |
| [aldegad/sprite-gen](https://github.com/aldegad/sprite-gen) | 4809, 2026-12-20 | Apache-2.0 | Best on references, in-betweens, keying |
| [openai/skills, hatch-pet](https://github.com/openai/skills/tree/main/skills/.curated/hatch-pet) | n/a | Apache-2.0 (its LICENSE.txt) | Clean, short row prompt |
| [cayden970207/nb3-pixel-character-craft](https://github.com/cayden970207/nb3-pixel-character-craft) | 1532, 2026-12-18 | Unclear: GitHub says NOASSERTION, tool header says CC0/MIT | Same 2x4 sheet, on Nano Banana 3, with a mannequin pose sheet |
| [NO6KIKO/gorest-2d-animation-spritesheet-generator](https://github.com/NO6KIKO/gorest-2d-animation-spritesheet-generator) | 1570, 2026-12-06 | MIT | Gap-based cutting, HD ink-wash 4x2 example |
| [oliwenfly/game-sprite-gen-mcp](https://github.com/oliwenfly/game-sprite-gen-mcp) | 11 | MIT | Small, readable 8-frame checker with calibrated numbers |
| [zeveck/anim8gen](https://github.com/zeveck/anim8gen) | 2, 2026-11-06 | MIT | One image per frame, native alpha on GPT Image |
| [lovisdotio/falsprite](https://github.com/lovisdotio/falsprite) | 221 | None: ideas only | Prompt-only NxN grid |
| [tachikomared/character-animation-creator-skill](https://github.com/tachikomared/character-animation-creator-skill) | 387 | None: ideas only | Field notes on drift |
| [Clad3815/character-sprite-maker](https://github.com/Clad3815/character-sprite-maker) | not noted | Apache-2.0 | hatch-pet for any character (SKILL.md skimmed) |

Not read: zeikar/dotomata, P40-traveler/2Danimation-skill, mastas3/nano-banana-video, miles990/video-gif-studio, chenganhsieh/Sprite-Sheet-Diffusion (stale since 2025-03, no licence), gykim80/perfectpixel-studio (file list only; its centroid idea is credited inside sprite-gen). ToonCrafter (Apache-2.0), FILM (Apache-2.0) and ToonComposer (licence unclear) are in-between models: metadata seen only, not evaluated. No standalone write-ups were reviewed; the "write-ups" here are the repos' own docs.

## Where our current code stands

Our own pixel packer (`reference/pixel-example/pack_sprites.py`) [CODE]:
- Already right: connected components rather than equal cuts, loose bits joined to a nearby figure, one scale per sheet, premultiplied resize, head-based x for walk frames.
- **Every frame is cropped to its own box**, and only a horizontal anchor (`ax`) is stored. If the scene stands each crop on the ground by its bottom edge, the drawn bob, any float and any run flight are lost. The original y is not kept.
- Alpha is cut hard at 110 and again at 0.5. Right for pixel art, wrong for brush, clay and painted edges.
- Scale comes from the median crop height, so a raised arm or a crouch changes it.
- Loose parts under 150 px, or over 25 px away, are dropped silently.
- The only check is "eight figures, none tiny". No test for repeats, legs, scale drift or edge contact.

## 1. Prompts, layouts and references

**Two pictures with two jobs.** The strongest pattern in several repos: picture 1 is the approved character, picture 2 controls layout or pose.

- *hatch-pet* [CODE] `scripts/prepare_pet_run.py`, `row_prompt`: canonical base for identity, layout guide only for "slot count, spacing, centering, and padding". Then exact count, one pose per invisible slot, identity line, style line, scale and baseline line, action, clean-extraction line. Short and in a fixed order. The retry prompt is shorter still.
- *nb3-pixel* [DOC] `references/prompt-templates.md`: a 2x4, 4:3, 2K sheet. Image 2 is a grey mannequin sheet holding all eight poses; the prompt says to "Dress ALL 8" mannequins as the character. Bright limb = right, dark limb = left, plus a line telling the model that shading is pose coding only, so it is not painted in.
- *agent-sprite-forge* [CODE] `skills/generate2dsprite/scripts/plan_guide.py`: draws a stick-figure guide. Near limbs orange (255,122,0), far limbs blue (32,80,160), grey gutters, 15% safe box, ground line, root tick. The authors say it is opt-in and **not A/B tested**.
- *agent-sprite-forge* [CODE] `scripts/make_anchor_layout.py`: alternative picture 2 = the same accepted character repeated in every cell (height 0.66 of cell, feet at 0.82). Locks size. The docs warn it can weaken stride, and not to use it for jumps or falls.
- *sprite-gen* [DOC] `docs/directional-anchor-workflow.md`: the identity picture must hold **one single pose**. A row of frames as identity makes the model treat small movements as design changes. For a walk, do not feed one extreme stride either: the model repeats that leg phase.

**Leg angles in `plan_guide.py`** [CODE], (thigh, knee) in degrees, near leg / far leg. The second half swaps legs. Arms swing at -0.9 x thigh.

| Walk | Near | Far | Run | Near | Far |
|---|---|---|---|---|---|
| Contact | 24, 4 | -24, 18 | Contact | 30, 5 | -28, 75 |
| Down | 12, 22 | -20, 55 | Down | 5, 50 | -10, 110 |
| Passing | -4, 6 | 14, 70 | Passing | -15, 10 | 22, 95 |
| Up | -18, 4 | 26, 30 | Flight | -34, 35 | 36, 15 (lift 0.14) |

**Wording that matters**
- "Name legs NEAR and FAR, not left and right" [DOC] `references/animation-planning.md`. In a 2026-10-05 trial, left/right wording put the near leg forward in all eight frames.
- List all eight poses by cell, with the swap written out for frames 5 to 8 [DOC] `references/action-recipes.md`.
- State the grid as exact, one full body per cell, same size, same ground line, no empty cell. game-sprite-gen-mcp also cancels any other frame count in the brief [CODE] `src/spritegen/pipeline.py`.
- Give margins as shares of the cell: 15% each side (sprite-forge), at least 12% (gorest), 22% at the sides (sprikel-game-craft).
- Keep shadows, dust, trails, glow and motion blur out of the sheet. Every serious repo bans them; they break cutting and belong in their own layer.
- Do not mix actions in one raw sheet [DOC] sprite-forge.
- falsprite [CODE] `lib/fal.mjs` relies on wording alone (no guide, no leg names, no checks). It shows the floor, not the target.

**Transparent or keyed?** anim8gen [DOC] prefers real alpha from GPT Image 2.5/2.6 for soft edges and warns that faint haze can enlarge the figure's bounds. sprite-forge asks for flat colour and keys it itself. If transparency is requested in words, game-sprite-gen-mcp also bans a painted checkerboard. sprikel-game-craft reports that even writing "no white background" can bring white back.

**Grid or strip?**
- nb3-pixel: one 2x4 picture beats two 4-frame halves, which came back at different heights [DOC].
- hatch-pet and tachikomared: one strip per action. sprite-gen: 4 frames stable, 6 cautious, 8 advanced; 9 and 12 brought repeats and empty slots; image-made walk/run is marked experimental [DOC] `docs/states-and-frames.md`.
- [INFER] Keep 2x4. It suits a 2k canvas and has passed our first test. Go to one image per frame only for large, slow, acting-heavy moves.

**HD, non-pixel proof.** gorest [DOC] `public/generated/sources/ink_wash_wuxia_drinking_8f/IMAGEGEN_PROMPTS.md`: ink-wash character, 4x2, eight named poses, flat magenta. hatch-pet also lists clay, painterly and ink as supported styles.

## 2. Keeping the character identical

1. Approve one clean still first. Fix a near miss by editing it, one change at a time, not by re-rolling [DOC] sprite-forge `references/prompt-rules.md`.
2. Attach that still to **every** sheet. Never chain sheet to sheet [DOC] hatch-pet, character-sprite-maker, sprite-gen.
3. Repeat the full identity line every time; short recaps let the design move [DOC] sprite-forge `skills/video2dsprite/references/motion-prompts.md` (written for video prompts).
4. Name one-sided details as fixed: earring, bag, weapon hand. Mirror only after checking them [DOC] sprite-gen, hatch-pet.
5. Pilot one character with one action before making the set [DOC] nb3-pixel.
6. Store one scale for the character and apply it to all actions, allowed drift 0.08 [DOC] sprite-forge `references/processing.md`.
7. An approved run row may be attached as a rhythm reference only [DOC] sprite-gen.

## 3. Cut, key, align, scale, clean

**Cut**
- *Ownership* [CODE] sprite-forge `scripts/sheet_qc.py`, `ownership_slice`: label solid parts (alpha > 127, 8-connected). Each part goes whole to the cell holding most of its pixels. Soft pixels within 6 px follow it. All frames share one padded canvas, so original positions survive. This saves a foot or staff that crosses a line.
- *Real gaps* [CODE] gorest `scripts/normalize_spritesheet.py`: project alpha (> 24) onto rows and columns, cut at the middle of each empty gap, fall back to equal cells.
- *Seeds* [CODE] hatch-pet `scripts/extract_strip_frames.py`: parts at least 20% of the largest are figures; smaller ones attach; below 0.2% is noise.
- Avoid "keep largest part only": sprite-forge lost staff sparks that way while its checks passed [DOC].

**Key, when there is no alpha**
- [CODE] sprite-gen `sprite_gen/frames/extract.py`: distance to the key in the CbCr plane. 24 or less is clear, 72 or more is solid, soft ramp between. Despill 0.92 within a band of 100. Colour and coverage are resized separately to avoid pale rims.
- Purple residue on soft edges with a magenta key is a live complaint: sprite-forge issue #3 [ISSUE]. The practical advice there is to change key colour.
- [INFER] Use real alpha for our looks. If a key is needed, choose it by measuring the distance from the character's own palette. Do not default to green for Egyptian greens or magenta for Rajasthani pinks.

**Align**

| Anchor | Where | Verdict for us |
|---|---|---|
| Box centre | Common default | Bad: any arm or prop shifts it |
| Foot centroid, lowest 20% | sprite-gen default | Moves as the stride opens |
| Upper-body centroid, top 58% | gorest | Good for walks; hats and raised arms pull it |
| Columns filled at least 80% within 40-60% of body height | sprite-forge `torso_x` | **Best first choice** [INFER] |
| Alpha-weighted median column | sprite-forge PR #13 (proposal; merge status not checked) | Good fallback for thin or robed figures |
| Small overlap correction after anchoring, about 6% of canvas | game-sprite-gen-mcp `src/spritegen/sheet.py` | Useful, but fits to frame 1 |

- Vertical: one ground line per sheet row, and **keep the drawn bob**. sprite-forge's `registered` mode uses one scale and one offset for all; its docs say per-frame alignment erases bob, flight and jumps [DOC].
- Robust ground line [CODE] game-sprite-gen-mcp: lowest row where solid pixels fill at least 5% of figure width, so a toe tip or speck does not count.
- A large correction means a bad drawing. PR #13 suggests regenerating above roughly 8-10% of cell size.
- sprite-gen `scripts/dev/measure_align_sigma.py`: measure the spread of each anchor and choose the steadiest.

**Scale**
- One scale for all frames; never fit each frame to its cell [DOC] sprite-forge, gorest, nb3-pixel.
- Judge size by the **head**, not overall height: match the top 35% of the body at 0.90 to 1.10 in 0.02 steps; fail beyond 5% of the median [CODE] `sheet_qc.py`.

**Clean**
- Alpha 4 or less becomes 0. Remove faint islands with no solid alpha (32+) within 2 px. Ignore alpha 16 or less for all geometry. One fox sheet carried 67,907 px of invisible haze [DOC] sprite-forge `processing.md`.
- Resize in premultiplied alpha.
- Bleed edge colour under the clear pixels so filtering does not pull in black [CODE] game-sprite-gen-mcp. hatch-pet does the reverse and zeroes hidden colour. [INFER] For three.js either works **if** textures are premultiplied; bleed is the safer choice with straight alpha.

## 4. Checks and repairs

| Fault | Test | Source |
|---|---|---|
| Wrong count, empty cell | Count of large parts = 8 | several |
| Cut limb, spill | Solid pixels touching the sheet edge or owned by one cell but lying in another | `sheet_qc.py spill` |
| Repeated drawing | Best-shift silhouette overlap >= 0.95 **and** colour histogram difference <= 0.15 | `sheet_qc.py` |
| Same leg leads twice | Lead foot in frames i and i+4 must differ; far foot told apart by being darker | `sheet_qc.py` |
| Size drift | Head scale beyond +/-5% | `sheet_qc.py` |
| Sideways slide | Torso x drift | `sheet_qc.py` |
| Rows at different heights | Compare ground line of row 1 and row 2 | `sheet_qc.py` |
| Bad loop join | Frame 8 to 1 change > 1.5x the median step | `sheet_qc.py` |
| Stalled or jumpy | Step spread (max-min)/mean > 0.85; seam > 2.5x mean | game-sprite-gen-mcp `coherence.py` |
| Different figure | Area off > 35%, aspect off > 30%, overlap with frame 1 < 0.45. Good samples: 13%, 16%, 0.61 | same |
| Rotten alignment | RMS drift > 4 px; good about 1.7, bad 6.4+ | same repo, `pipeline.py` |

**Limits.** sprite-forge says its thresholds come from one fox sheet plus synthetic tests, and that numbers do not equal approval [DOC] `docs/known-limitations.md`. An earlier identity gate wrongly rejected 18 of 24 good video takes [DOC] `docs/validation-2026-10-06.md`. So: hard-fail only count, empty, cut and spill; everything else is a warning for a person. Always look at a contact sheet, an onion-skin overlay and the loop at playing speed.

**Repair ladder** (assembled from the repos' separate rules)
1. Alignment only: fix in code, whole pixels.
2. One bad drawing: edit it with the approved still plus its two neighbours, ask for exactly one full-body pose, rescale to the neighbours' average, set on the ground line. sprite-gen saw an in-between return 14% larger, hence the rescale [CODE/DOC] `sprite_gen/effects/interpolate.py`, `docs/frame-interpolation.md`.
3. Second half repeats the first: regenerate frames 5-8 only, attaching 1-4 and the guide [DOC] sprite-forge. nb3-pixel found separate halves can differ in height, so re-check head scale.
4. Two or more unrelated faults: regenerate the sheet. Do not hide them with timing [DOC] sprite-gen `docs/qa-motion.md`.
5. Reorder or drop frames from several takes; sprite-gen calls this its most reliable humanoid route [DOC] `docs/locomotion-curation.md`.

Mask editing: sprite-gen treats masks as real inpainting on Gemini / Nano Banana, but only as guidance on OpenAI [DOC].

## In-betweens, video and timing

- **Drawn in-betweens beat optical flow for drawings.** sprite-gen retired RIFE for sprite appearance changes because it cross-faded, but keeps it for video-derived loops [DOC].
- **Video then sample.** sprite-forge moved characters to image-to-video in 0.4.0. An early issue #1 comment says heads grew when sheets walked, and video fixed it [ISSUE]. But its own validation needed 44 clips for six actions, with colour bleed on fast legs and a sword changing shape, and says the image-model fox "reads livelier" [DOC]. [INFER] Fallback only, for complex human action.
- **Walk phase from distance** [DOC] sprite-forge `references/runtime-integration.md`: frame = distance / stride, not clock time. When the ground stops, the walk stops.
- **Holds.** Hold key poses and impacts longer instead of drawing duplicates; never ping-pong a walk [DOC].
- [INFER] At 24 fps: 8 drawings on 3s = 1 s cycle (walk); on 2s = 0.67 s (run or brisk walk). Ground travel per cycle = 2 steps, measured between planted feet in the contact frames. Hold the sprite's screen position on the same 2s or 3s as the drawing if foot slide shows during a held pose, or let the scroll step with it.
- Never dissolve two sprites as separate layers; mix them in one draw, or the background shows through [DOC].

## 5. Licences

- Safe to adapt with notice kept: sprite-forge, gorest, game-sprite-gen-mcp, anim8gen (MIT); sprite-gen, hatch-pet, character-sprite-maker (Apache-2.0: keep licence and notices, mark changes).
- Check first: nb3-pixel-character-craft. Redraw our own mannequin sheet rather than using its files.
- Ideas only: falsprite, tachikomared (no licence).
- [INFER] The checks above are short enough to write fresh from the description, which avoids carrying code across.

## 6. What fails in practice

- Legs do not alternate (sprite-forge trial, nb3-pixel notes, tachikomared).
- Heads or bodies grow between frames or halves (issue #1, nb3-pixel).
- Body slides sideways even with feet aligned (sprite-forge PR #13).
- Magenta or purple fringe (issue #3).
- Sheets rejected for touching edges (issue #10).
- Missing frame crashes the tool (nb3-pixel issue #1).
- Model ignores slots; seen with Grok (sprite-gen `docs/troubleshooting.md`).
- Users disappointed that "pixel art" is not on a true grid (nb3-pixel issue #4). Not relevant to painted looks.
- Positive report: a fixed style card solved one user's consistency trouble (nb3-pixel issue #2).

GitHub Discussions were empty for the three largest sprite repos, so this rests on issues, PRs and the authors' own notes.

## Notes per look [INFER, untested]

- **Bold outline cartoon:** all checks should work. Keep outline width equal across sheets by never rescaling one sheet much more than another.
- **Rubber hose:** hands and feet are similar shapes; far limbs a shade darker matter most here. Head-scale test may misfire on deliberate squash.
- **Ink brush:** real alpha only. Lower the solid threshold; dry-brush gaps split one figure into many parts, so join before counting. Outline boil is welcome, size change is not.
- **Clay:** ban cast shadow; add contact shadow in the scene. Keep light direction fixed in the prompt; never mirror.
- **Egyptian and Rajasthani murals:** profile figures suit side-scrolling. Lock the pose convention (profile head, frontal eye and shoulders) as identity. Paint the figure without wall texture; put cracks and plaster over everything in the scene, fixed to the wall, so texture does not swim with the figure.
- **Long robes, saris, dhotis:** legs vanish, so leg tests fail. nb3-pixel's fix is a slit hem and contrast between cloth, legs and shoes. Otherwise animate the hem and judge by eye.
- **Warli:** stick limbs defeat the 80% column test and minimum-area filters. Use the median column, close small gaps, keep tiny parts. A code-drawn rig may beat a sheet.
