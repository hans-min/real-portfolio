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
- **Quick turns** (31 December 2026): "his one feet look too weird", and the steps after it too. Cause: two paws stayed planted while he spun at full speed, so a back leg was pulled out long,
  then all four stood still while his body was already leaving, and he shuffled to catch up. Now his paws come along while he whips round (`whip`), his tail swings less far out,
  and the two paws furthest behind set off first with a quick step (`setOff`). Not when grounded.
  Then "the foot is still weird, especially the shadow". While his back half trails behind, both back legs were on the same side of his middle, so the near one was painted in the dark shade of the far one,
  with a blurry patch on his flank. The shade now goes by which leg it is. The shadow on the ground broke into streaks between legs, tail and head: it is softer now, and in one piece, in every pose.
  Then "that one leg still stretches too far". Looked at a slow-motion video of a dog turning on the spot (youtube 6D6gdTJSUQo, 58 to 60 s): the back feet stay under the bottom and take quick little steps,
  the front feet do the reaching, no back leg ever trails. Ours were held where they would be if he were straight, while his hips were still swinging round. Now they stay under his hips.
  First with short hurried steps after the turn: "his feet does weird movement after turning at every speed" (1 January 2027). He came round at full speed with all four paws in their standing spots, so no rhythm
  could start from there: his back paws tapped down 7 times in 0.4 s. And a turn ended his run, so he shuffled and then ran again. Hurried steps removed. Now he opens his legs into the coming stride while
  he is still turning (`land`, `stand`), pushes off with one back paw and the opposite front paw (`first`), the first stride is a trot step also when `trot` is off, and a quick turn no longer ends a run.
  Lesson: do not speed up steps that are out of step. Put the paws where the rhythm can start.
- **Trot was dropped.** Walk and run only: three gaits switched too often and slow/fast changes looked odd.
- **Run thresholds.** Went from one number to separate ones, because up and down looks faster than it is. Then sideways was raised to 400 px/s at her request, diagonals blend.
- **Up and down** took the most rounds. Full strides: "bouncing". Calmed down: "looks like his feet aren't moving". Alternating run: "just walks quickly".
  Result: drawn left, right steps when slow. When fast, front paws land one just after the other, then both are in the air and his body rises.
  Landing together looks like a rabbit.
- **Label said running, legs walked**: state, tongue and legs used different rules. Now one rule.
- **Lively walk** (four proposals, all accepted): steady head, no head tilt per step, uneven steps, soft tail. Before: "looks like a robot". Switches in `ALIVE`.
- **Sideways run** (31 December 2026), after a video of animal gaits with a tall, slim dog. Before: both front paws landed together at full speed, half the stride in the air, a stiff back that tipped 42 degrees.
  First try, front paws only: "back feet looks wrong". Second try, the video's long kick out behind: "still weird, our husky is small, a puppy". What stayed: the order and timing of the video, but short round
  back steps under him, a slightly round back, less tipping (25 degrees). Lesson: take the rhythm from a reference, never the size of the movement.
- **Tongue** out 1 s after he starts running, in 0.8 s after he stops.

## 3. Grounded mode

Wish: paws always on the ground, so he must catch up when the mouse is fast. First a separate page, then one checkbox. Up and down felt much slower than sideways,
because the same pixels are more ground from this low camera. `DEPTH` was relaxed, so it is now about 75%. Default top speed was raised from 640 to 1000 px/s.

**Default since 1 January 2027**, on the site and the test page: "when turning his feet suddenly isn't grounded anymore". With free paws they slid up to 21 px a frame while he turned. Grounded they do not slide at all,
and a quick turn no longer ends his run there either: before, one paw slipped as he changed from run to walk and back, and a back leg was left far behind.

**One stride for every gait** (1 January 2027, a trial in `trial.js`). Hanji: "1 procedural function and it choose automatically the correct gait". Measured in the gait video, all six gaits are one loop: only when each paw
lands and how long it stays down change. So his speed gives one number (0 walk, 1 trot, 2 run), and the stride is a mix of the neighbouring rows in `GAITS`. Each paw has its own direction, his walk and his turn put together,
so turning and walking backwards need no code of their own. Free paws are the same stride with shorter times on the ground. It replaces `walk`, `trot`, `gallop` and `bound`.
It started because he hopped after a turn at 360 px/s: he kept running there, and a run bounces about 9 px. Now it is about 3.5 px.

