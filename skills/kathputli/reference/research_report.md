# Make painted puppets breathe, think, speak

Give the puppet few moving parts, hold strong poses, and spend the effort on breath, eyes and exact mouth closures. That is the shared lesson of Kerala's leather shadow puppets, Lotte Reiniger's silhouettes, Disney's principles and South Park. The best-documented Indian case, Tholpavakoothu, usually moves **one arm** and makes **separate puppets for sitting, walking and fighting** ([Venu, 1981](https://www.sahapedia.org/sites/default/files/Venu%20Tolpavakoothu%20NCPAQ%20Dec.1981%281%29.pdf)). For our workflow that means: rotate rigid parts, bend only cloth and hair, and swap to a new painting whenever the shape has to change. Space the painted layers at real distances, light each scene by one idea, and run the camera smoothly while the puppet changes pose every second frame. For speech, finish the voice first, then open the mouth once per syllable, close it fully on M, B and P, and shut it in silence. Hindi and Hinglish need a different sound map, not new mouth drawings. The living Indian forms can guide structure and light, but they need naming, credit and care. The full talking chain has not been run yet, so the first job is a 10-second Hinglish test.

**How to read the numbers.** A number with a link is sourced. A number marked **(test)** is our starting value, to be tuned by eye. **(calc)** means simple arithmetic or physics. A dagger **†** means only a search excerpt of that source was read, so check it before quoting. Frames assume 24 per second.

## Build few joints and swap the rest

### Drive three controls, not ten

