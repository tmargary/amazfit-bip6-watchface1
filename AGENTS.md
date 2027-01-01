# Project conventions

## Repository layout (read first)

The repository holds several faces sharing one base. See README.md for commands.

- base/runtime/: watch code used by faces. face.js owns lifecycle, failure
  isolation and the periodic refresh; timers.js owns all awake-only timers. Do not
  create timers or WIDGET_DELEGATE elsewhere.
- base/art/: shared Python drawing. faces/<id>/: face.json, index.js, art.py,
  optional config.js and checks.cjs, generated assets/ and artifacts/.
- tools/face.cjs stages build/<id>/ as a normal Zeus project. Never edit build/.
- Geometry shared by JavaScript and Python must match: defaultHands/layout.hands
  with HANDS, and defaultArcs/layout.arcs with ARCS.
- Imports must be single-line named imports; tools/project.cjs relies on it.
- docs/images/ holds the README pictures, drawn by tools/readme_art.py from the generated
  images. Run `npm run readme` after changing how a face looks.
- Every face needs a unique appId. Never change an installed face's appId.
- After a base/ change run `npm run test <face>` for every face.
- Zepp's PNG converter mangles the soft edges of some colors: (244, 246, 250) became
  nearly solid, which made the hands jagged; close shades are fine. The package audit
  compares edge opacity and fails the build when this happens.
- For thin or rotated lines use SmoothArt (base/art/smooth.py), not Art. The user
  found Rays 0.1 pixelated on the watch: 390 x 450 is the panel's physical limit,
  so soften edges and avoid strokes under about 2 px instead.
- starry-moon-rays: sky, stars and moon are in base/art/night.py; moon.js computes the
  phase from the date (tested against published times) and twinkle.js swaps small
  star images on its own awake-only ticker. Packaged images are palettized to 256
  colors, so colorful opaque dials should pass limit_colors() first.
- starry-moon-rays direction (user, 2026-12-31): mysterious and minimal. Keep it sparse
  and dark; reserve brightness for the hands. It has its own dial, hands and layout.
  On 2027-01-01 the user asked for more visibility through boldness, in AOD as well: keep
  thick hands, large dots, a large date and bright AOD grays.
- reveal.js plays a wake animation with full-screen cover images. pause() covers the face
  and the next resume uncovers it. There is no animation into AOD: the watch switches
  the screen itself and stops JavaScript, so nothing can be drawn in time.
- Hand styles live in base/art/hands.py and share HAND_SIZES, so a face switches style by
  name without changing its layout. `npm run hands <face>` draws them all on that face,
  if its art.py has hand_sheet(). Add new styles there, not in a face.
- slate: digital.js and readouts.js hold native time, date and TEXT_IMG numbers; panel.py
  draws their fonts and icons. Its config.js layout is strict JSON because art.py reads it.
  The user asked for an arrangement close to their reference, a paid face: keep our own
  artwork, type and name. Native readings confirmed on the watch (0.1.1, 2026-12-31);
  TEXT_IMG with ONAL_AOD still needs a watch test.
- The watch draws a notification bubble at the top center (about x 168-212, y 8-56), over
  any face. Keep important details out of that spot.
- Upload one face at a time. Slate's first upload, made alongside another and with a
  different app ID, failed with "Try again"; a lone upload with a new ID installed.
  Which of the two mattered is unknown.
- Soft edges of very dark colors fail the package audit; draw those images on opaque black.
- zodiac.py has real star data. The period follows the usual calendar dates, not the sun's
  astronomical position. The user asked for the constellation, not the sign's symbol.
- Dates in AOD use createAodDayWeekday() (native IMG_DATE/IMG_WEEK, Monday first, verified
  from the color-world sample images); JavaScript dates would go stale overnight.
- Ray dial (rays): tapers, markers and rays are in base/art/rays.py,
  positions in base/runtime/ray-layout.js. The weekday
  comes from the local Date because IMG_WEEK's array order is undocumented.

Everything below was written for the Still face when it was the whole repository.
Device facts apply to all faces; design rules apply to Still. Read watchface/X.js
as base/runtime/X.js (config.js and index.js are in faces/still/),
tools/analog_assets.py as base/art/analog.py plus faces/still/art.py,
tools/validate.cjs as faces/still/checks.cjs, and assets/bip-6/images/ as
faces/still/assets/images/.