**Speed in body lengths** (1 January 2027, same trial). Hanji: "better to use his speed with body size". The dog in the video is 222 px from chest to rump, the husky 1.5 units (53 px at size 72).
Measured in body lengths a second: walk 1.1, amble and pace 2.2, trot 3.05, canter 4.35, gallop 6.85. A small dog changes gait at more body lengths a second, so these are multiplied by `QUICK` 1.5 (a guess: 28 cm against 65 cm at the
shoulder, square root). At size 72 that is trot 241, canter 344, gallop 541 px/s. He counts as running from the canter on. One rule for all directions, up and down needs no numbers of its own any more.
The canter is now a gait of its own: a trot in which one of the two diagonal pairs comes apart. Lesson: going straight up, a paw landed further ahead than the "too far, lift it" limit, lifted again at once, and one back paw
was dragged along. All checks passed, only a picture showed it. Now there is a check.

**Both paws of one side swing together in the walk** (1 January 2027, same trial). Hanji, comparing with the video: "both feet on the same side move up together, and our dog doesnt do that". All paws stayed down equally long (62%), so the
back paw left 3 twelfths of a stride before the front one. In the video the back paws stay down about 75%, the front ones about 62%, and the front one follows within one twelfth. Now `back` in `GAITS` keeps the back paws down longer,
only in the walk. Lesson: the paw chart in the video shows when paws land, look at the drawn dog for when they leave. In the canter the two even disagree: he follows the chart.

**The walk is now the amble of the video, still called walk** (1 January 2027, same trial). Hanji: "amble (which replace our walk animation, but we still name it walk) -> trot -> canter -> gallop". The front paw lands 14% of a stride after the
back one on its side (the video's walk: 25%), and both swing forward together. It has the amble's speed, 2.2 body lengths a second: he walks up to about 174 px/s at size 72, and is in a full trot at 241.
Lesson: the front paws now shift further on the way to the trot. When he sped up suddenly, one tapped the ground for 0.05 s and lifted again. All checks passed. Now a landed paw stays for at least 60% of a normal step (`p.down`).
With 75% a paw slid in turns.

**More body in the trot and canter** (1 January 2027, same trial). Hanji: "his body doesnt move as much as the vid, so he looks slow". Measured in % of body length, video against husky: trot rises 5 / 2.5, canter rises 6.5 / 2.3, head in the
canter 22 / 6. His canter also rose at the wrong moment: a dog is highest just before his back paws land (0.96 of the stride), he was highest at 0.51, so rising and rocking cancelled out. With exactly the video's numbers it was hardly
visible on a small round dog. Now a third more: trot 6, canter 8, head 16, and he stretches and gathers more. From canter to gallop the moment slides on from 0.96 to 1.52. Sliding back to 0.52 made his head go still in between.
In quick turns all of it is smaller, because at 9 px Hanji saw hopping. Right after a turn at 360 px/s his chest moves about 6 px. Numbers: `BACKBONE`.
Then Hanji: "the way it body move up just make it leg longer". His paws stay planted, so rising above his normal height can only stretch the legs (back leg 0.91 to 0.95 units). Now he sinks into his legs and comes back up (`sink`): the same
movement, longest back leg 0.88. Lesson: with grounded paws every up and down has to go below his normal height.

**The trial is the real husky** (1 January 2027). Hanji: "Looks right", then "Make it the real one". `trial.js` became `husky-cursor.js`. Gone with the old one: `walk()` `trot()` `gallop()` `bound()`, `GALLOP`, `MARCH` and the option `trot`.
The old file was never committed. A copy is on Hanji's computer, in the folder `husky-backup`. Tested on the real files: `check.py`, `stress.py` 192 rounds, `browsers.py` in Chromium 156, Firefox 140 and WebKit, and every page of the site in Firefox and WebKit.
Two mistakes in `browsers.py` came out, the old husky had them too: new Chromium loses the picture with `--use-gl=swiftshader` (now `--use-angle`), and at rest he only draws every other frame, so reading his canvas once can find it empty.
Once, in one full window screenshot in WebKit, he was missing. 42 more could not repeat it.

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

Slow motion trap: a picture every 3 ms is skipped by the drawing limit and he moves in steps of 1/240 s, so a slowed down page looks jerky while the run is fine. The lane on the test page avoids this by running a changed copy.

Test traps: look at the frames as well as the numbers. Straight, even mouse paths hide problems. A test that logs only after the event misses the jump (this happened: two new checks passed on the broken version).

## 6. What was tested, and what was not

Tested: Chromium, Firefox and WebKit with a simulated mouse, on a computer without a graphics card, where he still kept 60 pictures a second at size 72.
Also built into an empty Svelte 5 + Vite project: he starts, leaves with the component and comes back, without errors.
Not tested: a real Safari on a Mac, a real graphics card, a trackpad, more than one monitor, a page with heavy animation of its own.

## 7. Older material

The pictures, GIFs, `husky.blend` and the first rig page are in the Outputs of the original chat, not in this folder. The test page also lives as a private Claude artifact called "Husky cursor". It does not update by itself when you edit the code here.