Chinese shadow figures use one steady rod at the neck and one on each arm. Those are enough for sitting, walking, bowing, somersaults and fights ([Stanford CCRMA](https://ccrma.stanford.edu/~bt5/shadow/text-puppet_manipulation.html)). Bunraku gives its lead operator the head and right hand, and leaves the left hand and feet to assistants ([Wikipedia](https://en.wikipedia.org/wiki/Bunraku)). Copy that order of importance: head and spine first, lead hand second, other hand last.

Start each character with a neck, a waist, one shoulder and one elbow (test). Add the second arm for fights, hugs or two-handed props. Add legs only if the walk is seen. Reiniger rationed joints the same way: her Cinderella king has more moving parts than the mostly still queen ([BFI](https://www.bfi.org.uk/inside-the-archive/features/object-week-lotte-reiniger-cut-out-figures-backgrounds-cinderella)).

### Choose rotate, bend or swap

| Method | Use it for | Rule |
|---|---|---|
| Rotate | Forearm, thigh, head tilt | Both parts end in matching circles around one pivot, with the same paint and no outline across the overlap |
| Bend | Sleeve, cloth, tail, hair | Keep the ends stiff and bend only the middle |
| Swap | Hands, mouths, eyelids, new views, new body poses | Change the drawing when the outline changes |

Professional tools back this up. Toon Boom covers a joint with a small patch of the limb's own colour, without the line ([Toon Boom](https://docs.toonboom.com/help/harmony-12-2/premium/rigging/patch-articulation.html)†), and recommends swaps for mouths, hands and eyelids ([Toon Boom](https://docs.toonboom.com/help/harmony-14/premium/cut-out-animation/about-swap-drawing.html)†). Spine advises keeping the upper and lower arm rigid, smoothing only the elbow, and testing slightly past the angles you will use ([Esoteric](https://esotericsoftware.com/blog/Mesh-weight-workflows)). The lab's v3 puppet, with its bendable sleeve and a forearm emerging from under the cuff, already follows this logic. Keep it as the house joint.

Two masters disagree about hinges. Reiniger used wire hinges that vanished because strong light came from below ([Reiniger, BFI](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations)). Norstein removed hinges because they restricted natural movement ([Animation Obsessive](https://animationobsessive.substack.com/p/magic-paper)). Our front-lit painted puppets lose Reiniger's disguise, so use clean overlaps by default. Try Norstein's loose parts only for soft, painterly pieces.

### Order the right paintings

South Park builds **at least four views per character and about 12 hands for the front view alone** ([Game Informer](https://gameinformer.com/b/features/archive/2016/10/21/the-secrets-behind-south-park-s-pain-staking-animation)). A sensible starter kit for us is 4 views, 6 to 12 hands, 3 to 4 eyelid states and 12 mouths (test). Paint a separate, more detailed close-up puppet instead of enlarging the wide one, as Reiniger did ([BFI](https://www.bfi.org.uk/inside-the-archive/features/object-week-lotte-reiniger-cut-out-figures-backgrounds-cinderella)).

For a head turn, slide the features toward the turn, then swap the head at the fastest moment, under a blink. For a big pose change, hide the swap behind a turn, a prop, a flash or a passing foreground card.

## Stage real depth under one light

### Use five uneven layers

Start with five layers: foreground frame, front action, back action, middle distance, sky (test). Go to seven or nine only for a hero push-in (test). Disney's multiplane patent also shows five planes, set 6 to 24 inches apart with the camera 8 to 12 feet above ([US 2,198,006](https://patents.google.com/patent/US2198006A/en)). That makes each gap roughly **4 to 25% of the camera distance** (calc), a good range to try. Keep gaps tight around the actors and wide behind them.

On a push-in, the patent lets the sky plane move too, so the moon does not grow. It also notes that slight softness on a plane reads at once as distance ([patent](https://patents.google.com/patent/US2198006A/en)). So counter-move the sky, soften the nearest layer a little and keep the action sharp. Paint behind every foreground edge so the camera never reveals a hole. Keep orbits small, because flat cards show their edges.

For fog, copy Norstein's tracing paper: almost invisible lying on the hedgehog, but it makes him vanish when raised toward the camera ([Animation Obsessive](https://animationobsessive.substack.com/p/a-guide-to-yuri-norstein-hedgehog)). In code, slide a translucent sheet forward.

### Pick paper light or shadow light

| Scene type | Light | Look |
|---|---|---|
| Paper puppet or pop-up | From the front, offset from the camera | Contact shadows, visible card edge |
| Colour shadow | From behind the art | Glowing colour, crisp outlines and holes, dark thick areas |
| Silhouette | From behind | Solid black, with inner detail only as punched holes of light |

Do not mix the paper and shadow models in one scene unless the switch is the idea. In paper scenes, shadows stay tight at the joints and grow wider and softer as the gap grows. A lamp scene wants a warm centre, darker edges and a slow, irregular flicker of 3 to 6% (test).

Depth is also acting. In Odisha's Ravanachhaya, whose puppets have no joints, pulling the figure away from the cloth enlarges its shadow ([Wikipedia](https://en.wikipedia.org/wiki/Rabana_Chhaya)). Use it for menace, entrances and exits.

### Let one hinge drive the pop-up

A true pop-up must hold together at every angle, never pass through itself, and close fully inside the page ([geometry paper](https://cg.cs.tsinghua.edu.cn/papers/vpopup.pdf)). So one opening value should drive every piece, forwards and backwards. No source ranks mechanisms for filming; our order is a judgement:

| Mechanism | Best use |
|---|---|
| V-fold | Hero reveal: it rises and swings toward the lens |
| Tunnel book | Push-in through paper frames |
| Parallel layers | Ground, crowds, water |
| Carousel | Moving from one scene to the next |
| Pull-tab | Small gag: show the tab move first |

Hang small folds off the main one so they finish late. That gives natural follow-through without extra work.

## Run puppet and camera separately

### Pose on twos, move the camera on ones

"On twos" means a new pose every second frame, or 12 a second. Richard Williams' guidance, as reported, is twos for normal action and ones for very fast action. Threes and fours add weight, and the effect comes from **contrast between rates** ([Animation Obsessive](https://animationobsessive.substack.com/p/a-subtle-art-with-visceral-power)). Our setting: puppet on twos, camera on ones, impacts and fast hands on ones, giants on threes (test). Walking figures: let the distance covered pick the drawing, and hold the figure to the ground while a drawing is held, so the planted foot does not slide (corrected 2026-12-23, see `sprites/RULES.md`).

The lab's diorama runs at 30 frames per second and the puppet at 24. Use 24 for talking pieces so these counts hold.

### Start from this timing sheet

| Moment | Sourced | Start with (test) |
|---|---|---|
| Head move | 0 in-between drawings reads as a violent hit, 4 as a crisp order, 9 as thoughtful ([Lasseter 1987](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)) | Head turn 8–12 frames, with a blink |
| Natural walk | 12 frames per step ([Monmouth, after Williams](https://animation.monmouth.edu/instruct/wp-json/wp/v2/posts/351)) | 8 per step for a cartoon walk; it fits twos exactly |
| Blink | Close 2, hold 1, open 3 ([Bloop](https://www.bloopanimation.com/blinking-animation/)); fast close and slow open looked more natural to viewers ([Disney Research](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf)) | On twos: closed, half open, three-quarters open |
| Blink rate | Three people averaged 6.6, 8.2 and 27 a minute ([Disney Research](https://la.disneyresearch.com/wp-content/uploads/Modeling-and-Animating-Eye-Blinks-Paper.pdf)) | Random gap of 2–6 seconds, plus blinks on turns and new thoughts |
| Eye dart | 3 frames ([Bloop](https://www.bloopanimation.com/blinking-animation/)) | Eyes lead the head by 2–4 frames |
| Arm follow-through | Torso to shoulder 1–2 frames, then 2–3 per joint ([RebusFarm](https://rebusfarm.net/blog/follow-through-and-overlapping-action-the-animation-principle-that-prevents-stiff-motion), a vendor blog) | Cloth and tassels 2–4 frames after what they hang from |
| Pose hold | No firm rule found | 8 frames minimum, 12–16 if important, 24+ for a joke |
| Breath | Continues under every other action ([Minkley, 2023](https://epubs.ac.za/index.php/kronos/article/download/2227/1597/4845)) | Chest 1–2%, every 3–4 seconds, faster when upset |
| Falling or pouring | 6 frames = 31 cm, 12 frames = 1.23 m (calc) | Speed up into the landing, never slow down |

By that last row, a 30 cm chai pour lands about 6 frames after leaving the lip (calc).

### Translate Disney's 12 principles for paper

The list comes from Thomas and Johnston's *The Illusion of Life* ([Wikipedia](https://en.wikipedia.org/wiki/Twelve_basic_principles_of_animation)). We read it through John Lasseter's 1987 paper, which carried it into computer animation ([Lasseter](https://www.ics.uci.edu/~fowlkes/class/ics162/exercises/lasseter.pdf)), not from the book itself. The puppet versions below combine his advice with our adaptation.

| Principle | On our puppet |
|---|---|
| Squash and stretch | Scale the whole body and keep its volume: 3–6% for acting, 8–15% for landings (test). Never at a joint or on a rigid prop |
| Anticipation | A small opposite move first. A bigger wind-up allows a faster action |
| Staging | One mover at a time. Move the hand off the chest so it reads in silhouette |
| Straight ahead / pose to pose | Key poses for acting; simulated motion for cloth, hair and steam |
| Follow through and overlap | Hips lead, then chest, arm, hand. Vary the delays |
| Slow in and out | Ease each move, but not with the same curve everywhere |
| Arcs | Free arms swing from the joints. Pin only planted feet and hands that hold something fixed |
| Secondary action | Keep it quieter than the main action. Change expression before or after a big move, never during it |
| Timing | Heavy things start and stop slowly |
| Exaggeration | Push the pose further, not the joint speed |
| Solid drawing | Swap to a painted three-quarter or side view. Never stretch a front view |
| Appeal | Avoid "twins", where both arms match |

Two rules seem to clash here: hold the pose, but never let the puppet die. Handspring, the War Horse puppet company, resolves it. **Breath is a puppet's original movement** ([TED transcript](https://nntrn.github.io/read-tedx/transcripts/handspring_puppet_co_the_genius_puppetry_behind_war_horse.html)), and when it stops the audience's trust breaks ([Minkley](https://epubs.ac.za/index.php/kronos/article/download/2227/1597/4845)). So lock the pose and keep a small breath running. Constant sway or shaking edges are no substitute.

## Make speech land on syllables

### Get closures and silence right

Expert puppeteers advise **one open-and-close per syllable**, with lips still and ideally closed in silence. Research on puppet dubbing also found viewers more forgiving of puppets than of human faces, so only a few mouth traits must be right ([Fried & Agrawala, 2019](https://arxiv.org/pdf/1902.04285)). Advice for realistic faces says to skip some syllables. For our puppets, follow the puppet rule.

| Rule | Sourced | Start with (test) |
|---|---|---|
| Open early | 1–2 frames before the sound ([Pluralsight](https://www.pluralsight.com/resources/blog/software-development/proven-tips-animating-believable-lip-sync)) | 1 frame; 2 for strong openings |
| Hold M, B, P closed | At least 2 frames ([Escape Studios](https://escapestudiosanimation.blogspot.com/2025/02/why-animators-hold-ms-bs-ps-for-two.html)) | 3 if stressed |
| No one-frame flashes | Closed-open-closed on consecutive frames reads as an error ([Animation Apprentice](https://animationapprentice.blogspot.com/2020/10/the-secret-of-animating-lipsync.html)) | 2-frame minimum for every shape |
| Fast speech | Merge syllables under 150 ms, only within a word ([Fried & Agrawala](https://arxiv.org/pdf/1902.04285)) | Same |
| Silence | Closed | Shut the mouth in gaps over about 200 ms |
| End of sentence | Close 2–3 frames after the sound ends, sooner after a final M ([Animator Island](https://www.animatorisland.com/a-lip-sync-must-know-for-limited-style-animation/)) | Same |

Let the mouth change on ones while the body stays on twos (test). Loudness should change only how wide the mouth opens, never decide when it opens.

### Draw twelve mouths, map Hindi onto them

The free tool Rhubarb needs six basic shapes and offers three more ([Rhubarb](https://github.com/DanielSWolf/rhubarb-lip-sync)). Its letters are just names. The English column is sourced; the Hindi column is our reasoning and needs testing.

| Shape | Drawing | English | Hindi (test) |
|---|---|---|---|
| A | Closed, light pressure | P B M | प फ ब भ म |
| B | Slightly open, teeth together | K S T, EE | Dental and retroflex त ट groups, च श स, इ ई ए |
| C | Open | EH, AE | Short अ (small), soft आ |
| D | Wide open | AA | Strong आ, ऐ |
| E | Slightly rounded | AO, ER | ओ औ |
| F | Puckered | UW, OW, W | उ ऊ |
| G | Teeth on lower lip | F V | फ़, light व |
| X | Relaxed closed | Pause | Pause |

Add large versions of C and D, plus a smiling and a sad closed mouth, for **12 drawings per character** (test). Rhubarb's ninth shape, H, is for a long L and can wait.

Hindi's extra contrasts happen mostly inside the mouth, which is why the drawings carry over. A published Hindi-English lip map puts p, b and m on one mouth shape, and gives a nasal vowel the same shape as its plain version ([SLPAT 2013](https://aclanthology.org/W13-3904.pdf)). We found no published animation table for retroflex, dental or aspirated sounds.

### Take timing from the voice engine

| Voice source | Route | Watch for |
|---|---|---|
| ElevenLabs voice | It returns start and end times for **every character** ([docs](https://elevenlabs.io/docs/api-reference/text-to-speech/convert-with-timestamps)) | Simplest route for Hinglish; timing accuracy not tested |
| Fish Audio voice | Its examples show **word-level** times ([docs](https://docs.fish.audio/api-reference/endpoint/openapi-v1/text-to-speech-stream-with-timestamps.md)) | Words must be split into syllables |
| Recorded voice, client work | Montreal Forced Aligner, plus a custom word list | Its model folder has no Hindi voice model ([GitHub](https://github.com/MontrealCorpusTools/mfa-models/tree/main/acoustic)) |
| Recorded voice, non-commercial | ctc-forced-aligner | Default model is licensed for **non-commercial use only** ([model card](https://huggingface.co/MahmoudAshraf/mms-300m-1130-forced-aligner)†) |
| Quick test | Rhubarb's language-independent mode ([README](https://github.com/DanielSWolf/rhubarb-lip-sync)) | Less precise than its English mode |

One timing file should then drive mouth, head, brows, hands and blinks. This also has a long history: Reiniger began only after the story, music and soundtrack were finished, then planned shots to the measured track ([Reiniger, BFI](https://www.bfi.org.uk/sight-and-sound/features/scissors-make-films-lotte-reiniger-creating-her-magical-animations)).

### Act on one word per phrase

Choose one stressed word per phrase and make head, brow and hand agree on it. In recorded lectures, **83.1% of beat-like gesture strokes overlapped a stressed syllable** ([Shattuck-Hufnagel & Ren, 2018](https://pmc.ncbi.nlm.nih.gov/articles/PMC6137092)). Land the hand 0 to 2 frames before the stressed vowel and hold it to the end of the phrase (test). Start the head nod 2 to 6 frames early, at 2 to 4 degrees (test); our estimates differ on the lead, so try both ends.

Thought comes before movement: eyes, blink, head, body, hand. Give a real decision 12 to 24 frames of stillness after the eyes move (test). The listener breathes, watches the speaker and reacts once. South Park's team has characters blink before speaking and turn the head before the body ([Game Informer](https://gameinformer.com/b/features/archive/2016/10/21/the-secrets-behind-south-park-s-pain-staking-animation)).

A narrator mode is equally valid: mouths stay shut, one voice speaks for everyone, and gesture shows who is talking. It is the cheapest talking format we can make.

## Learn from traditions that chose limits

### India offers several different rigs

**Kerala, Tholpavakoothu: swap the pose.** About 130 deerskin puppets cover the Ramayana, usually lit by 21 coconut-oil lamps. The puppeteer shakes an anklet in time with the moving arm, and each night opens by summarising the story to come. The lower half of the screen is black for the netherworld, the white above is earth and heaven ([Venu, 1981](https://www.sahapedia.org/sites/default/files/Venu%20Tolpavakoothu%20NCPAQ%20Dec.1981%281%29.pdf)). For 9:16, stack the picture the same way and use the dark band for captions. Tie one sound to each key movement.

**Andhra, Tholu Bommalata: joint the colour.** Large figures have joints at waist, shoulders, elbows and knees and throw coloured shadows ([GKToday](https://www.gktoday.in/puppetry/)). Waiting characters are pinned to the sides of the screen, and jesters break in every few minutes ([Wikipedia](https://en.wikipedia.org/wiki/Tholu_bommalata)). This is the strongest model for talking characters.

**Odisha, Ravanachhaya: move the shape.** Its jointless black figures, moved in depth, suit pure mood.

**Karnataka, Togalu Gombeyaata: scale by rank.** Kings and religious figures are larger ([GKToday](https://www.gktoday.in/puppetry/)).

**Rajasthan.** Kathputli string puppets have no legs ([GKToday](https://www.gktoday.in/puppetry/)), proof that a character does not need them. The Kaavad is a hinged painted shrine with a secret panel behind sliding ones ([Sahapedia](https://www.rajasthanroyals.com/foundation/sahapedia/articles/the-evolving-storyline-of-rajasthans-kaavad)): a ready-made reveal structure, with each door as a beat.

**Bengal.** Patachitra painters unroll a scroll frame by frame while singing its story ([Outlook Traveller](https://www.outlooktraveller.com/explore/just-back/a-painters-village-in-west-bengal)†). That suits one long vertical painting and a travelling camera.

**Tamil Nadu and West Bengal.** Bommalattam hangs its strings from an iron ring on the puppeteer's head. Putul Nach rod puppets have mostly three joints ([GKToday](https://www.gktoday.in/puppetry/)).

Several of these details rest on Wikipedia and an exam-prep site, because the scholarly encyclopedias could not be opened. Claimed ages for these forms conflict, so keep them off screen.

### The wider world adds voice and structure

Indonesia's wayang kulit uses a special figure, the gunungan, to open the show and mark scene breaks ([Wikipedia](https://en.wikipedia.org/wiki/Wayang_kulit)). Turkey's Karagöz separates characters by dialect, sound and entrance song ([Wikipedia](https://en.wikipedia.org/wiki/Karag%C3%B6z_and_Hacivat)). One performer plays everyone, and the show ends with an apology and a trailer for the next play ([Turkish Ministry of Culture](https://yakegm.ktb.gov.tr/TR-345106/karagoz-eng.html)). That is already a series format.

Punch speaks through a reed in the performer's mouth ([V&A](https://www.vam.ac.uk/articles/thats-the-way-to-do-it-a-history-of-punch-and-judy)). Our reading is that a stiff figure with a stylised voice feels coherent, while a stiff figure with a flat, natural voice feels cheap. European toy theatre replaced a figure with another drawing when the pose changed ([Pollock's](https://www.pollockstoymuseum.co.uk/post/toy-theatre-and-puppetry/)), the same swap we use.

### Film turned limits into style

For *The Adventures of Prince Achmed* (1923–26), Reiniger's team worked on stacked glass levels and chose events that "could not be performed by any other means" ([press kit](https://cdn.shopify.com/s/files/1/0150/7896/files/PrinceAchmed2018PressKitopt.pdf)). Use the same test on every idea: if live action does it better, pick another.

Disney scaled layers into spectacle. One Pinocchio village shot used five large glass paintings and cost about $45,000 ([Walt Disney Family Museum](https://www.waltdisney.org/blog/machine-imagination-walt-disneys-pinocchio-and-multiplane-camera)). Layered depth is now the cheap part; the painting and the acting still decide the result.

China's paper-cut animators used torn edges for a misty ink-wash look, yet called the form's lack of depth its "fatal flaw" ([Animation Obsessive](https://animationobsessive.substack.com/p/magic-paper)). Real 3D spacing answers that directly. Terry Gilliam found Disney-like grace nearly impossible in cut-outs and sudden movement easy, so he wrote gags to suit ([Open Culture](https://www.openculture.com/2014/07/terry-gilliam-reveals-the-secrets-of-monty-python-animations.html)). Snap, then hold.

Limited animation made the same bargain. Anime used held stills, sliding layers, lips-only shots, repeated cycles and a reusable bank ([Tofugu](https://www.tofugu.com/japan/anime-vs-cartoons/)). Hanna-Barbera leaned on close-ups and dialogue humour for small screens ([Wikipedia](https://en.wikipedia.org/wiki/Limited_animation)). Phones are small screens too, so favour close-ups, strong poses and good lines.

### Formats this opens up

These are creative judgements; we found no data on which style performs best in short video.

| Format | Built on |
|---|---|
| Two arguing characters, one series | Karagöz comic dialogue |
| News or topical story as a sung scroll | Patachitra |
| Explainer where each door is a point | Kaavad |
| What-if story with talking characters | Colour shadow |
| Horror or myth-like mood piece | Black silhouette in depth |
| History short with pose swaps | Toy theatre |
| One voice telling a tale, mouths shut | Shadow-theatre narration |

## Respect living traditions, then test

No published community guideline on digital use was found. The rules below are our judgement, built on documented practice.

| Rule | Why |
|---|---|
| Say "inspired by", and name the form, state and community. Never call a code puppet Tholpavakoothu | It is a performed, inherited practice, not a visual filter |
| Consult or hire a living troupe, and pay them | In 1981 most performers were poor and fees tiny ([Venu](https://www.sahapedia.org/sites/default/files/Venu%20Tolpavakoothu%20NCPAQ%20Dec.1981%281%29.pdf)) |
| Leave goddess invocations, oracles and ritual lamp-lighting out of comedy and ads. Invent a secular opening | The goddess is believed to watch the performance ([Venu](https://www.sahapedia.org/sites/default/files/Venu%20Tolpavakoothu%20NCPAQ%20Dec.1981%281%29.pdf)) |
| Keep deities out of brand jokes, humiliation and slapstick | Use the form's own clowns or original characters |
| Choose one form's proportions, palette and hole patterns | A generic "Indian puppet" erases real differences |
| Never trace a living artist's designs or feed them to an image model without permission | The design is their work |
| Borrow the structure of Karagöz and Punch, not the ethnic caricature or the wife-and-baby beating | The old jokes do not carry over |

Modernising is not the problem. One Tholpavakoothu company has added LED light and acrylic colour, cut epics into short episodes and made an online film with computer graphics in 2021. It also **keeps temple performance separate from modern work** ([Critical Stages](https://www.critical-stages.org/32/?p=269)). Follow that line.

### Four tests before locking defaults

First, put one 10-second Hinglish line on the same puppet twice, once with ElevenLabs timings and once with Rhubarb, and compare. Second, render the key poses in solid black and fix any hand or prop that disappears. Third, push every joint 10 to 15% past its working range (test) and look for gaps. Fourth, play the talking shot muted, then at half speed, then check sync by ear.

Some questions stay open. We found no reliable frame-by-frame exposure data for Norstein, Gilliam, Ocelot or South Park, no study of gesture timing in Hindi or Indian English, and little solid evidence on Indian cut-out film. Do not claim any of these as precedent. The exact figures in Williams' and Preston Blair's books were not checked either.

## Conclusion

The useful surprise is that code removes the wrong constraint. It makes smooth movement free, and smooth, constant movement is what makes a cut-out look cheap. The craft now lies in refusing motion: deciding which one thing moves, when it stops, and what the character was thinking before it did.

That also settles where the money goes. Skipping video generation shifts the cost to a one-time set of paintings per character, so each further episode should get cheaper as the set is reused. Recurring characters with distinct voices are therefore a better bet than one-off spectacles.
