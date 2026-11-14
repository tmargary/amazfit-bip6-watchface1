# Project conventions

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
- watchface/clock.js, date.js, metrics.js, weather.js, shortcuts.js, graphics.js, animation.js:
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
- Awake details sit outside the full hand sweep in four corners: month/day at
  upper left, temperature at upper right, steps at lower left, battery at lower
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
- Seconds use documented IMG rotation with an awake-only 50 ms timer where supported,
  falling back to documented second_* fields on the native TIME_POINTER widget.
  The second pointer asset is 7 x 158 with
  pivot (3,138); its sweep must stay clear of the corner complications. Never
  supply second_path or second_* fields to the AOD clock.
- Current proportions: dot circle diameter 300 px in a 320 x 320 resource,
  hour/minute/second lengths 86/126/132 px. Pivots are (6,96), (6,132),
  (3,138). Metric type is 22 px, date numerals 26 px, month 12 px. Icons are
  21 x 19 (calendar/health/battery) and 30 x 26 (weather). A calendar mark sits
  next to the month, so all four corners have an identifying icon.
  Preview geometry must match.
- Rasterized digits, month images and unit images must retain two transparent
  guard rows at the top and bottom. Do not crop ink flush to an image edge.
  Metric cells/widgets are 30 px high; date digit cells are 36 px high. Widget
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

### Corner gauges (0.8.1)

- watchface/gauges.js owns ONLY_NORMAL ARC_PROGRESS tracks and fills. Preserve
  the central hand sweep and rounded-screen safe area. No gauges in AOD.
  User clarified arcs must run alongside the clock circle. They share layout.center,
  radius 166, 30-degree sweep, starts UL210/UR300/LL120/LR30. No independent circles.
  Keep tracks dim; keep Python design renders aligned with runtime geometry.
- STEP uses documented sensor.current / sensor.target, BATTERY sensor.current /100.
  Invalid values or unavailable targets leave an empty track; never assume a goal.
- Date shows day / actual month length, including leap years. Weather is now a
  low-to-high temperature range with native WEATHER_LOW/HIGH TEXT_IMG endpoints.
  Blue/orange half-arcs form a scale only when forecast low/high are valid; no
  daylight fill remains. Native current temperature is still above it. There is
  no documented numeric current-temperature getter in legacy WEATHER and no
  documented ARC_PROGRESS binding for this ratio. Do not invent a moving marker
  or estimate current temperature. Preserve Celsius/Fahrenheit handling in native
  bindings; small range glyphs and minus sign retain transparent guard rows.
- Refresh on resume and a 5000 ms awake-only timer; stop on pause/AOD detection/destroy.
  No high-frequency sensor polling. HEART/CAL substitutions have no invented gauge.
- seconds.js uses documented IMG rotation and a 50 ms awake-only timer for a sweep;
  preserve native TIME_POINTER seconds fallback and no seconds in AOD. Shared
  WIDGET_DELEGATE controls seconds, gauges, and weather icon refresh.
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
