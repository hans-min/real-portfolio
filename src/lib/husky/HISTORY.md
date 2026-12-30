# How the husky got this way

The full story of the chat in which he was made (December 2026), so nobody repeats what was already tried.
Format: what Hanji said or wanted, what was tried, what stayed. Newest things are at the end of each part.

## 1. How he looks

Brief: a husky puppy in the flat "sticker" style of a reference dog: one soft continuous body, big head, short legs, few details.

| Topic | Tried and rejected | What stayed |
|---|---|---|
| First version | Separate 2D shapes: "ugly, nothing like the ref" | One raymarched body whose parts melt together |
| Detail | Fur teeth, blue eyes, highlights, a drawn mouth: too much, not soft | Plain black oval eyes, no mouth line |
| Ears | Pink insides, sharp or too round, a white glow | Grey, upright, soft tips, no glow |
| Face | White jaw that slid like a mask. Round eyes were tried, "nah keep B" | Dark coat, white cheeks and snout, black oval eyes below big white eyebrow dots, grey running down to the nose |
| Neck and chest | White neck: "looks like he's in a hoodie", twice | Dark collar, then a white chest patch on its own, then dark coat again |
| Cheeks | Several shapes | The earlier round cheek |
| Legs | White that moved oddly with the leg | Dark legs, white paws |
| Mouth when running | Open too far, a gap in the jaw, tongue too long | Slightly open, short tongue |
| Proportions | Too short, then too long, not high enough | Measured against the reference with a ruler: 2.05 units tall |
| Outline and pose | White sticker outline | Outline off by default, it is an option |

A Blender version exists (`husky.blend`), made from the same shapes. It is not used by the website and not kept in step.

## 2. How he follows

- Goal: his own animal, not a sticker on the pointer. He sees the dot, turns, pushes off, brakes. The first version followed without weight ("not physical").
- **Footsteps** are procedural, no animation clips. Asked for along the way: true four-beat walk, pinned paws, fewer steps, no overlapping paws, weight over
  the standing legs. When turning he moves two opposite paws, then the other two, outer side first.
- **Trot was dropped.** Walk and run only: three gaits switched too often and slow/fast changes looked odd.
- **Run thresholds.** Went from one number to separate ones, because up and down looks faster than it is. Then sideways was raised to 400 px/s at her request, diagonals blend.
- **Up and down** took the most rounds. Full strides: "bouncing". Calmed down: "looks like his feet aren't moving". Alternating run: "just walks quickly".
  Result: drawn left, right steps when slow. When fast, front paws land one just after the other, then both are in the air and his body rises.
  Landing together looks like a rabbit.
- **Label said running, legs walked**: state, tongue and legs used different rules. Now one rule.
- **Lively walk** (four proposals, all accepted): steady head, no head tilt per step, uneven steps, soft tail. Before: "looks like a robot". Switches in `ALIVE`.
- **Tongue** out 1 s after he starts running, in 0.8 s after he stops.

## 3. Grounded mode

Wish: paws always on the ground, so he must catch up when the mouse is fast. First a separate page, then one checkbox. Up and down felt much slower than sideways,
because the same pixels are more ground from this low camera. `DEPTH` was relaxed, so it is now about 75%. Default top speed was raised from 640 to 1000 px/s.

## 4. Behaviours

- **"Wait, what?"** First it interrupted the chase and felt like lag. Then it hardly ever appeared because of a cooldown (removed). It also ran when he faced away. Now: at least three
  flicks, pointer at rest, he turns to you first if needed. It never blocks following.
- **Sitting** only after 3 s. The tail wagged too fast at first.
- **Showing his face.** She wants to see his face when the mouse stops. He walks round the dot. First it triggered during short pauses on the way up, so now the dot must stay within 3 px for 0.6 s.
  Near the top of the window there is no room behind the dot, so he turns on the spot.
- **Walking backwards** when the dot comes slowly straight up at him. A distance limit was tried and removed. Allowed only when nothing is held. The button "Walk up and down" makes a U-turn so that he does not back up there.
- **Tap.** His arm grew to reach the dot. Now it has a fixed length and the body draws back, then leans in. The option to swap paws was removed: left button is his left paw.
- **Sleep** after 10 s, from a reference clip. Fixed on the way: a head that looked too big, a paw shadow on his face, a hind leg reaching too far, hind legs that tilted forward, white of the hind leg popping, a colour block.
  He first shuffled round on the spot, now he really walks the tiny circle. Then curled up tighter, tail over his nose.
- **Waking up.** First version looked like leaning, not stretching: head too high, paws under his chin, in and out too fast. Now rear high, head below it, front legs sliding out, a slow push with a tremble, a yawn.
  Head shake: 33 degrees each side, 10 swings in half a second (was 21 degrees and 7).
- **Dragging.** First he stayed on his side of the thing and walked backwards. A reference clip (a dachshund dragging a file) showed the better way: he lines up with the drag, body behind it, and swings
  round in about a quarter of a second. Fast drags made him hop (up to 12 px), now his body stays level and only the back legs hurry.

## 5. Bugs that only testing found

| Bug | Cause | Lesson |
|---|---|---|
| Slider let go by itself on the real page | `blur` of another field bubbled up to a window listener | Test the real page too |
| Legs many times too long, grounded, wild drags | Pinned paws while the body was not speed limited | Random testing finds what scripts do not |
| Slid far out of the window after a flung drag, grounded | He kept drag speed but could only brake gently | Same |
| Snapped upright when clicked during the stretch | Pose values set to 0 at once | Always ease out, also when interrupted |
| Drawn hundreds of px off | `transform` on `<body>` moves `position: fixed` children | The canvas now sits in `<html>` |
| Invisible when `size` was left empty | `undefined` replaced the default | Empty options mean the default |
| Error on every click with a wrong `grab` | Selector was never checked | Checked once at the start |

Test traps: look at the frames as well as the numbers. Straight, even mouse paths hide problems. A test that logs only after the event misses the jump (this happened: two new checks passed on the broken version).

## 6. What was tested, and what was not

Tested: Chromium, Firefox and WebKit with a simulated mouse, on a computer without a graphics card, where he still kept 60 pictures a second at size 72.
Also built into an empty Svelte 5 + Vite project: he starts, leaves with the component and comes back, without errors.
Not tested: a real Safari on a Mac, a real graphics card, a trackpad, more than one monitor, a page with heavy animation of its own.

## 7. Older material

The pictures, GIFs, `husky.blend` and the first rig page are in the Outputs of the original chat, not in this folder. The test page also lives as a private Claude artifact called "Husky cursor". It does not update by itself when you edit the code here.
