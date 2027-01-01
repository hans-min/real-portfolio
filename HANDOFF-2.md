# Handoff 2: the snow redesign

Written 30 December 2026, from the Claude chat that built the redesign, for Claude Code.
Run `git status` and `git log -5` first and trust the repo over this file.

- **Newer than `HANDOFF.md`** where they disagree. That file comes from a different chat and describes the page before this work. Still useful there: the NASA image (size, rights, credit) and what happened when it was tried behind the landing.
- Husky: `src/lib/husky/HUSKY.md`, already loaded by `CLAUDE.md`.

## State

- Branch `svelte-5`, last commit `08720c8`. **The whole redesign is uncommitted.** Nothing is live.
- The chat that built it is finished. You can edit these files.
- **A push to `main` goes live by itself.** Commit or push only when Hanji asks. Stage by name, not `git add .`: the NASA image and the handoff files are in the folder too.

| File | |
|---|---|
| `src/lib/snow/snowfield.ts` | new. Everything on the landing canvases: snow, snow on the letters, paw prints, pixel husky |
| `src/lib/components/PawTrail.svelte` | new. Paw prints down the page on scroll |
| `src/lib/images/huskySprite.png` | new. Hanji's Aseprite dog, 10 frames of 96 x 96, cream fur recoloured to snow white |
| `src/lib/fonts/` | new. Bebas Neue, JetBrains Mono and their licences, so nothing loads from Google |
| `Landing` `Section` `Skills` `SkillCard` `ProjectCard` (`src/lib/components/`) | rewritten markup and styles |
| `+layout` `+page` `Header` `styles.css` (`src/routes/`) | full-width home page, colours, fonts, header |

`husky-cursor.js`, `ContactForm`, `Footer`, `LocaleSelector`, the texts and `package-lock.json` were not changed.

## The page now

Landing (ice blue) > About, Skills, Projects (dark) > Contact and footer (ice blue).

- **Landing:** the name fills the width. Snow falls and settles on the letters. The husky leaves prints that fade in 14 s and knocks snow off letters he runs through.
- **Paw trail:** starts under the landing, winds left and right behind the content, and disappears again when you scroll up.
- **Touch screens and reduced motion:** the husky does not come, so the pixel dog stands on the name. With reduced motion everything stands still.
  To see him on a computer: F12, phone view (Ctrl+Shift+M), then reload, because the mouse check only runs on load.
- **The pixel dog is nowhere else.** A dog sitting in Contact on a computer is the husky: he follows the cursor and sits after 3 s.

## How it works, and what breaks it

- **1rem is 10px**, because of `chota`. Sizes written for 16px come out far too small.
- **The snow finds the husky from outside**: `husky()` in `snowfield.ts` takes the first `html > canvas`, reads its `transform`, and puts his paws at 0.69 of its height. If `husky-cursor.js` changes how it places or sizes its canvas, the prints go wrong without an error.
- `hasMouse` in `snowfield.ts` copies the husky's own check for a mouse. Change both together. It does not cover "no WebGL": then there is a mouse but no dog at all.
- **Snow on the letters:** each word is drawn off screen and scanned per 2px column for its highest ink. It needs the font loaded and the words as inline elements. Change the font or the name and it adapts.
- **Layers in the landing:** prints, then the name, then the snow, then the small text. Small text is in front because a flake hid a whole letter ("CitHub").
- **Layers below it:** section background, then trail (`z-index: 1`), then `.inner` (`z-index: 2`). A new section must use `Section.svelte`, or the trail runs over its text.
- Colours are variables in `styles.css`: `--ice` `--ink` `--night` `--moon` `--tongue`. The pink is the husky's tongue and the only warm colour.
- Numbers to tune: `PRINT_LIFE` `STEP` `FRAME_TIME` and `limit` in `snowfield.ts`, `STRIDE` and the wave in `at()` in `PawTrail.svelte`. Hanji found the dog's first animation speed too fast, so `FRAME_TIME` is 0.32 s.

## Tested, and not

Tested on a build in a separate copy with the same files (Chromium, Node 22):