Runtime placement correction: curved step, battery and date glyphs now use
36 x 36 PNG tiles under images/analog/curved/, with rotation baked by Python
using the same paint_curved_cell helper as the preview. Use plain IMG x/y/w/h
placement for these labels, never full-screen rotated IMG glyph widgets.
The native weather marker is disabled: its temperature normalization has not
been verified on Bip 6. The preview must not illustrate that dot while disabled.
Keep complete geometry/resources/bindings in dynamic MORE updates. Host previews
do not establish physical-device rendering correctness. Regenerate assets through
the normal build before installation after changing these generators.

This is an Amazfit Bip 6 watch face, using JavaScript for the Zepp runtime and
Python for reproducible original graphics. Use only documented watch face APIs.
Do not substitute Mini Program APIs or invent sensor fields. Keep host-only Node
and Python code under tools/. Never import Node or browser APIs on the watch.

## Verified capabilities and sources

Verified against official documentation on 2026-11-14:

- Bip 6: 390 x 450 square display, corner radius 86, two buttons; preview 266 x 307.
  Device sources: 9765120 (China), 9765121 and 10158337.
  Current maximum API level 4.2, current Zepp OS 5.0. These are firmware ceilings,
  not the installed SDK or a guarantee about an individual watch's firmware.
  https://docs.zepp.com/docs/reference/related-resources/device-list/
- 1.97-inch AMOLED; AOD supported by the manufacturer.
  https://us.amazfit.com/collections/essentials-smartwatches/products/bip-6
  https://support.amazfit.com/en/amazfit_bip_6/docs/HV7RdLBHFollfYxhWzUcPW6PnDf
- Use appType watchface and the watchface module, not a Mini Program page.
  Manifest v3 targets Bip 6 explicitly; lockscreen=1 enables the AOD module flag.
  https://docs.zepp.com/docs/watchface/app-json/
- Watch face UI uses global hmUI and WatchFace; IMG_TIME updates time natively.
  TIME_POINTER rotates hour/minute images natively. IMG_DATE supplies the date;
  use 12 character images for months and 10 numeric images for days.
  TEXT_IMG type binds STEP, HEART, CAL, BATTERY and WEATHER_CURRENT without polling.
  A listed data type is not proof that all devices supply that metric. Add new
  metrics only after checking device and firmware support; preserve missing data.
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG_TIME/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/TIME_POINTER/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG_DATE/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/TEXT_IMG/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/data_type/
- IMG_ANIM supports numbered PNG frames. Keep it normal-display only.
  AOD uses hmUI.show_level.ONAL_AOD (the spelling is official); do not rename it.
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG_ANIM/
  https://docs.zepp.com/docs/watchface/api/hmUI/createWidget/
- Official entry point and module conventions were checked against ColorWorld.
  https://github.com/zepp-health/zeppos-samples/tree/main/watchface/1.0/color-world

## Structure and implementation rules

- watchface/config.js: build-time feature flags, selected layout and metric order.
- watchface/clock.js, seconds.js, gauges.js, curved.js, date.js, metrics.js,
  weather.js, shortcuts.js, graphics.js, animation.js:
  separate UI modules.
- Current design: Still, analog hour/minute hands and 12 dot indices. Default
  minimal layout; airy moves the dial slightly downward. A slim red seconds hand
  with a small counterweight appears only awake. config.secondHand can disable it.
- Visual direction: Apple Watch inspired restraint, original graphics. Awake has
  neutral white hands, a thicker rounded hour hand, orange month/center accents,
  real Segoe UI numerals, and subtle coral/green/blue complication icons.
  AOD is monochrome and dim. Keep colors out of AOD and retain the existing
  footprint/pivots when changing stroke weights. The static battery outline is
  an identifier; the native percentage and sensor-driven arc indicate charge.
- Awake details sit outside the full hand sweep: weather at 12 o'clock,
  month/day at 6 o'clock, steps at lower left, battery at lower
  right. Use only icons, not TEMP/STEPS/BATTERY text labels. Heart rate/calories can
  replace one of those three readings in config.metrics. Do not add clutter.
