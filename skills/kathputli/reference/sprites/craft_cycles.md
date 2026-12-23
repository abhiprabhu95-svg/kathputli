# Sprite and cycle craft: 8 painted drawings, 24 fps

Companion to `../research_report.md` (12 principles, puppets, lip sync) and `../craft.md`. Those rules are not repeated here.

**Labels**
- **[S]** = read in the linked source.
- **[S†]** = seen only in a search summary of that source; the page was blocked or not opened. Check before quoting.
- **[C]** = arithmetic or physics, worked out here.
- **[I]** = our inference or starting value. Tune by eye.

**Terms.** H = character height in px, standing. *Step* = one foot to the other. *Cycle* = 2 steps. *Hold* = frames each drawing stays up (1 = on ones, 2 = twos, 3 = threes). V = ground speed in px per frame.

---

## 1. Walk and run

### 1.1 Walk: 8 drawings, two mirrored steps

| # | Pose | Body height vs contact [I] | Legs | Arms |
|---|---|---|---|---|
| 0 | Contact A | 0 | Both feet touch. Front leg nearly straight, heel down; back foot on its toe | Opposite to legs, at or near full swing |
| 1 | Down A | **-2 to -3% H, lowest** | Front knee bends, foot flat, takes the weight | Widest here in the Williams version |
| 2 | Passing A | +1% H | Support leg straighter, free foot just clears the ground | Hang by the sides |
| 3 | Up / push-off A | **+2 to +3% H, highest** | Back foot rolls on to its toe, free leg reaches | Crossing toward the other extreme |
| 4-7 | Same, other leg | same | mirrored | mirrored |

