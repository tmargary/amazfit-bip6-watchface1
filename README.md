<p align="center">
  <img src="docs/images/hero.svg" width="100%" alt="Four watch faces on the Amazfit Bip 6: Starry Moon Rays, Slate, Rays and Still">
</p>

<p align="center">
  <a href="#the-faces">The faces</a> ·
  <a href="#put-one-on-your-watch">Install</a> ·
  <a href="#make-your-own">Make your own</a> ·
  <a href="#how-it-works">How it works</a>
</p>

Watch faces for the **Amazfit Bip 6** (390 × 450 AMOLED). Each one has its own always-on
screen and installs separately. All of them share one small base of watch code and drawing
code, so a new face needs little more than a dial and a layout.

Every picture here is drawn from the same generated images the watch uses. The first watch
above is animated: it sleeps, then wakes the way the real face does.

## The faces

| Face | Style | Awake | Always-on |
|---|---|---|---|
| [**Starry Moon Rays**](#starry-moon-rays) | Analog, night sky | Moon phase, constellation, date, seconds | Hands, hour dots, date |
| [**Slate**](#slate) | Digital, monochrome | Time, weather, sun, moon, activity, status | Time, date, temperature, battery, steps |
| [**Rays**](#rays) | Analog, graphic | Date, sweeping seconds | Hands, hour markers |
| [**Still**](#still) | Analog, minimal | Weather, steps, battery, date | Hands, hour dots |

### Starry Moon Rays

<img src="docs/images/starry-moon-rays.svg" width="100%" alt="Starry Moon Rays awake, with a lit moon and the Capricornus constellation, and always-on, with only hands, dots and date">

A quiet night sky with the moon at its center.

- **Real moon phase**, worked out from the date, in 30 steps.
- **The current zodiac constellation** above it, drawn from real star positions.
- **A comet for the seconds**, circling the moon once a minute.
- **Twinkling stars**, each on its own slow rhythm.
- **A wake animation:** moonlight spreads from behind the moon, then the moon brightens.

<img src="faces/starry-moon-rays/artifacts/wake-animation.png" width="100%" alt="Five steps of the wake animation, from a dark screen to the full night sky">

<details>
<summary><b>See the moon phases and all twelve constellations</b></summary>
<br>
<img src="faces/starry-moon-rays/artifacts/moon-phases.png" width="100%" alt="The face at new moon, crescent and full moon">
<br><br>
<img src="faces/starry-moon-rays/artifacts/zodiac.png" width="100%" alt="The twelve zodiac constellations">
</details>

South of the equator? Set `southernHemisphere: true` in
[`config.js`](faces/starry-moon-rays/config.js) to mirror the moon. The constellation,
twinkling and wake animation can be switched off there too.

### Slate

<img src="docs/images/slate.svg" width="100%" alt="Slate awake, with weather, time, steps, heart rate and calories in panels, and always-on, with a reduced set of readings">

Everything at a glance, in black, white and gray.

- **Weather:** current, low and high temperature, humidity and UV index.
- **Sky:** sunrise, sunset and moon phase.
- **Activity:** step ring with distance, heart rate and calories.
- **Status:** battery, alarm, do not disturb, phone connection and lock.

### Rays

<img src="docs/images/rays.svg" width="100%" alt="Rays awake, with fading radial lines and an amber seconds hand, and always-on, with hands and hour markers">

Fine lines fade toward the center, framed by a rectangular track of hour markers, with one
amber seconds hand. The day and weekday sit below the center.

### Still

<img src="docs/images/still.svg" width="100%" alt="Still awake, with weather, steps, date and battery on arcs around the dial, and always-on, with hands and dots">

A plain dot dial with four readings on arcs around it: the day's temperature range on top,
steps toward your goal at lower left, battery at lower right, and progress through the month
below. Heart rate or calories can take the place of weather, steps or battery.
[Design notes](faces/still/README.md)

## Put one on your watch

You need [Node.js](https://nodejs.org), [Python 3](https://www.python.org), a Zepp account and
the Zepp app with developer mode turned on.

```sh
npm install                        # the Zeus CLI, Zepp's build tool
npx zeus login                     # once
npm run build starry-moon-rays     # draw the images, check and package the face
npm run preview starry-moon-rays   # upload it and show a QR code
```

Scan the QR code with the scanner in the Zepp app's developer mode. Swap in `slate`, `rays` or
`still` for the others, and upload **one face at a time**.

## Make your own

```sh
npm run new my-face "My Face"
```

This creates `faces/my-face/` with its own app ID. Then:

1. Edit `index.js` (what the watch shows) and `art.py` (how it looks).
2. Run `npm run build my-face`.
3. Compare the awake and always-on screens in
   `faces/my-face/artifacts/preview-comparison.png`.

Create the clock directly in `setup(face)` and wrap everything else in `face.optional(...)`.
That way, if a detail fails, the time still shows.

### Pick a pair of hands

<img src="docs/images/hands.svg" width="100%" alt="Eleven hand styles: blade, needle, baton, skeleton, crescent, breguet, leaf, dauphine, arrow, trail and lume">

Eleven styles are ready to use, and a face switches between them by name. Starry Moon Rays wears
`breguet`; run `npm run hands starry-moon-rays` to see the others on it.

### Commands

| Command | What it does |
|---|---|
| `npm run faces` | List the faces with their versions and app IDs |
| `npm run new <id> "<Name>"` | Create a face |
| `npm run assets <id>` | Redraw a face's images and previews |
| `npm run test <id>` | Run the checks only |
| `npm run build <id>` | Draw, check, package and inspect the package |
| `npm run preview <id>` | Upload and show a QR code |
| `npm run hands <id>` | Compare hand styles on a face that supports it |
| `npm run readme` | Redraw the pictures on this page |

`preview` does not redraw images, so run `build` first after changing `art.py`.

## How it works

```mermaid
flowchart LR
    R["base/runtime<br>clock, weather, moon,<br>readings, animation"] --> F["faces/&lt;id&gt;<br>index.js + art.py"]
    A["base/art<br>fonts, hands, icons,<br>night sky"] --> F
    F -->|npm run build| B["build/&lt;id&gt;<br>checked package"]
    B -->|npm run preview| W["Your Bip 6"]
```

```
base/runtime/   shared watch code (JavaScript)
base/art/       shared drawing code (Python, no packages needed)
base/template/  starting point for new faces
faces/<id>/     one face: settings, code, artwork and previews
tools/          build commands and checks
docs/images/    pictures on this page
```

- **No image editor.** Python draws every dial, hand, icon and number.
- **Always-on uses only the watch's own widgets.** No face code runs on that screen, so the
  watch itself keeps the time and readings up to date.
- **Checks on every build** look for missing images, wrong hand pivots, stray always-on details
  and edges damaged by image conversion.

<details>
<summary><b>Notes for contributors</b></summary>

- Put code in `base/` once a second face needs it. A change there affects every face, so run
  the checks for all of them.
- Raise `version` in `face.json` for each build you install.
- App IDs in `face.json` are for testing, and each face needs a different one. `npm run new`
  picks from 20000–30000, as Zeus does. Use an ID registered with Zepp before publishing.
- Checks specific to one face go in an optional `faces/<id>/checks.cjs`.
- Text uses Segoe UI on Windows and Helvetica Neue on macOS, so it differs slightly. Drawing
  the current images on macOS is untested.
- Previews and checks do not replace testing on the watch.
- [AGENTS.md](AGENTS.md) records device facts and conventions.

</details>

## Credits

Constellation data is derived from [d3-celestial](https://github.com/ofrohn/d3-celestial),
© 2015 Olaf Frohn, BSD 3-Clause License.

This is an independent project, not affiliated with Amazfit or Zepp Health.