- Temperature uses the native WEATHER_CURRENT text binding. The condition icon
  uses today's index from hmSensor WEATHER.getForecastWeather(), not a made-up
  current-condition field. Map all 29 documented indices and use a neutral
  unavailable mark for missing/invalid/unsupported data. This is synced daily
  forecast data, not a guaranteed live local observation.
- Clear/partly-cloudy icons use a moon at night only when today's documented
  sunrise/sunset data and TIME hour/minute are valid. Explicit nighttime condition
  codes are honored. Do not assume night begins at a fixed hour. No JS weather
  polling in AOD: refresh at build and through WIDGET_DELEGATE.resume_call.
  That callback's behavior across AOD transitions still needs hardware validation.
- Weather API/mapping and lifecycle sources:
  https://docs.zepp.com/docs/watchface/api/hmSensor/sensorId/WEATHER/
  https://docs.zepp.com/docs/1.0/watchface/api/hmSensor/sensorId/WEATHER/
  https://docs.zepp.com/docs/watchface/api/hmSensor/sensorId/TIME/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/DELEGATE/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG/
- Use native negative_image and metric/imperial unit resources; do not invent
  temperatures or hardcode Celsius when Fahrenheit is selected.
- Hands have odd-width cutouts, correct pivots, a rounded solid hour blade and
  transparent hollow minute blade. Hub is a circular rim with a dark core. Use
  shared draw_hand/draw_hub geometry for resources and previews. Preserve the
  hollow alpha channel rather than painting the slot black.
- Seconds use documented IMG rotation with an awake-only 16 ms timer where supported,
  falling back to documented second_* fields on the native TIME_POINTER widget.
  The second pointer asset is 7 x 158 with
  pivot (3,138); its sweep must stay clear of the corner complications. Never
  supply second_path or second_* fields to the AOD clock.
- Current proportions: dot circle diameter 300 px in a 320 x 320 resource,
  hour/minute/second lengths 86/126/132 px. Pivots are (6,96), (6,132),
  (3,138). Main readings and date numerals are 15 px; month/range lettering is
  9 px. Icons are
  18 x 16 (calendar/health/battery) and 26 x 22 (weather). A calendar mark sits
  above the bottom date, so all four complications have an identifying icon.
  Preview geometry must match.
- Rasterized digits, month images and unit images must retain two transparent
  guard rows at the top and bottom. Do not crop ink flush to an image edge.
  Metric cells are 22 px high within 30 px widgets; native date digit cells are 26 px high. Widget
  coordinates account for padding so visible baselines remain unchanged. Weather
  icon and temperature widget must have at least a 2 px vertical gap. Host checks
  inspect alpha rows, cell/widget heights and icon separation to prevent clipping.
- Graphics use 4x supersampling. Awake hour blade is 8.4 px wide; hollow minute
  outer width is 10 px with a 5 px transparent slot (2.5 px walls). The red needle
  is 2.2 px wide. Dot radii are 3.6/2.3 px (cardinal/other) awake and 2.8/1.9 px
  in AOD. Preserve at least a two-pixel minute outline awake for legible rotation.
- AOD hour/minute hands use the exact same stroke widths and hollow silhouette
  as awake hands (8.4 px hour, 10 px minute with 5 px slot). Only luminance changes;
  no red seconds hand is drawn in AOD. Host checks compare rendered alpha masks.
- Clearance tests use circle-to-rectangle distances with a 2 px margin for every
  complication and icon, because corner information can share the dial's vertical
  extent while staying outside the complete hand sweep.
- tools/analog_assets.py generates supersampled original hands, dots and icons.
  tools/system_font.py rasterizes installed Segoe UI through Windows GDI using
  ctypes. No font file is copied into the project. Asset generation requires
  Windows and installed Segoe UI; it has no Pillow dependency or hand-drawn font
  fallback. Font cell clipping is checked during generation. These scripts use
  Python standard library only and are called by the main asset generator.
  Keep pivots and dimensions in sync
  with clock.js; hand rotation must never reach the date or footer.