- Pose order contact, down, passing, up: [S] [Bradrick](https://acmepunched.blogspot.com/2019/07/no-191-old-man-walks.html), [Mister Chad notes](https://publish.obsidian.md/mister-chad/animation/walk+cycle).
- Lowest at the landing pose, highest at push-off; passing foot only just clears the ground: [S] [IdeaRocket](https://idearocketanimation.com/?p=27285).
- 24-frame cycle positions: contact 1/13, down 4/16, passing 7/19, push-off 10/22: [S] [IdeaRocket](https://idearocketanimation.com/?p=27285), and [Monmouth](https://animation.monmouth.edu/instruct/?p=351) for all but the passing numbers.
- **Experts disagree on arms.** Muybridge's photos show the arm peak at contact. Williams puts it at the down pose, which overlaps better and avoids a stiff ski-machine look: [S] [IdeaRocket](https://idearocketanimation.com/2-walk-cycle/). Default: ask the image model for contact extremes; if arms are a separate layer, delay them 2-3 frames [I].
- Arms trail hips and shoulders by a few frames; shoulders mirror the hips; elbows and knees never lock fully: [S] [SIGGRAPH HyperGraph](https://education.siggraph.org/static/HyperGraph/animation/character_animation/walking/learning_to_walk.htm).
- The head tries to stay level and bobs only slightly: [S] same. In code: head follows body bob at 60-70%, 1-2 frames late [I].
- A real foot is on the ground about 60% of the cycle and off for 40%: [S] [Wikipedia, Gait](https://en.wikipedia.org/wiki/Gait_(human)). So each foot stays planted for drawings 0-4 inclusive, and both are down at 0 and 4.

### 1.2 Run: 8 drawings, two mirrored steps

| # | Pose | Body height vs contact [I] | What must be true |
|---|---|---|---|
| 0 | Contact A | 0 | Knee already bent a little, foot lands near under the hips |
| 1 | Down A | **-4 to -6% H, lowest** | Most squashed pose, one foot flat |
| 2 | Push A | +2% H | Back leg straight, toe leaving; may already be airborne |
| 3 | Peak A | **+5 to +8% H, highest** | **No foot on the ground** |
| 4-7 | Same, other leg | same | mirrored |

- Order contact, down, push, peak; down lowest, peak highest and fully airborne; realistic runs land closer to the centre of mass, exaggerated runs reach further with a heel: [S] [AnimSchool](https://blog.animschool.edu/?p=634).

**How a run differs from a walk**

| | Walk | Run |
|---|---|---|
| Both feet down | At each contact | Never [S] |
| Both feet up | Never | At least drawings 3 and 7 [S] |
| Body mechanics | Vaults over a stiff leg, a controlled fall [S] | Jumps from foot to foot [S] |
| Highest point | Push-off / up | Mid-air |
| Lean [I] | 0-5° | 8-12° jog, 15-25° sprint |
| Elbows [I] | Nearly straight, loose | Bent about 90°, fists travel hip to chest |
| Bounce, low to high [I] | 4-6% H | 9-14% H jog; flatter for a sprint |

Mechanics: [S] [Theodore](https://theodox.github.io/pages/pub/one_foot_in_front). That article also says a gait changes with **stride more than cadence**: a brisk walk covers about 2.5 times the ground of a relaxed one but its cadence is only about a third quicker. So never make a run by speeding up a walk sheet.

### 1.3 Timing table at 24 fps

| Gait | Frames per step | 8-drawing cycle | Hold | Source |
|---|---|---|---|---|
| Sprint, frantic | 4 | 8 | 1 | [S] [Monmouth](https://animation.monmouth.edu/instruct/wp-json/wp/v2/posts/351), 8-frame cycle "very fast run" |
| Run | 6 | 12 | alternate 1 and 2 | [S] same page, 12-frame cycle |
| Jog, or brisk cartoon walk | 8 | 16 | 2 | [S] same page, 16-frame cycle |
| Natural, businesslike walk | 12 | 24 | 3 | [S] same page and IdeaRocket |
| Relaxed stroll | 16 | 32 | 4: too steppy, paint 16 drawings on 2 | [S] count; [I] advice |
| Tired, elderly | 20 | 40 | paint 16+ | [S] |
| Sneak | 24 | 48 | paint 12-16 | [S] [Wacom / Gioffre](https://community.wacom.com/en-au/how-to-animate-a-sneak-walk-cycle); also [S†] [Animation Apprentice](https://animationapprentice.blogspot.com/2024/02/animate-sneak-with-monty.html) |
| Strut | 12-16 | 24-32 | uneven, see below | [I] no sourced count found |

- **Correction:** Monmouth's text contradicts itself for its 12-frame and 16-frame cycles (it prints 4 and 6 frames per step). Two steps per cycle means 6 and 8 [C].
- Average real step is about half a second, range 8-16 frames; larger characters step slower; put characters in one shot on different counts, e.g. 12 against 10 or 15: [S] [HyperGraph](https://education.siggraph.org/static/HyperGraph/animation/character_animation/walking/learning_to_walk.htm).
- Below about 11 frames per cycle a realistic run stops looking natural (source says 14 frames at 30 Hz) [S, converted C] [Theodore](https://theodox.github.io/pages/pub/one_foot_in_front). A cartoon may break this.

**Uneven holds inside a cycle [I].** Same total, more weight. The planted foot must still move at constant V (section 2).

```
order            C D P U  C D P U
natural, 24 f    3 3 3 3  3 3 3 3
heavy, 32 f      3 6 4 3  3 6 4 3     long on DOWN
light, 24 f      2 2 4 4  2 2 4 4     long on UP
strut, 28 f      2 3 3 6  2 3 3 6     hangs on UP, chest out
run, 12 f        1 2 1 2  1 2 1 2     long on DOWN and PEAK
limp, 28 f       4 5 4 3  3 3 3 3     mirrored half differs
```

**Sneak.** Highest at contact on tiptoe, lowest at passing with the body leaning forward, then ease and accelerate into the next contact: [S] Wacom. The foot lifts fast and comes down slowly: [S†] [Animation Mentor](https://www.animationmentor.com/blog/tutorial-animating-sneak-walk-cycle-with-personality/). This inverts the normal height curve, so a sneak needs its own sheet.

**Strut.** Exaggerate shoulder and hip rotation: [S] IdeaRocket. Chest leads, chin up, arms swing wide [I].

### 1.4 Build changes the cycle

Only "large = slower" and "bounce depth = weight and energy" are sourced (HyperGraph, Theodore). The rest is [I].

| | Skinny, long limbs | Average | Heavy bear |
|---|---|---|---|
| Frames per step, walk | 10-12 | 12 | 16-20 |
| Step length | 0.50-0.60 H | 0.42 H | 0.25-0.32 H |
| Low to high bounce | 6-8% H | 4-6% H | 3-4% H, dwells low |
| Longest hold | Up | even | Down |
| Side roll of the body | 1-2° | 2° | 4-6° toward the planted foot |
| Squash at down | 0-2% | 3% | 5-8%, belly and jowls 2-3 frames late |
| Arms | Long whip, forearm 3-4 frames late | 2-3 late | Short, held away from the sides |
| Run lean | 15-20° | 10-12° | 5-8°, or a gallop on all fours |
| Airborne share of run | 40-50% | 25-35% | 10-15% |

Elephants: a lateral-sequence walk at every speed and **no whole-body airborne phase, ever**: [S†] search summary of [elephant gait studies](https://pmc.ncbi.nlm.nih.gov/articles/PMC2705974). A wall-painted elephant that hops with all feet up is wrong.

---

## 2. Stop the feet sliding

**Principle [S]:** the planted foot stays locked to the ground and travels the same distance on every frame; body and feet must move at one rate, or the feet slip ([HyperGraph](https://education.siggraph.org/static/HyperGraph/animation/character_animation/walking/learning_to_walk.htm)).

### 2.1 Formulas [C]

```
WALK   V = step_px / frames_per_step        = 2 * step_px / cycle_frames
       step_px = heel-to-heel gap in the CONTACT drawing

RUN    V = planted_foot_travel_px / frames_it_is_planted
       NOT the gap between the feet at contact: a run also covers ground in the air
       step_px = V * frames_per_step

px/s   = 24 * V
parallax layer speed = V * depth_factor     (ground under the feet = exactly 1.0)
```

Step length when it cannot be measured, from Theodore's figures (stride = 2 steps, height 1.82 m) [S, converted C]:

| Gait | Step | Frames per step at 24 fps |
|---|---|---|
| Average walk | 0.41 H | 12 |
| Brisk walk | 0.55 H | 9.6 |
| Easy jog | 0.49 H | 8 |
| Distance run | 0.74 H | 7.2 |
| Sprint | 1.32 H | 5.2 |

Example: H = 700 px, natural walk. Step 290 px, 12 frames, **V = 24 px per frame**, 580 px/s [C].

### 2.2 Correct the painted sheet

An image model will not space the feet evenly. Measure the planted foot in each drawing and move the sprite so it lands where the ground is:

```
t0[k]     = first frame of drawing k since this foot planted
target[k] = foot_x_at_contact - V * t0[k]        # character faces right
dx[k]     = target[k] - measured_foot_x[k]
draw sprite k at x + dx[k]; y so the planted sole sits on ground_y
```

- Measure the same point each time: the ball of the foot, or heel for contact/down and toe for passing/up with the foot length allowed for.
- `|dx|` under 1.5% H: apply it. 1.5-4% H: apply, then check that the head path is still smooth. Over 4% H: repaint the drawing, because the body will lurch [I].
- In the air use no foot lock. Interpolate `dx` between push and the next contact.
- Fix `y` from the sole when planted, from the height curve when airborne. Never align drawings by bounding box: that flattens the bounce and makes feet float.

### 2.3 World on ones, drawing on twos?

**It slides.** If the ground moves every frame and the drawing holds, the painted foot leaves its mark and snaps back. Checked numerically [C]:

| H = 700, step 290 px | Plain | Centred on the hold | Foot-locked | Shared clock |
|---|---|---|---|---|
| Walk 12 f, hold 3, V 24 | 48 px slip | 24 px | 0 slip, body judders 48 px | 0, ground steps 72 px |
| Jog 8 f, hold 2, V 36 | 36 px slip | 18 px | 0 slip, body judders 36 px | 0, ground steps 72 px |
| Any, hold 1 | 0 | 0 | 0 | 0 |

General: plain slip = V x (hold - 1). Centring halves it.

What the sources say:
- An animation textbook calls animating on double frames during a pan or track dangerous: [S†] [Taylor & Francis chapter](https://www.taylorfrancis.com/books/9781136134623/chapters/10.4324/9780080519272-31).
- Strobing appears when a character and a panning background run at different rates: [S†] [Lynda, Strobing](https://origin-www.lynda.com/3D-Animation-tutorials/Strobing/2887214/2888129-4.html).
- Aardman normally works on twos but goes to ones to fit a moving camera: [S†] [Post Magazine](https://postmagazine.com/Publications/Post-Magazine/2024/November-December-2024/Animation-I-Wallace-Gromit-Vengeance-Most-Fowl-I.aspx).
- RED's judder guide: no faster than one picture width in 7 seconds: [S†] [RED](https://www.red.com/red-101/camera-panning-speed). At 1080 px that is **6.4 px per frame** [C]. A tracking shot can go faster because the eye follows the character.

This tightens the older note in `research_report.md` ("position on ones, pose on twos"). That is right for jumps, flying and drifting. It is wrong for a planted foot.

**Choose in this order [I]:**
1. **Locked or slow camera; the character crosses frame.** Step the character's x only when the drawing changes. No slip, no strobing, any hold. Best answer for 8-drawing walks and for murals.
2. **Fast run: hold 1.** 8 drawings in 8 frames. World and drawing both on ones.
3. **Tracking shot, 16 drawings.** Paint in-betweens (a second sheet at half phase) and run on ones or alternating 1-2.
4. **Tracking shot, only 8 drawings, held.** Put the near ground strip and contact shadow on the *drawing's* clock; keep sky and far layers on ones. Suits clay, Warli and rubber hose, where stepping is part of the look.
5. **V up to about 6 px per frame:** world on ones, drawing on twos, centred. Slip is 3 px or less.

Also useful [I]: 180° directional blur on the ground texture only when V > 15 px; low-detail ground right under the feet; dust at contact. These soften strobing. They do not excuse a wrong V.

Changing speed: change cadence by no more than ±15% and recompute V from the frame count, then switch sheet [I]. Theodore likewise prefers blending separate stride variants over changing playback speed [S].

---

## 3. Jump

Two 4-drawing sheets, or one 8-9 cell sheet.

| # | Cell | Pose | Hold, normal [I] | Hold, big hero jump [I] | Scale y / x [I] |
|---|---|---|---|---|---|
| A1 | Anticipation | Weight shifts back, eyes go to the target first | 3 | 4 | 1.00 |
| A2 | Crouch | Lowest, arms thrown back, heels down | 4 | 6-8 | 0.88 / 1.14 |
| A3 | Launch | Toe still touching, one line from toe to fist | 1 | 1 | 1.10 / 0.91 |
| A4 | Stretch | Airborne, legs trailing | 2-3 | 3-4 | 1.12 / 0.89 |
| B1 | Apex | Knees tucked, arms up, cloth floats | 4-5 | 8-10 | 1.00 |
| B2 | Fall | Legs reach down, arms and scarf up | 2-3 | 4-5 | 1.06 / 0.94 |
| B3 | Land | First contact, **legs still long** | 1 | 1 | 1.08 / 0.93 |
| B4 | Squash | Lowest, chest to knees, arms swing down | 2-3 | 4 | 0.82 / 1.22 |
| B5 | Recover | Past standing by 2%, then settle | 4 + 4 | 6 + 6 | 1.02 then 1.00 |

Total about 30 frames, about 50 for the hero jump.

Sourced support:
- Order neutral, coil, stretch, mid-air, contact, overshoot, recover, with slowing at the top: [S†] [student breakdown, UAL](https://25013834.myblog.arts.ac.uk/?p=33).
- A plan of 30 preparation, 15 take-off, 27 airborne, 28 landing for a realistic long jump at 24 fps: [S†] [Ulster student blog](https://blogs.ulster.ac.uk/scottmoore/?p=1897). About 15 airborne frames for a simple two-foot jump, frame rate not stated: [S†] [UW tutorial](https://courses.cs.washington.edu/courses/cse459/03wi/Projects/Adam/symJump/symJump.html).
- Bigger anticipation reads more cartoony, smaller more stiff: [S†] [Toon Boom](https://learn.toonboom.com/modules/animation-principles/topic/anticipation-principle?c=20). A harder jump needs a longer recovery: [S†] UW.
- One source squashes at the apex. We keep the apex neutral, so the landing squash is the strongest shape [I].

**Path [C].** Body position on ones, always, even when drawings hold:

```
y(t) = h * (1 - ((t - T)/T)^2)     T = rise frames, total air = 2T
T    = 24 * sqrt(2 * h_metres / 9.8)
```

| Jump height, H = 1.7 m | Rise frames T | Air frames |
|---|---|---|
| 0.15 H | 5-6 | 11 |
| 0.30 H | 8 | 15 |
| 0.50 H | 10 | 20 |
| 1.00 H | 14 | 28 |

- On a true arc the character spends **half the airtime in the top quarter of the height** [C]. That is natural hang. For a hero jump add 2-4 frames at the apex and take them from the fall [I].
- Fall may be 20-30% quicker than rise for weight [I]. Never ease into the ground.
- Ground speed: keep V constant in the air, or up to 1.3 V for a leap. At squash drop to 0.3-0.5 V for 3 frames, then resume [I].
- Shadow stays on the ground, shrinks to about 60% and lightens at the apex [I].

---

## 4. Make few drawings feel alive

### 4.1 Sourced ideas
- **Keys first.** Get the timing right with the fewest drawings, then add extras before or after the key, "never in-between"; effects carry the sense of movement and impact: [S] [Vasseur, Dead Cells](https://www.gamedeveloper.com/production/art-design-deep-dive-using-a-3d-pipeline-for-2d-animation-in-i-dead-cells-i-).
- **Even one frame** of anticipation helps readability; one overshoot frame then a pull-back adds power; smears fill gaps that are too wide; hair and cloth stand in for missing in-betweens; readability beats a perfect drawing: [S] [Cartwright, Skullgirls, via 80.lv](https://80.lv/articles/tips-on-making-fluid-and-powerful-animations).
- **No software blending between poses.** Guilty Gear Xrd uses only keyed poses, by choice: [S] [Game Watch](https://game.watch.impress.co.jp/docs/news/20150307_691725.html). In code: hard-cut drawings, never cross-fade them.
- **Hit-stop:** attacker and target freeze for the same time; stronger hits freeze longer, up to a cap; the shake fades during the freeze; sideways on the ground, up and down in the air; shake harder when the camera is far: [S] [Sakurai column](https://sourcegaming.info/2015/11/11/thoughts-on-hitstop-sakurais-famitsu-column-vol-490-1/). Fighting games use about 9, 11 and 13 frames for light, medium and heavy: [S] [Sonic Hurricane](https://sonichurricane.com/?p=1043). At 60 fps that is **4, 4-5 and 5 frames at 24 fps** [C].
- A held pose reads as a hold from about 6 frames; hold the last anticipation drawing for about 3 drawings: [S†] [Kirupa](https://www.kirupa.com/flash/principles_animation.htm).
- Loose parts keep going after the body stops: [S†] several principle guides.

### 4.2 Recipes in frames [I]

| Move | Recipe |
|---|---|
| **Idle breath** | 72-96 f. Scale from the feet, y +1 to 1.5%, x -0.5%. In 40%, out 50%, rest 10%. Shoulders 2 f late, head 4 f late, scarf tip 8 f late. Blink every 48-140 f, random |
| **Idle with 2-4 drawings** | Holds 10-4-12-4, never equal |
| **Run to stop** | Lean back 2 f; skid pose 8-12 f while V falls to 0 on an ease-out; heels lead, dust every 2 f; body tips forward past upright 3 f; settle 6 f; scarf arrives 4-8 f later |
| **Start to run** | Lean back 4-6 f, one wind-up drawing, V goes 0 to full in 6 f, 2-3 dust puffs left behind |
| **Turn** | 8-10 f: eyes 2, head 2, dip 2-3% H on a front or 3/4 drawing 2, new side 2, settle 2-4. Never scale x through 0 |
| **Take** | Notice 6-10 f still; squash down 3-4 f at 0.85; stretch up 2 f at 1.18; hold 8-12 f with a shake of 1% H; settle 4-6 f |
| **Double take** | Look 6, look away 8-10, stop dead 4, then the take |
| **Hit** | 1 anticipation, 1 smear, freeze 3-6 f with a fading 6-4-2-1 px shake, then 1 f overshoot |
| **Moving hold** | Pose locked; 0.5-1% drift toward the direction of the pose over the hold, plus breath |

**Smear rules [I].** One frame, two at most. Only when a part moves more than its own width between drawings. It must touch both the start and end shapes. Stretch along the path up to 1.6x, thin across it. Never on the face at rest, never on held frames. Paint it, or build it from the limb's flat colour. A blurred copy does not match an outlined drawing.

### 4.3 Follow-through in code [I]

Scarf, tail and ears are separate layers, chained and simulated on ones, then **sampled on the drawing's clock**:

```
angle[i](t) = angle[i-1](t - lag) * gain + wind[i]
```

| Part | Segments | Lag per segment | Gain | Settle after stop |
|---|---|---|---|---|
| Ears, short hair | 1-2 | 1-2 f | 0.8 | 6 f |
| Scarf | 4-6 | 2 f | 1.1 | 12-18 f |
| Tail, muscular | 5-7 | 1-2 f | 1.0 | 8-12 f |
| Heavy cape | 4 | 3 f | 0.9 | 18-24 f |
| Belly, jowls | 1 | 2-3 f | 1.0 | 8 f |

- Cloth trails opposite to travel. At V > 20 px per frame it sits 60-80° back from hanging with a small ripple; at rest it hangs.
- In a cycle the wave must complete a whole number of times per cycle, or the loop pops.
- Bounce makes cloth lag vertically too: tip goes **up** as the body goes **down**.
- If the scarf is painted into the sheet, do not add a second one in code.

### 4.4 Dust [I]
Walk: none, or one faint puff at down. Run: 1 puff per contact, 3-5 blobs, life 10-14 f, grows 1.0 to 1.8, moves back **with the ground at V** and up 0.2 V. Landing: 2 mirrored puffs, 6-8 blobs, life 16-20 f. Spawn on the contact frame exactly. Draw it in the look's own line and on the look's own clock.

### 4.5 Three clocks
1. Path, camera and simulation: ones.
2. Drawing: its hold list.
3. Texture or boil: every 2-4 frames.

A planted foot overrides 1 (section 2).

---

## 5. The seven looks

Holds are [I] unless linked.

| Look | Drawing | Boil | Squash limit | Smears | Dust / trail |
|---|---|---|---|---|---|
| Bold cartoon | twos; run, hits, smears on ones | none, or 0.5 px every 3 f | ±20% | yes, outlined | outlined puffs |
| Rubber hose B/W | ones for action, twos for idle, all on the beat | 1 px line, every 2 f | ±25%, whole body | rare; bend instead | white rings, stars |
| Ink brush | twos; long still holds; hits on ones | edge every 4 f, not the shape | ±8% | yes, dry-brush stroke | ink trail |
| Clay | twos; ones for fast moves and tracking shots | surface every new drawing | ±15%, by swapping shapes | none; multiples or stretched clay | clay crumbs, cotton puffs |
| Egyptian mural | threes | none | 0-2% | none | none, or painted dots |
| Shekhawati fresco | twos to threes | none | 0-4% | none | small painted curls |
| Warli | threes, or twos in dance | every 6 f, very light | 0% | none | rows of white dots |

### 5.1 Bold-outline cartoon
Keep outline width constant in *screen* px. If you scale a sprite over ±10%, the outline scales too, so paint the squash instead. Longest holds go on the strongest silhouettes.

### 5.2 1930s rubber hose
- Cuphead: drawn at 24 fps while the game runs at 60, hand-drawn frame by frame: [S†] [GamesRadar](https://www.gamesradar.com/the-making-of-cuphead), [Inverse](https://www.inverse.com/article/36647-xbox-one-cuphead-animation).
- The style is curving, flexible motion: [S†] [Wikipedia](https://en.wikipedia.org/wiki/Rubber_hose_animation). No elbows or knees: limbs are one curve of constant width and constant length.
- Disney's Wilfred Jackson used a metronome to sync drawings to music: [S†] [D23](https://d23.com/walt-disney-legend/wilfred-jackson/). Scene packages could state a tempo such as 12 frames per beat: [S†] [Shepstone](https://archive.onshow.iadt.ie/wp-content/uploads/sites/6/2022/04/A-Brief-History-of-Sound-and-Musical-Timing-in-Animation-Production-Research-Paper-David-Shepstone-N00213825.pdf).

```
frames_per_beat = 1440 / BPM      [C]
90 -> 16    120 -> 12    144 -> 10    160 -> 9    180 -> 8
```

One step per beat. Use tempos that give a whole, even number, or stretch the music to fit. For any other tempo compute `round(n * fpb)` from the start, never add a rounded step each time. Contact lands on the beat in a walk; the **lowest** point lands on the beat in an idle bounce [I]. Nothing is ever fully still: a standing character bobs 3-5% H each beat, arms a quarter beat late, props bob too [I]. Grey tones only; gate weave under 1 px.

### 5.3 Ink brush
- Shanghai ink-wash films photographed several versions of each figure with different ink gradations and layered them, some possibly out of focus. The method is still partly secret: [S] [Animation Obsessive](https://animationobsessive.substack.com/p/animating-chinese-ink-wash-paintings?open=false).
- In code: 3 layers of one drawing: sharp dark core, mid tone blurred 4-6 px, pale wash blurred 14-20 px. Core on the drawing's clock, wash 2-4 f late so it seems to soak [I].
- Trail: a stroke along the path of the fist, foot or scarf tip. Width follows speed, dry texture at the fast end, tapered tail. Life 8-12 f; it fades by **breaking up**, not by opacity alone [I]. One trail at a time.
- Hold 12-24 f after a fast move. Empty paper is the background; keep ground speed low.

### 5.4 Clay
- Twos as normal practice, ones for camera moves: [S†] Post Magazine. Nick Park calls the visible handling "thumbiness" and treats it as part of the style: [S†] [Great British Life](https://www.greatbritishlife.co.uk/magazines/national/26636043.larger-life-aardman-animations-immersive-exhibition/).
- Thumbprint boil: 3-4 bump maps. Change one **only when the drawing changes**, never during a hold, because an untouched puppet does not change. Change only the parts that moved. Strength 5-10% [I].
- Replacement: hard swap of whole shapes. Vary placement by 1-2 px and rotation by 0.3° per drawing. Contact shadow always present. Light stays fixed; flicker 1% or less [I].
- No motion blur on the figure and no smooth scaling: it exposes the trick [I].

### 5.5 Walls: shared rules for Egyptian, Shekhawati and Warli
No making-of source was found for a moving Egyptian, Shekhawati or Warli wall. *The Prince of Egypt* has a hieroglyph nightmare ([S†] [Oscars newsletter](https://newsletter.oscars.org/features/the-prince-of-egypt-25-year-anniversary-interview)), but no technical account was found. Useful parallel: *The Secret of Kells* set a rule that its medieval world stays flat, with false perspective ([S†] [The Film Stage](https://thefilmstage.com/features/interview-tomm-moore-talks-the-secret-of-kells/)). Reiniger insists on studying natural movement even for flat figures: [S] [BFI](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations). The rules below are therefore [I].

**Do**
- Fix plaster, cracks and stains to the **wall**, multiplied over the figures. Figures slide *under* the damage. This one choice sells it.
- Move figures along a ground line, in a register, like a frieze.
- Pan along the wall as one flat sheet. Wall and painted ground share one speed. No parallax inside the painting; only real objects in front of the wall may parallax.
- Hold, move, hold. Start one figure at a time, a ripple down the row, 3-6 f apart.
- Let paint behave as paint: figures appear by pigment filling an incised outline, leave a pale ghost, flake off, or walk across a crack and break there.
- Turn with a one-drawing mirror swap at a pillar, border or crack.

**Do not**
- No 3/4 views, perspective, cast shadows, rim light, depth blur, motion blur, smears, line boil or camera shake.
- No squash beyond the table. The outline is dry pigment.
- Do not boil the plaster. If it crawls, the wall becomes a video filter.
- No bounce as large as the cartoon's: cut low-to-high to 1-2% H.

**Egyptian.** Head and limbs in profile, eye and shoulders frontal: [S†] [Saylor](https://learn.saylor.org/mod/page/view.php?id=61159). Feet shown from the inside, near foot forward: [S†] [Fiveable](https://fiveable.me/art-prehistoric-to-middle-ages/key-terms/idealization). Rank by size; registers have a ground line: [S†] [National Geographic](https://www.nationalgeographic.com/history/history-magazine/article/anonymous-artists-invented-ancient-egypt-iconic-style). Figures repeat in a row, facing one way: [S] [Open University](https://www.open.edu/openlearn/mod/oucontent/view.php?id=51845&section=3.1). In motion [I]: the torso stays frontal through the whole cycle, only legs and forearms move, 14-16 f per step, flat feet, no heel roll. Rows step in unison; the one who breaks step is the joke or the hero. Gods and ritual scenes stay out of gags (`craft.md`).

**Shekhawati.** Fresco on outer walls, dry-plaster painting inside: [S†] [The Statesman](https://www.thestatesman.com/travel/united-colours-shekhawati-1502739329.html). Subjects include trades, daily life and foreigners beside local scenes; Mughal and Jaipur influence: [S†] [Wikipedia](https://en.wikipedia.org/wiki/Shekhawati_painting). In motion [I]: the liveliest wall. Horses, camels, trains and cars suit a procession. Riders bob 1-2% H, 2 f after the animal. Skirts swing in two or three drawings. Arches and floral borders are the frame and never move. Elephants: about 48 f per full cycle, the four legs a quarter cycle apart, never airborne.

**Warli.** Two triangles joined at the tips; wider on top for a man, wider below for a woman; white rice paste on red ochre; dancers circle a tarpa player and never turn their backs on him: [S] [Wikipedia](https://en.wikipedia.org/wiki/Warli_painting). In motion [I]: triangles stay rigid; hinge only at waist, neck, hips, knees, elbows. Rotate, never scale. Line width constant. Dance is one figure repeated with a phase offset of 2-3 f along the chain, circle rotating slowly, everyone facing the player. Build these from code-drawn lines rather than a painted sheet: cleaner, and foot lock is exact. Leave the goddess motif (palghat) and wedding chauk out of comedy.

### 5.6 Line boil in general
Three traced copies plus the original, four in all: [S†] [PremiumBeat](https://www.premiumbeat.com/blog/how-to-create-line-boil-animations). Squigglevision looped five: [S†] [Fox Renderfarm](https://www.foxrenderfarm.com/share/what-is-squigglevision/). Use 3-4 in non-repeating order, changed every 2-3 f; displacement 0.1-0.2% H [I]. Boil the line, not the colour fill, and not the eyes.

---

## 6. Contact-sheet review

View drawings in a row on one ground line, each with the previous at 30% opacity. Then the same in solid black.

**Fail at once**
1. The same leg is forward in both halves (contact A and contact B not swapped). Most common image-model error. Mark the near leg darker to check.
2. Arm and leg on the same side swing together.
3. Run with no airborne drawing, or walk with one.
4. Planted foot drifts from its predicted mark by more than 1.5% H after correction, or sinks or floats more than 0.5% H.
5. Two drawings nearly identical where the pose should change, or the last equals the first (doubled frame, visible hitch).
6. Head, hand or prop changes size by more than 3%, or costume, colour or scarf side changes.
7. Extra, missing or merged limbs or fingers.

**Weight**
8. Lowest at down, highest at up (walk) or peak (run). A flat head line means the drawings were aligned by box.
9. Head path is a smooth wave with one dip per step. No single-frame spike.
10. Support foot is under the body's mass at passing.
11. Landing: legs long at contact, squash comes on the *next* drawing.
12. Volume kept: scale x times scale y within 5% of 1.

**Life**
13. Hold list is not all one number, unless it is a mural, a march or a beat-locked walk.
14. Every fast move has at least 1 anticipation and 1 overshoot frame.
15. Scarf, tail and ears lag, and arrive after the stop.
16. Arms not twinned. Elbows and knees never fully locked.
17. Silhouette reads in black: both legs visible at contact, hand clear of the body in key poses.
18. Two characters are not on the same count and phase.

**World**
19. Ground speed equals V from section 2. Test: overlay 6 frames; the planted foot covers one patch of ground.
20. Dust and shadow move with the ground, not with the character.
21. Clocks match the look. No cross-fades between drawings, no blur on clay or murals.
22. Loop three times without sound: no pop in body, scarf or background.

**Automatic checks worth writing:** planted-foot error, sole height, head-top curve, area per drawing (±8%), colour histogram per drawing, pixel difference between neighbours (none near zero), last-to-first difference close to the average neighbour difference.

---

## 7. What was not found or not checked
- Williams' and Preston Blair's books were not read. A scan of Williams turned up on archive.org and was left alone because it looked like an unlicensed upload. Their rules here come through teachers who cite them. Buy the books before calling any number "Williams' chart".
- No reliable frame counts were found for Cuphead's walk, Street Fighter III, Metal Slug or Hollow Knight. None are given. Street Fighter III is reported at about 700-1,200 drawings per character: [S†] [Wikipedia](https://en.wikipedia.org/wiki/Street_Fighter_III).
- The common claim that Guilty Gear Xrd holds poses for 2-4 frames was not confirmed.
- No source gave timing for skids, turns, takes or struts. Those recipes are ours.
- Nothing on Reiniger's walk method; her book is the place to look.
- No tests were rendered. The slip table is arithmetic. First test: one walk three ways (crossing frame, shared clock, 16 drawings), judged at phone size.
