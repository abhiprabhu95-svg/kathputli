# Craft rules
From the research report plus our own tests. "(test)" = our starting value.

## Life
- Breath never stops: 1-2% (test), every 3-4 s, under everything else.
- Order of a reaction: eyes, blink, head, body, hand. Eyes lead the head by 2-4 frames (test).
- One mover at a time. The others breathe, look, and react once.
- Strong pose, then hold it: 8 frames minimum, 12-16 if it matters, 24 or more for a joke (test). Constant sway looks cheap.
- Blink on every change of look, never on a fixed loop.
- Change expression before or after a big move, never during it.

## Motion
- 24 fps. Puppet on twos, camera and mouth on ones, giants on threes (test).
- A small move the other way first, a little past the mark, then settle. `ACT.pose` does this.
- Parts arrive one after another: hip, chest, arm, hand, prop. Delay angles only, pivots stay locked.
- Falling and pouring speed up all the way into the landing.
- Free arms swing in arcs. Pin only hands that hold something fixed.
- Avoid twins: both arms never match.

## Build
- Rotate rigid parts, bend cloth, swap hands, mouths, eyelids and views. When the outline changes, change the drawing.
- Different body poses (sit, walk, fight) are different puppets. Hide the swap behind a turn, prop or passing card.
- Five layers to start, uneven gaps of 4-25% of the camera distance, tight round the actors.
- Never cut a layer through props: a thing and what it stands on stay on one card.
- Paper is lit from the front, shadow theatre from behind. Never both in one scene unless that is the idea.

## Guardrails (every character, every style)
- One card, one depth. A limb never leans through its cuff, a prop or a set piece.
- Plan the layer order before animating: each prop is fully in front of an arm or fully behind it. If A covers B, B covers C and C covers A, restage the shot.
- A held sheet or bag: arm behind it, fingers as their own card in front.
- Neck: give every character something that wraps it (scarf, collar with a dark inside, beard, big chin). `plug` in the rig table fills behind an open collar.
- Wrists: a band or cuff covers the hand swap. Animals get one-piece bendable arms, so there is no elbow seam at all.
- Design sheet passes only if neck and wrists are covered and the arms stand clear of the body.

## Speech
- One open-close per syllable. M B P shut for 2 frames or more. No one-frame flashes. Shut in silence.
- One accent per phrase: head, brow and hand agree on the stressed word, landing on it or up to 2 frames early.
- Shadow puppets can also narrate with a closed mouth: the one who gestures is the one speaking.
- Recorded voice for client work: avoid ctc-forced-aligner's default model (non-commercial licence); use Montreal Forced Aligner or Rhubarb `-r phonetic`.

## Respect (living Indian forms)
- Say "inspired by" and name the form, state and community. Never blend regions into one "Indian puppet".
- No ritual parts or deities in jokes or ads. Do not trace a living artist's work.