- assets/bip-6/images/: generated PNGs; tools/generate_assets.py owns these files.
- artifacts/preview.png, preview-awake.png, preview-sleep.png and
  preview-comparison.png: design references, not simulator screenshots.
- Keep content inside the rounded screen's safe area. AOD must remain sparse,
  dark, with only native hour/minute hands, dot markers and their small hub.
  All date, weather and metric widgets MUST be ONLY_NORMAL. No seconds or
  animation in AOD. AOD time refresh is managed by the device, with no JS polling.
- Animation is disabled by default to preserve the minimal design. The optional
  legacy wake animation is below the footer and ONLY_NORMAL.
- Layout configuration is build-time only. editable=0; there is no on-watch editor.
- config.shortcuts enables native IMG_CLICK hit regions over each supported
  metric's icon and entire reading, ONLY_NORMAL and created last. STEP and
  WEATHER_CURRENT request the native activity/weather destinations; BATTERY,
  HEART and CAL use their matching documented data types. Exact native app/screen
  availability and behavior depend on device firmware and need watch testing.
- Tap regions must cover icons and readings, be at least 44 x 44, and not overlap
  one another. A fully transparent source PNG preserves the existing design.
  Keep shortcuts out of AOD and retain the legacy runtime configuration.
- Calendar has no verified IMG_CLICK data type. On 2026-11-15, deeper research
  found the exact legacy call in an accepted answer on Zepp's developer forum:
  hmApp.startApp({appid:1,url:'ScheduleCalScreen',native:true}). startApp and the
  transparent BUTTON/click_func are documented APIs; the native screen route is
  community-published, firmware-dependent and explicitly not a stable public
  routing contract according to Zepp's reply. Do not claim official support or
  successful launch without device confirmation. Do not invent alternate IDs.
- config.calendarShortcut controls this isolated date handler. It covers calendar
  icon/month/day, is ONLY_NORMAL, is created after the date, and dispatches only
  on tap. Missing/throwing hmApp.startApp is logged and cannot break rendering.
  The legacy API minimum stays unchanged; no @zos/router import is needed.
- User device feedback confirms steps/weather/battery work; the newly added
  calendar handler still requires testing on Bip 6 firmware.
  https://github.com/orgs/zepp-health/discussions/161
  https://docs.zepp.com/docs/reference/device-app-api/hmApp/startApp/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/BUTTON/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG_CLICK/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/data_type/
  https://docs.zepp.com/docs/reference/device-app-api/newAPI/router/launchApp/
- appId=1000000 is a local placeholder. Obtain a unique developer app ID before
  distribution. Do not publish or claim device validation without hardware testing.
- Runtime API minimum/compatible are 1.0.0 and target is 1.0.1, matching the
  official legacy WatchFace/hmUI template. This is distinct from the watch's
  maximum supported API level 4.2. Never raise the minimum to a device's ceiling
  without migrating the runtime bindings. In the installed Zeus/ZPM compiler,
  minimum >=2.0 selects a different bootstrap; the 0.5.0 package was missing
  the legacy WidgetFactory bootstrap and displayed black on the user's watch.
  The mismatch is a likely cause; the 0.5.1 change still needs device verification.
- Clock creation precedes optional date/weather/metric construction. Log errors
  and isolate optional failures so a complication cannot abort the entire face.

## Installed tools and commands

### Complication gauges and curved details (0.12.1)

- watchface/gauges.js owns ONLY_NORMAL ARC_PROGRESS tracks and fills. Preserve
  the central hand sweep and rounded-screen safe area. No gauges in AOD.
  User clarified arcs must run alongside the clock circle. They share layout.center,
  radius 187. Weather: 261..279 degrees, date: 81..99 degrees (18 degrees each,
  60% of the side arcs). Steps: 125..155, battery: 25..55. No independent circles.
  Progress end caps must use each arc's actual sweep, not a hardcoded 30 degrees.
  Calendar fills left to right: its fixed left cap is angle 99, and the moving
  boundary runs from 99 down to 81. Draw a full-level orange ARC_PROGRESS segment
  with start_angle at the boundary and end_angle=99. Zero progress uses level=0
  with a nondegenerate range. Never rely on an undocumented reversed angle range.
  Stroke is 6 px with generated round end caps. Native ARC_PROGRESS drives real
  progress; Python generates the smooth rounded weather gradient PNG per slot.
  Give the gradient IMG explicit w/h before swapping a 1 px transparent source,
  otherwise the replacement resource can be clipped to the original widget bounds.
  Gradient bounds must include any cardinal extremum inside the angular range,
  especially the new top arc's 270-degree point; endpoints alone clip its crown.
  Keep tracks dim; keep Python design renders aligned with runtime geometry.
