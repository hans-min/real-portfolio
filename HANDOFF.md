# Handoff: Antarctic background and portfolio redesign

Written 30 December 2026 from a Claude chat, for Claude Code. It is a snapshot: run `git status` and `git log -5` first and trust the repo over this file.
Husky details live in `src/lib/husky/HUSKY.md` (loaded by `CLAUDE.md`) and are not repeated here.

## Read first: the redesign is already being built

At 19:32 Paris time on 30 December 2026, while this file was being written, another session added these files (uncommitted, nothing used them yet at that moment):

| File | What it does, from reading the code |
|---|---|
| `src/lib/snow/snowfield.ts` | Falling snow in the landing that settles on the letters of the name. The husky leaves paw prints and knocks snow off |
| `src/lib/components/PawTrail.svelte` | Paw prints that walk down the page on scroll, coloured to work on light and dark sections |
| `src/lib/images/huskySprite.png` | 10-frame pixel husky, standing on the name for visitors without the cursor husky (touch, reduced motion) |
| `src/lib/fonts/` | Bebas Neue and JetBrains Mono |

**Do not build a second version of any of this, and do not edit these files while that session is running.** Ask Hanji which session carries on. Everything under "The page today" describes the page before this work.

## Goal

A one-page portfolio Hanji is proud of, with a landing page that makes people say wow. She has a few hours a week, so work in small, shippable steps.

## State of the repo

- Branch `svelte-5`, level with `origin/svelte-5` as last fetched, last commit `08720c8`.
- Husky cursor: in the site, started from `src/routes/+layout.svelte`.
- Redesign: in progress in another session, see above. Not committed.
- Uncommitted, added by this chat:
  - `src/lib/images/antmcmurdoice_oli_20260125_lrg.jpg` (not used anywhere yet)
  - `HANDOFF.md`

**Another session is working in this folder.** Check for changes you did not make, and stage files by name, not with `git add .` or `-A`.
**A push to `main` goes live by itself.** Stay on a branch. Commit or push only when Hanji asks.

## The image

| | |
|---|---|
| Shows | Sea ice at McMurdo Sound, Antarctica, 25 January 2026 (Landsat 8 OLI) |
| Size | 1145 x 763 px, 427 KB, JPEG |
| Page | https://science.nasa.gov/earth/earth-observatory/cracking-antarctic-sea-ice/ |
| Rights | NASA / USGS, no third-party owner listed on the page. Show the credit |
| Credit | NASA Earth Observatory image by Michala Garrison, using Landsat data from the U.S. Geological Survey |

**Too small for a sharp full-width hero**: at 1920 px wide it is stretched about 1.7x. Fine for a smaller section, or blurred or faded.
For a sharp hero, look for a larger, wider Landsat scene (https://earthexplorer.usgs.gov). Not searched yet. Check the pixel size before choosing.

Do not use the New York Times Antarctica map that started this search: it is copyrighted.

## The page today

Looked at on 30 December 2026: a separate copy of `08720c8`, in Chromium at 1440 x 900 and 390 x 844. `npm run check` gave 0 errors and `npm run build` worked (on Node 22, the deploy uses 26).

- One page: landing, About, Skills, Projects (4), Contact, footer. Top menu, en/fr switch.
- The landing is a pale blue-to-white gradient (on `body`, in `styles.css`) with dark text on the left. Clean, but mostly empty: the husky is the only thing that stands out.
- The rest is white-blue with plain text, small project pictures and orange tool labels. No dark part, snow or paw prints yet.
- On touch screens the husky does not appear, by design. **So a phone visitor gets no special moment at all** (the new pixel husky is meant for this).

### The NASA image tried behind the landing

Quick test with CSS only, nothing saved in the repo:

- **Desktop: the text becomes hard to read.** The dark rock and water sit on the left, right behind "Hi, I'm Minh Hanh". The calm ice is in the middle and right.
- **Phone: it works better.** The crop is mostly plain ice, with one dark crack behind the name.
- The husky stays easy to see on the ice. His black dot was not checked, and may get lost over the dark water.
- The ice is neutral grey, while the site is blue. It needs a blue tint to match.
- `.hero` sits inside chota's centred `.container` and is 760 px wide at 1440. A full-width picture needs its own layer outside it. The `100vw` negative-margin trick came out off-centre.

### Problems already on the page

1. **LinkedIn and GitHub icons are broken** in the landing and the footer: `icongr.am` failed from the browser and from Hanji's PC.
2. **The JavaScript logo is broken**: `logo-javascript.svg` on worldvectorlogo returns 404. Saving all icons in the repo fixes 1 and 2 and stops it happening again.
3. `poule.png` is 2.7 MB (960 x 1280) but shown about 240 px wide on desktop. It is most of the 3.8 MB build.
4. In French on a phone the page is wider than the screen (410 px on 390), so it scrolls sideways. Cause not looked into.
5. Section links use the translated name (`#Skills`, `#Compétences`), so a shared link breaks in the other language.
6. Contact placeholders and reasons are English only. "Ca roule ma poule" has a picture link that goes nowhere. The footer says 2024 and "arkward" (awkward?).

## Design direction agreed earlier

- Ice-blue hero with snow particles that part around the animal
- Paw prints that appear on scroll
- Dark middle for about and projects, back to light for contact

The original plan had a white wolf sprite (Aseprite, 10 frames, 96 x 96 px) following the cursor. The husky came later and now does that job.

## Ask Hanji first

The suggestions are from the chat, not her decisions.

1. **Which session carries on with the redesign?** Only one should edit these files.
2. **Where does the NASA image go, if anywhere?** The landing is getting snow, snow-covered letters and a husky. A detailed photo behind that would be busy, it is too small to be sharp there, and it hurts the text on desktop. Suggestion: not in the landing. Use it as a band between sections or a faint texture, or leave it out.
3. **Fix the problems listed above?** Suggestion: yes for 1 to 4. They are small and visible.

The new code seems to settle these, but Hanji has not confirmed them in this chat:

- The husky replaces the wolf.
- Snow and paw prints stay. A dark middle seems planned, because the paw print colour is chosen for it.
- Phone visitors get the pixel husky.

## Next steps

1. Get the answers above, then run `git status` and see how far the other session is.
2. If agreed, fix the broken icons, `poule.png` and the French phone width in their own commit.
3. If the image is used outside the landing, import it from `#lib/images/...` so Vite handles the `/real-portfolio` base path. A hard-coded `/image.jpg` breaks on GitHub Pages. Tint it blue and compress it (WebP or AVIF). If it is not used, delete it.
4. If it is used, put the credit where visitors can see it, for example in `Footer.svelte` or on the `legalNotice` page. Text on the site is in English and French (`src/lib/locale`).
5. When the redesign is wired in, check: text readable over the snow, husky and black dot visible on the dark part, smooth on a phone, calm with reduced motion.
6. Run `npm run check` and `npm run build`, then look at both languages on desktop and phone.

Delete this file when it is no longer useful.
