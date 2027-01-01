# Husky cursor

A small husky that follows the mouse on Hanji's portfolio (Svelte). The black dot is the real pointer, a CSS cursor, so clicks
land exactly there without lag. The dog is drawn on one small canvas and never blocks clicks.

**Before you change how he looks or moves, read `HISTORY.md`**: what was tried, what Hanji rejected, and why it is the way it is.

| File | What it is |
|---|---|
| `husky-cursor.js` | Everything: shader, poses, behaviour. No dependencies, no build step. **Edit this file directly, it is the only source.** |
| `index.html` | Test page: a button for every animation, "Watch him at one speed" (a lane with a speed slider, the gait he is in, half speed and slow motion) and a smoothness test. Run `python -m http.server` here and open it. Not part of the site. |
| `tests/check.py` | 52 behaviour checks. The clock is stepped by hand, so 26 s of sleep takes a moment. `--mode on` / `off`, `--shots out` for pictures |
| `tests/stress.py` | Random mouse behaviour, checks that he always recovers. `python tests/stress.py 1 50` |
| `tests/browsers.py` | Start, stop, settings, touch, dragging in Chromium, Firefox and WebKit |

```svelte
<script>
  import { onMount } from 'svelte'
  import { huskyCursor } from '#lib/husky/husky-cursor.js'   // plain Svelte without SvelteKit: a relative path
  onMount(() => huskyCursor())                               // returns its own clean-up function
</script>
```
Put it once, in the root layout. Options are listed at the top of the file. `stop.set({ topSpeed: 800 })` changes his speed live,
`stop.play('sit' | 'sleep' | 'wake')` skips the waiting. He stays away on the server, on touch screens, without WebGL and with reduced motion.

## What he does

| | |
|---|---|
| Walk, trot, canter, gallop | His speed in body lengths a second picks the gait, and in between he is in between two gaits (`GAITS`, measured in a gait video). Sideways at size 72: walk 175, trot 240, canter 345, gallop 540 px/s. Up and down a bit over half of that. For `onState` and his tongue everything from a canter on is a run: starts at 345, stops below 290 |
| Slowly up or down | Clear left, right, left, right steps, because a walk is hard to see from there |
| Slowly pushed up at him | Walks backwards, with no limit. Only when nothing is held |
| Ends with his back to you | After the dot has stood still for 0.6 s he walks round it and faces you |
| Left alone | Sits at 3 s. At 10 s gets up, walks one tiny circle, lies down, curls up, z's |
| Woken | Nap under 10 s: up at once. Longer: 3.55 s of stretch, yawn and head shake. A click skips it |
| Quick flicks, then stop | Tilts his head: "wait, what?" |
| Click | Left button left paw, right button right paw, middle both |
| Slider, `draggable`, `data-grab` | Held with both paws, body lined up behind the drag, level even when fast |
| `grounded`, **on by default** | Paws stay where they land, one always down, top speed 1000 px/s sideways and about 75% of that up and down. Chosen by Hanji for the site and the test page (1 January 2027) |

## Rules that must stay true

1. The state (`onState`), the tongue and the legs always agree on walking or running.
2. He never stops following in order to play something. "Wait, what?" only starts once the pointer rests.
3. Paws of the left and right side never cross, legs never stretch, and in walking and `grounded` a landed paw stays put.
4. A tapping arm keeps its length (`ARM`). His body does the reaching.
5. His head stays steady while his body sways.
6. `stop()` removes everything. The normal cursor must come back whenever he is not there.

## Code map

- Lengths are dog units: he is 2.05 tall, at size 72 one unit is 35 px. x forward, y up, z his right.
- Paws: 0 front right, 1 front left, 2 back right, 3 back left. `yaw` 0 faces you, +PI/2 faces right on the screen.
- `FRAGMENT` is his body and colours (raymarched). `pose(s)` turns the state `s` into joints. All fields of `s` are explained above it.
- `step()` runs a frame: `body()` moves him, `stride()` takes every step (standing, turning, backwards, all gaits), `sleep()` `wake()` `goRound()` `wonder()` `alongWith()` are behaviours.
- `stride()` looks up his gait for his speed (`gaitAt`), and mixes two rows of `GAITS`. How his body moves along is in `pose()`, numbers in `BACKBONE`.
- Numbers to tune: `GAITS` `BACKBONE` `QUICK` `SHIFT` `RUN` `CHASE` `LEGS` `ROUND` `NAP` `CURLED` `STRETCH` `PULL` `PANT` `ALIVE`. Head shake: `s.shake =` in `wake()`.
- `check.py` and `stress.py` add a logging line in front of `const now = puzzled > 0 ?`. Keep that line, or change `ANCHOR`.

## Working with Hanji

- Answer first, plain words, straight about what is wrong or untested. Say what you are testing if it takes a while.
- She judges by feel, often with a recording or a reference clip. Find the cause frame by frame, and **look at pictures, not only numbers**.
- Small change: run only the checks that matter. Before a commit: all of `check.py`. After touching movement: `stress.py` too.
- A new check must fail on the old version. If it passes there, it tests nothing.
- Ask before changing something she did not mention. List it as a choice instead.

## Still open

- The top speed. 1000 is about 7 strides a second, 800 is calmer.
- At the very top of the window only his legs show. Native `<dialog>` pop-ups cover him. Over an `<iframe>` he waits at its edge.
- Selecting text fast: he runs normally with one paw out, so he still bounces there. Never discussed.
- Smoothness on a real graphics card is not measured yet: use the button on the test page. A real Mac with Safari is untested too.
- Built into the site, now on the branch `svelte-5`, not live yet.

## The site: hans-min/real-portfolio (looked at 30 December 2026)

- SvelteKit 3 (settings in `vite.config.ts`), Svelte 5, Vite 8, TypeScript 7, static adapter, `chota` css. `checkJs` is on, that is why the husky file starts with `// @ts-nocheck`.
- He starts in `src/routes/+layout.svelte`, in his own `onMount(() => huskyCursor())`. Do not mix it with the other `onMount`, because his clean-up must be returned.
- Tried in the site itself: `npm run check` 0 errors, build works, he is there on the other pages too.
- **A push to `main` goes live by itself** (GitHub Actions to GitHub Pages). Work on a branch.
