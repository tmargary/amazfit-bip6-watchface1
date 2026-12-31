# Amazfit Bip 6 watch faces

Several watch faces built from one shared base.

| Face | Look |
|---|---|
| [still](faces/still/README.md) | Dot dial with weather, steps, battery and date on concentric arcs |
| rays | Fading radial lines, rectangular marker track, amber seconds hand, day and weekday |
| starry-moon-rays | A large dim moon in its real phase, a soft corona, twinkling stars, the current zodiac constellation and a comet for the seconds |
| slate | Monochrome digital: two-weight time, weather, sun and moon, battery, step ring, heart rate, calories and a data-rich always-on screen |

```
base/runtime/   shared watch code: clock, seconds, weather, gauges, date, shortcuts, lifecycle
base/art/       shared Python drawing: canvas, fonts, hands, icons, numerals
base/template/  starting point copied by `npm run new`
faces/<id>/     one watch face: face.json, index.js, art.py, generated assets and previews
tools/          build commands and checks
build/<id>/     generated Zeus project and package (not in git)
```

## Commands

Needs Node.js, Python 3 and the Zeus CLI (`npm install` installs it locally; a
global `zeus` also works). Run `zeus login` once before `preview`.

```sh
npm run faces                 # list faces
npm run new my-face "My Face" # create a face with its own app ID
npm run assets rays           # regenerate images and previews
npm run hands starry-moon-rays # compare the shared hand styles on a face
npm run test rays             # checks only
npm run build rays            # images, checks, package and package audit
npm run preview rays          # show a QR code; scan it in the Zepp app's developer mode
```

`build` regenerates images; run it before `preview` after changing `art.py`.

## Making a face

1. `npm run new my-face "My Face"`, then edit `index.js` and `art.py`.
2. Create the clock directly in `setup(face)`. Wrap everything else in
   `face.optional(...)`, so a failing detail cannot take the clock down.
3. Compare `faces/my-face/artifacts/preview-comparison.png` (awake left, always-on right).
4. Put checks specific to the face in an optional `faces/my-face/checks.cjs`.

Put code in `base/` once a second face needs it. A change there affects every
face, so run the checks for all of them. Raise `version` in `face.json` for each
new build you install.

App IDs in `face.json` are for testing. Each face needs a different one;
`npm run new` picks from 20000-30000, the range Zeus uses for new projects. Use an
ID registered with Zepp before publishing.

Images use Segoe UI on Windows and Helvetica Neue on macOS, so text differs
slightly between them. macOS generation of the 0.13 images is untested.
Previews and checks do not replace testing on the watch. See AGENTS.md for
verified device facts and conventions.