- STEP uses documented sensor.current / sensor.target, BATTERY sensor.current /100.
  Invalid values or unavailable targets leave an empty track; never assume a goal.
- Current temperature has separate 12 px weather-metric glyphs (10 x 18 cells),
  17 x 18 Celsius/Fahrenheit unit images and a 6 x 18 minus. Preserve native
  unit switching and signed values; do not shrink the other metric assets for a
  weather-only typography request. Include these resources in the package audit.
- Date shows day / actual month length, including leap years. Weather is now a
  low-to-high temperature range with native WEATHER_LOW/HIGH TEXT_IMG endpoints.
  A supersampled blue-to-orange gradient forms a scale only when forecast low/high are valid; no
  daylight fill remains. Native current temperature is grouped with its icon below it. There is
  no documented numeric current-temperature getter in legacy WEATHER and no
  documented ARC_PROGRESS binding for this ratio. Do not invent a JS value
  or estimate current temperature. Preserve Celsius/Fahrenheit handling in native
  bindings; small range glyphs and minus sign retain transparent guard rows.
- Weather group uses documented TEXT_IMG automatic width and optional
  getProperty(hmUI.prop.MORE, {}).w. Center the icon + 6 px gap + native text as
  one unit; use 55 px capacity if geometry is unsupported. Read geometry only,
  not an undocumented numeric current-temperature property. Current reading is
  offset 1 px below the icon top to raise its 12 px ink toward the cloud center.
- nativeWeatherMarker is a guarded ONLY_NORMAL IMG_POINTER binding to the
  documented WEATHER_CURRENT data type, invalid_visible=0, start/end=-9/9.
  Its image pivot is (4,191), dot at (4,4), giving radius 187. Normalization to
  today's low/high is NOT documented or hardware-verified. Do not claim this
  native marker is calibrated to those endpoints; preview position is illustrative.
  User will build/test on Bip 6; the flag can disable the marker if mapping differs.
  https://docs.zepp.com/docs/1.0/watchface/api/hmUI/widget/IMG_POINTER/
  https://docs.zepp.com/docs/watchface/api/hmUI/getProperty/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/TEXT_IMG/
- Refresh on resume and a 5000 ms awake-only timer; stop on pause/AOD detection/destroy.
  No high-frequency sensor polling. HEART/CAL substitutions have no invented gauge.
- curved.js lays out individual STEP/BATTERY/DATE glyphs tangentially on a 207 px radius,
  12 px digit cells, 19 px percent cell, 22 px cell height, 1.25 px inter-cell spacing.
  Metric glyph pivots use half their cell width and 11 px vertically. Preserve
  these dimensions in Python assets and the preview renderer when resizing.
  It uses documented sensor.current and IMG rotation, never Node/browser APIs.
  Refresh on resume/every 5000 ms with gauges; clear invalid values, preserve zero.
  Native TEXT_IMG/IMG_DATE is the curvedDetails=false / gauges=false fallback.
  Default date.js draws orange month letters (11 x 22 cells, 9 px ink aligned
  to the numeral baseline) plus a zero-padded day using original IMG glyphs.
  Use local JavaScript Date, refresh on resume/every five seconds only while awake,
  test leap dates and month/year rollover. Date text centers at 90 degrees below
  the dial; calendar taps cover the full curved string. Weather centers above
  the dial with a horizontal native reading; upper/lower pole icons mirror.
  Native weather text stays upright because no curved transform or numeric current
  temperature getter is documented. Default icons use anchors inside
  their corresponding arcs (calendar 186/387, steps 64/319,
  battery 308/319; add 4 to y in airy). Weather icon/text are centered together
  beneath the top arc using the native text width, not the icon alone.
  Calendar uses a 4 px downward optical offset relative to the mirrored pole position.
  Daily low/high sit beyond the two weather arc end caps, about 26 px along their
  respective tangents. Current temperature stays natively bound within the group
  as sign, digit count and Celsius/Fahrenheit settings change.
  No header separator is used in this layout.
  The horizontal weather label now matches the top arc tangent without needing
  a text rotation API. Keep the small clearances to the 12/6 o'clock dot markers.
  Weather text remains upright: do not claim rotation by passing undocumented
  angle properties to TEXT_IMG, or replace real weather with illustrative values.
  Keep room for full signed three-digit Fahrenheit values. Clipping checks for
  arcs use actual font/unit ink extents, not padded transparent widget rows.
  Check all rotated glyph corners at 99999 steps and 100% against the rounded
  display and full tap regions, including the airy layout and reordered slots.
