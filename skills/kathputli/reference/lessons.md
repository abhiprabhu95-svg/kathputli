# Lessons
Each of these cost us a render. Newest looks last.

## Joints, hands, props
- Elbows bend away from the body when an arm hangs. A joint changes side only while passing through straight.
- A hanging arm shows the BACK of the hand. A palm is a gesture and opens only once the arm is up (`show: true` overrides). Draw hands pointing up, thumb on the left; the engine mirrors them.
- A hand resting on a surface needs its own palm-down drawing, in front of that surface. Never rotate a fist into place.
- The wrist bends in the forearm, never at the cuff. Hand and cuff share one line. `P.wrist` turns the last half of the arm.
- The spine of the arm runs down the middle of its picture, cuff square to it. `tools/fit_arm.py` straightens the art.
- One cuff per wrist, the arm's. A hand drawing never brings its own fur or band (`tools/cut_hands.py`). The dark inside of a bracelet's open end is cut away, or it reads as a gap.
- A palm needs a plain wrist long enough to clear the sleeve (`tools/long_wrist.py`).
- The whole lower limb hangs BEHIND the upper one so the outline runs on; a second copy in front fades out over the joint.
- No pins, no round tabs. Sleeves bend and fade into the torso, the scarf lies over the seam.
- A held prop goes behind the paw, jaw or beak, at chest height, forearm across the body. In an open palm it lies lower than the fingertips. Never carry a prop down with the arm's rest blend: put it down first.
- A raised hand near a head needs its own layer, or the bend zone drags the ear with it. Keep the whole arm visible: a hand behind the head reads as cut off.
- Path to the mouth: swing the hand below the shoulder, never through it.
- Zoom on every wrist of every pose before a render. The guard sees gaps, not a wrist that looks broken.

## Surfaces
- Every figure has a ground line, feet on it, something in front of the feet and a contact shadow in the style's own mark (print dots, ink dots). Register it: `GUARD.stand(name, card, FLAT.soles(...), band)`.
- One small dark shadow per wheel or foot plus one wide soft one. A single wide oval makes things float.
- Feet that hover: stretch the shin, never the foot. For rolling things test the ground line of the whole toy, not a point on the wheel.
- Props never split when the camera moves: a counter and its pots stay on one card.

## Paintings that move
- Layers, not warps. Repaint the set without the characters and the characters alone on magenta, both from the original, then `FLAT.jointed`: only a short band at neck, jaw, waist or tail bends.
- To animate a printed background, mask it from the painting's own colours. Hand-drawn masks leave stubs of the old print.
- Keep the strongest colour for one thing, so the eye never loses it.
- A see-through fade must never fall across a prop: it looks like a bite.
- Night is a multiply tint, not a dark veil. A veil turns the paint grey.
- Anything that hides inside a box is clipped at the box. Watch every frame between poses; stills miss it.
- Check the camera zoom at every landing, not just at the start: the subject stays whole.

## Sheets
- Ask for riders and vehicles already assembled (seated, hands on the bar), with only heads, wheels and loose parts separate.
- On magenta, shadows share the board's hue: key on hue and saturation together.
- Mouth variants share one clean eye area, or a smudge flickers under the pupil.
- Check any lettering and sums the model painted. They are often wrong.
- A figure on a wall is painted in the wall's own language: flat pigment, no fur strokes, the tradition's own pose, cracks running through the figure.

## Sprites and walls
- One correction pass fixes missing hands and same-leg landings. Do not chain corrections.
- Compare drawings 3 and 7 up close. At small size a good walk can look like a limp, and a limp like a good walk.
- A painted figure needs a bare line round it, and less wear on its face.
- Pad a blurred picture before it goes to the shader, not inside it.
- Every leap gets a landing. Anything thrown is caught where the hand really is.
- Things in the world stay at fixed places. A figure walks only while its ground moves. Leave room to breathe between figures.

## Sound
- Clips with effects only sit near -20 to -24 LUFS; the level used under a voice is too quiet on its own.
- Listen to every effect against its picture. Library names lie: our peacock was a cat.

## Respect
- Name the form, the region and the community. No gods, no ritual objects, no sacred scenes. Kaavad boxes, court miniatures and murals often carry sacred stories: leave the deities out.
- In Indian folk and shadow styles a monkey can read as Hanuman. Choose the cast with that in mind.