- `npm run check`: 0 errors, 0 warnings. `npm run build` works.
- No page errors on load, scroll, language switch, or going to Legal Notice and back.
- No sideways scrolling at 320, 768, 1360 and 1920 px, nor in French at 320, 360 and 390 px. The French phone problem in `HANDOFF.md` is gone.
- About 60 fps on the landing with the mouse still, without a graphics card.

**Not tested:** Firefox, Safari, a real phone, Hanji's own PC, frame rate while the husky runs through snow, the husky's own tests (his file did not change), sending the contact form.

## Known problems

Seen on the new page:

1. **Footer icons are broken.** `icongr.am` fails here and, per `HANDOFF.md`, on Hanji's PC. The landing now uses text links; the footer still has the icons.
2. **`poule.png` is 2.7 MB** of a 3.8 MB build. Resize it and save as WebP.
3. **The menu always marks "About"** until you click another item. It does not follow the scroll.
4. **The header turns grey** over the dark sections, because it is see-through light blue.
5. **The trail passes behind some text** in Projects. Faint, but look at it.
6. The right half of About is empty on a wide screen, apart from the trail.
7. "Ca roule ma poule" has a title and picture link that go nowhere.
8. The language is back to English after a reload.
9. In French, the contact reasons and placeholders are still English.
10. The footer says 2024 and "arkward". The second may be a joke, so ask.

From reading the code or from the tools:

11. Section ids are the translated names (`#Projects`, `#Projets`), so a shared link breaks in the other language.
12. The skill logos load from `cdn.worldvectorlogo.com`. One was already dead (JavaScript, replaced). Copies in the repo would not break.
13. `npm ci` fails: `picomatch@4.0.7` is missing from `package-lock.json`. The deploy uses `npm install`, which works. Running `npm install` once adds it.
14. Without JavaScript the page stays invisible (`body` starts at `opacity: 0`). This was there before.

## Questions for Hanji

Suggestions are Claude's, not her decisions. Ask 1 first: the rest depends on it.

1. **Does the new page feel right?** She has not reacted to it yet. Ask about the size of the name, the amount of snow, and how fast the prints fade.
2. **Does the husky replace the wolf for good?** Assumed yes.
3. **Is the pixel dog right for phones?** It is her own drawing, but in another style than the husky. They never appear together. Alternative: a still picture of the husky.
   **Should computer visitors see him too?** Leaving him out there was Claude's choice, not hers. Discussed with her, not decided, not built:
   - a) He waits in Contact, by the form where the paw trail ends, for everyone. Claude's suggestion: it was in the early plan ("wolf sits alone, waiting") and keeps the two styles apart.
   - b) He stands on the name while the husky runs around. Small change, but both styles are side by side.
   - c) Keep it as it is.

   His 10 frames only show him standing and wagging. Sitting needs a new drawing from Hanji. The original `.aseprite` file is not in the repo.
4. **Where does the NASA image go?** Suggestion: not in the landing, where it is too small and competes with the snow. Faded behind Contact, or leave it out and delete the file. If used, the credit must be visible.
5. **Is the dark part too long?** It is three sections, about 3900 of 5500 px at 1360 px wide. The agreed plan named only about and projects.
6. **What goes in the empty half of About?** A photo, a short timeline (Vietnam, Lyon, Paris), or nothing.
7. **Is the text still true?** It should match her current job title and studies. The skills list has no Jenkins, Jira or API testing, although test automation is her job.
8. **Fix known problems 1 to 4 now?** Suggestion: yes, they are small and visible.
9. **Commit this, and on which branch?** Suggestion: a new branch from `svelte-5`, for example `snow-landing`.

## Next steps

1. `npm run dev`, look at it together on desktop and on a real phone, and get the answers above.
2. Commit the redesign as it is, so there is a point to go back to.
3. Fix problems 1 to 4 in their own commit.
4. Try Firefox and Safari, then decide about going live.
5. Move what stays true ("How it works, and what breaks it") into `CLAUDE.md` or a file next to the code, and delete both handoff files.