- seconds.js uses documented IMG rotation and a 16 ms awake-only timer for a sweep;
  preserve native TIME_POINTER seconds fallback and no seconds in AOD. Shared
  WIDGET_DELEGATE controls seconds, gauges, and weather icon refresh.
  Per frame it sends only hmUI.prop.ANGLE (undocumented for watch faces, used by
  community faces), falling back to a full MORE update. Avoid extra full-screen
  layers under the hand. This requests about 60 updates/sec, not guaranteed measured FPS; firmware may
  quantize rotation or throttle timers. Do not promise device smoothness from host tests.
- Official references verified 2026-11-15:
  https://docs.zepp.com/docs/1.0/watchface/api/hmUI/widget/ARC_PROGRESS/
  https://docs.zepp.com/docs/watchface/api/hmSensor/sensorId/STEP/
  https://docs.zepp.com/docs/watchface/api/hmSensor/sensorId/BATTERY/
  https://docs.zepp.com/docs/watchface/api/hmSensor/sensorId/WEATHER/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/TEXT_IMG/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/data_type/
  https://docs.zepp.com/docs/watchface/api/timer/createTimer/
  https://docs.zepp.com/docs/watchface/api/timer/stopTimer/
  https://docs.zepp.com/docs/watchface/api/hmSetting/getScreenType/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/IMG/
  https://docs.zepp.com/docs/watchface/api/hmUI/widget/DELEGATE/
  Design inspiration: https://developer.apple.com/design/human-interface-guidelines/complications


Observed: Node 26.13.1, npm 11.20.0, Python 3.14.0; Zeus CLI package 1.10.0,
with @zeppos/zpm dependency 3.5.0. No separate project SDK is installed.
Pillow is absent; asset generation deliberately uses Python standard library only.

Run from repository root (PowerShell or Command Prompt):

```text
python tools/generate_assets.py
node tools/validate.cjs
npm run build
npm run audit:package
zeus dev
zeus preview
```

Zeus build outputs a ZAB under dist/. Use a supported simulator with Bip 6 device
resources for dev; enable Zepp App developer mode and scan the preview QR code
for real-device validation. Check 12/24-hour format, missing health data, live
  updates, battery endpoints, negative temperatures, Celsius/Fahrenheit, date
  rollover, AOD transitions, hand rotations and clipping, condition updates after
  sync/resume, unknown weather, and moon selection at sunrise/sunset.
Do not treat host checks as emulator or hardware tests. audit:package inspects
the latest actual ZAB/ZPK/device.zip, rejects stale versions/runtime mismatches,
and checks compiled entry/bootstrap and packaged resources. Keep the audit in
the build script after zeus build; run it before reinstalling a preview.

Workflow documentation:
https://docs.zepp.com/docs/watchface/watchface-quick-start/
https://docs.zepp.com/docs/guides/tools/cli/
https://docs.zepp.com/docs/guides/tools/zepp-app/

## Current environment limitation

In this session the default Store PowerShell cannot launch (Windows error 5).
Explicit cmd.exe works. Zeus create and version commands fail during startup
because its Node child_process.execSync('node -v') raises spawnSync cmd.exe EPERM.
Do not modify installed Zeus internals or bypass permission controls. Run the
normal documented commands in a working local shell to complete package and
device validation. Consult artifacts/BUILD_STATUS.md for recorded results.
