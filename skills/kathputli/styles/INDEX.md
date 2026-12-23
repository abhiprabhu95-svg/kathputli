# Styles
A style is a look and a way of moving. Subject, story, setting, mood, language and length come from the brief. Do not write a character, a plot or a verb like "fight" into a card.
Look and movement of each style: `styles.json`. Art cost is a rough guide for a first set with an image model at about 2 credits a sheet. Numbers have gaps: those looks were dropped, and numbers are never reused.

| n | Style | How it is built | Scene code | Art credits |
|---|---|---|---|---|
| 1 | Paper puppet | `paper.js` or `animal.js` puppet on twos, front light, lens blur | `01_paper_puppet.js`, talking: `01b_talking_puppet.js` | ~13 |
| 2 | Pop-up diorama | Hinged cards on a spring, five or more layers, camera between them | `02_popup_diorama.js` | ~13 |
| 3 | Pop-up book | One opening angle drives every fold; small folds hang off the main one | `03_popup_book.js` | ~14 |
| 4 | Toy theatre | Drawn figures on sticks, swapped poses, footlights, sliding sets | `04_toy_theatre.js` | ~12 |
| 5 | Shadow theatre | Paint multiplied over a warm lamp, punched holes glow, blur and size grow away from the cloth, flicker 3 to 6%. After Tholu Bommalata of Andhra | `05_shadow_theatre.js` | ~12 |
| 6 | Papercut lightbox | Seven to nine layers with light between them, colour falls off with depth, one glowing accent | `06_papercut_lightbox.js` | ~8 |
| 7 | Folk scroll | Camera travels down one long painting, parts wake as they pass. After Bengal Patachitra | `07_folk_scroll.js` | ~10 |
| 8 | Matchbox | Three-colour print slightly off register, flat poses on threes, fixed frame | `08_matchbox.js` | ~8 |
| 9 | Comic | Panels as windows with layers behind, shapes matched across the cut | `09_comic.js` | ~12 |
| 10 | Felt and thread | Fabric relief from a height map, side light, stitch-by-stitch reveal, `FLAT.bendy` parts | `10_felt.js` | ~10 |
| 12 | Kaavad box | Hinged doors, each panel a picture. After the Kaavad of Rajasthan | `12_kaavad.js` | ~6 |
| 14 | Tin toy | Lithographed tin, clockwork timing, shine as a moving mask | `14_tin_toy.js` | ~6 |
| 16 | Truck art | Enamel panels on a bouncing body, painted parts wake inside their frames | `16_truck.js` | ~7 |
| 17 | Pixel side-scroller | Sheets snapped to a pixel grid and one palette, drawn to a small canvas, blurred depth, crisp ground line | `reference/pixel-example/` | ~20 |
| 18 | Egyptian wall | `S.wall`, drawings on threes, profile only | `sprites/examples/18_egypt.js` | ~9 |
| 19 | Haveli fresco | `S.wall`, twos and threes, borders run the whole way | `sprites/examples/19_haveli.js` | ~9 |
| 20 | Warli mud wall | `S.wall`, stiff drawings that tilt, never squash | `sprites/examples/20_warli.js` | ~8 |
| 21 | Street cartoon | Four depths, run on twos, action on ones | `sprites/examples/21_street.js` | ~9 |
| 22 | Rubber hose | One step per beat, everything alive bends its knees on it | `sprites/examples/22_hose.js` | ~9 |
| 23 | Ink brush | Edge breathes every fourth frame, faint repeats trail, splashes stay | `sprites/examples/23_ink.js` | ~9 |
| 24 | Clay | Everything on twos, the camera too, a cast shadow on every piece | `sprites/examples/24_clay.js` | ~9 |

Scene code is in `reference/scenes/` unless a path is given. 17 to 24 share one mechanism: read `reference/sprites/RULES.md`.

**Pixel notes.** Figures small with room to breathe. An opponent holds a fixed spot in the world while the scroll stops. Wind-up, hit-stop, two-frame flash, fading knockback, landing squash and dust. Place changes are seamless.
