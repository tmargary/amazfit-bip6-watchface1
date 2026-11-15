# Verification — 2026-11-14

## Smaller raised weather text, version 0.12.1 — 2026-11-15

- Reduced current temperature and unit from 13 to 12 px and raised the reading
  2 px relative to the cloud. Updated automatic-width limits, glyph dimensions,
  generation/preview source and host-check expectations together.
- Source changes only, as requested. No asset generation, tests or build run for
  this revision; the user's build will regenerate the PNGs and design preview.

## Centered weather group and native pointer, version 0.12.0 — 2026-11-15

- Moved condition icon and current temperature together beneath the weather arc.
  Group centers from native auto-width geometry with a guarded capacity fallback,
  6 px icon/text gap and optical vertical alignment. Temperature/unit now 13 px;
  other readings remain 15 px. Preserved native signs and Celsius/Fahrenheit.
- Added documented IMG_POINTER binding to WEATHER_CURRENT for a native-driven dot
  on radius 187, normal display only, invalid_visible=0. Daily-low/high scaling
  is unspecified by the official API and is NOT claimed verified. Preview marker
  position is illustrative; the user must check actual firmware mapping. The
  config.nativeWeatherMarker flag disables it if normalization is unsuitable.
- Quick weather-font regeneration and host checks were run. Full build, preview
  regeneration and device testing are left to the user as explicitly requested.
  No successful 0.12.0 package or hardware validation is claimed here.

## Uniform smaller complication text, version 0.11.5 — 2026-11-15

- Reduced steps, battery and calendar numerals to 15 px, matching the newly
  reduced current-temperature value/unit. Month letters are 9 px; forecast low/high
  remain 9 px. Native date fallback also uses 15 px numerals.
- Updated digit/percent/month cell dimensions, pivots and preview glyph rendering
  together; curved spacing is now 1.25 px. Checks compare PNG dimensions directly
  against the runtime rotation pivots.
- Preserved left-to-right calendar fill and the 4 px downward icon adjustment.
  Top/bottom layout, 60% arcs, safe tap regions, AOD and sweep cadence remain.
- Python assets regenerated and host validation checks resource composition,
  controlled first/mid/last-day progress direction, fallback and AOD lifecycle.
  Zeus packaging remains blocked by the recorded cmd.exe EPERM environment error;
  no 0.11.5 package or hardware execution is claimed here.

## Smaller weather and forward calendar progress, version 0.11.4 — 2026-11-15

- Current temperature number and Celsius/Fahrenheit unit reduced from 17 to 15 px
  using dedicated padded images; other readings stay at their existing size.
  Native unit/sign binding and centered position are preserved.
- Calendar progress now grows left to right, keeping its left cap fixed at angle
  99 while its boundary advances toward angle 81. Uses documented increasing
  angle segments and native ARC_PROGRESS, not a negative or wrapped sweep.
- The preceding 4 px downward calendar-icon adjustment remains in both layouts.
- Host checks cover first/mid/last days of a controlled January, monotonic rightward
  cap movement, full-month fill, invalid-date empty state, missing values, all
  previous geometry/unit/tap checks and AOD lifecycle. Python preview matches.
- Zeus build attempted; startup still fails with spawnSync cmd.exe EPERM.
  No 0.11.4 package or hardware execution is claimed here.

## Calendar icon offset, version 0.11.2 — 2026-11-15

- Moved the calendar icon down 4 px in both layouts and native fallback; preview
  uses the same position. Native calendar tap bounds continue to cover it.
- Host geometry/composition validation passes, including bottom arc clearance.
  Zeus packaging remains subject to the recorded cmd.exe EPERM limitation.

## Smaller readings and outward arcs, version 0.11.1 — 2026-11-15

- Reduced main readings/curved date numerals from 19 to 17 px, curved month from
  12 to 10 px, forecast/native headers from 10 to 9 px, native date from 22 to 20 px.
  Resized the padded glyph/unit resources and matching JS/Python pivots together.
- Moved arcs from radius 181 to 187 (+6 px); text radius 204 to 207 (+3 px).
  Top weather/bottom date and the 18-degree / 30-degree (60%) proportions remain.
  Main clock, icons, stroke thickness, sweep animation and sparse AOD are retained.
- Moved native fallback date down slightly and updated its hit-bound dimensions
  to clear the outward arc while fitting the airy screen's bottom edge.
- Python assets regenerated; host checks pass maximum-value glyphs, native units,
  full hand/arc/dot clearance, screen corners, tap regions, date and AOD lifecycle.
- Zeus build attempted; startup remains blocked by spawnSync cmd.exe EPERM.
  No 0.11.1 package or hardware validation is claimed in this session.

## Top weather and bottom date, version 0.11.0 — 2026-11-15

- Centered native weather above the dial (12 o'clock) and curved month/day below
  it (6 o'clock). Their concentric arcs now span 18 degrees, exactly 60% of the
  30-degree side arcs. Radius 181 and rounded 6 px stroke remain unchanged.
- Current temperature is horizontal on the top tangent, with native signed
  low/high values beside the arc ends and the condition icon inside the arc.
  The calendar icon centers inside the bottom arc above the curved date.
- Fixed progress cap math for variable arc sweeps and gradient cropping across
  cardinal extrema; otherwise the new short weather arc's crown would be clipped.
- Adjusted native fallback areas and calendar hit bounds so all tap regions fit
  without overlap, including airy and maximum signed/health values.
- Python assets/design renders generated; host checks pass pole placement,
  60% sweep ratios, short-arc progress caps, gradient bounds, native units, date
  rollover, hand/rounded-screen clearance, tap coverage and AOD lifecycle.
- Zeus build attempted and failed at startup with spawnSync cmd.exe EPERM.
  No 0.11.0 package or simulator/hardware execution is claimed here.

## Weather endpoint labels, version 0.10.2 — 2026-11-15

- Positioned low/high immediately beyond the arc's two end caps, approximately
  18 px from each endpoint along its tangent. Centered the current-temperature
  native widget so changing signs/digits/units preserves its anchor.
- Retained real native current/low/high bindings and checked signed field capacity,
  arc/ink clearance, rounded-screen bounds and touch coverage. Python design
  renderer now supports center alignment to match the runtime layout.
- Live temperature rotation remains unimplemented: TEXT_IMG has no documented
  angle/curve property, and the legacy WEATHER sensor exposes forecast bounds,
  not a numeric current reading for the per-glyph renderer used by the calendar.
  No guessed getter, fake value, snapshot trick or undocumented property was added.
- Host validation passes. Zeus build attempted and again fails at startup with
  spawnSync cmd.exe EPERM; no 0.10.2 package or hardware validation is claimed.

## Arc-relative icon and weather placement, version 0.10.1 — 2026-11-15

- Repositioned the four icons to symmetric anchors just inside their respective
  arc centers. Preserved enlarged native tap regions over icons and curved text.
- Moved low/high above the sides of the weather arc and current temperature into
  the upper position between them; removed the compact-header separator.
- Temperature text remains upright. Checked IMG_LEVEL, IMG_PROGRESS and
  IMG_POINTER official documentation: none provides a documented rotated native
  numeric-temperature label. TEXT_IMG has no documented rotation property, and
  WEATHER still lacks a documented numeric current-temperature getter.
  The requested temperature rotation/curvature is not implemented.
- Python preview/resources regenerated. Host checks pass icon symmetry, native
  unit bindings, signed field capacity, actual temperature ink versus arc
  clearance, rounded display, tap coverage, curved date and AOD lifecycle.
- Zeus build attempted and blocked at startup by spawnSync cmd.exe EPERM.
  No 0.10.1 package or hardware validation is claimed here.

## Curved date and outward arcs, version 0.10.0 — 2026-11-15

- Moved gauges from radius 169 to 181 (+12 px), and curved lettering from 192 to
  204 (+12 px), preserving the 6 px rounded stroke and central clock geometry.
- Added curved month/day with original uppercase glyphs and live local Date,
  five-second awake refresh/resume, native IMG_DATE fallback and extended calendar
  tap bounds. Upper calendar/condition icons align beside their respective arcs.
- Native current/low/high weather text remains upright: no documented numeric
  current-temperature getter or native text rotation exists in this runtime.
  A user choice about this weather compromise was requested and remains pending;
  live native unit-aware readings are preserved in the meantime.
- Host checks pass all month labels, leap/invalid dates, rotated glyph corners,
  rounded display, expanded taps, icon symmetry, native temperature ink clearance,
  gradient bounds, native fallback and AOD lifecycle. Python assets regenerated.
- Zeus packaging still encounters the session's cmd.exe EPERM startup failure;
  no simulator/hardware execution is claimed.

## Smaller aligned complications, version 0.9.2 — 2026-11-15

- Reduced reading type from 22 to 19 px, date from 26 to 22 px, headers/range
  from 12 to 10 px. Icons reduced to 18 x 16 (calendar/activity/battery) and
  26 x 22 (weather). Kept the clock and 6 px gauge proportions.
- Curved values use a 192 px radius, smaller padded cells and 1.5 px spacing.
  Lower icon positions mirror; upper icons mirror and share optical centers.
  Shifted upper information inward from the screen edge and retained a shared
  date/current-temperature baseline. Existing generous tap regions are retained.
- Python asset generation and host validation pass. Zeus build was attempted and
  again failed during startup with spawnSync cmd.exe EPERM; no 0.9.2 device package
  was produced here. Device validation and packaging require the user's working shell.

## Grouped weather header, version 0.9.1 — 2026-11-15

- Replaced detached low/high endpoint labels with a single cool/warm forecast row
  beside the weather icon, aligned with the calendar month. Upper icon centers
  now mirror across the display. Date/current-temperature ink baselines match.
- Retained 6 px rounded gauges, smooth gradient, walking icon, tangential live
  step/battery glyphs, expanded tap regions, 20 ms sweep target and sparse AOD.
- Native date/temperature stay upright; their documented widgets lack curved
  transforms. Real device FPS is not established by the requested timer interval.
- Checks cover signed forecast field capacity, separator placement, icon symmetry,
  native bindings, hand/arc clearance, curved glyphs, fallback and AOD lifecycle.
- Package build remains subject to the session's Zeus cmd.exe EPERM limitation;
  a successful local build and Bip 6 installation are still required.

## Refined circular complications, version 0.9.0 — 2026-11-15

- Thickened concentric gauges from 3 to 6 px, radius 169, original rounded caps.
  Weather uses a smooth Python-generated blue-to-orange gradient, with explicit
  IMG bounds so replacing the transparent placeholder cannot clip the scale.
- STEP/BATTERY now use individually rotated live sensor glyphs on a 196 px radius.
  A new walking-person icon replaces footprints. Missing sensor data clears old
  values; native fallback remains configurable. Tap regions include curved text.
- Calendar/weather icons share optical centers and current/date reading baselines.
  Repositioned daily endpoint numbers with cool/warm glyphs. Native date/weather
  remain upright because those widgets have no documented curve transform.
- Seconds now request 20 ms updates instead of 50 ms, always from actual time;
  real FPS/rotation precision and battery impact require hardware measurement.
- Host checks cover glyph corners, rounded display, all slots and both layouts,
  missing/zero values, gradient continuity/bounds, native fallback and AOD lifecycle.
- Zeus build attempted again: startup fails with spawnSync cmd.exe EPERM. No 0.9.0
  device package was produced here. Build and test through the user's working shell.

## Concentric arcs and weather range, version 0.8.1 — 2026-11-15

- Replaced independent corner circles with short arcs concentric with the clock:
  layout.center, radius 166, 30-degree sectors outside the 150 px dot circle.
- Replaced misleading daylight fill with a blue-to-orange daily low/high range,
  native WEATHER_LOW/HIGH endpoint numbers, and native current temperature above.
  The range is a scale, not a current-temperature marker. Legacy WEATHER has no
  documented numeric current-temperature getter; no inferred field or API is used.
- Added padded small range numerals/minus, range-aware weather tap bounds and
  package resource checks. Missing/invalid forecast bounds leave a neutral track.
- Host checks pass geometry, native unit-aware bindings, range validity, missing
  data, date/step/battery calculations and lifecycle. Python assets/design renders
  generated successfully. Hardware validation remains outstanding. A current-position
  marker is not implemented because no suitable documented getter was found.
- Zeus build again failed during startup with spawnSync cmd.exe EPERM. No 0.8.1
  package was produced here. Build locally with npm run build before zeus preview.

## Corner gauges and sweeping seconds, version 0.8.0 — 2026-11-15

- Added four semicircular gauges: actual step-goal completion, battery remaining,
  day/month length and elapsed daylight. Invalid readings show empty tracks;
  daylight is empty at night or with missing/ambiguous sunrise/sunset.
- Revised per user feedback: compact 62 px radius arcs turn diagonally outward
  toward their respective corners; dim tracks, repositioned date/footer content.
- Awake-only 5-second gauge updates share lifecycle with 50 ms smooth seconds
  and weather icon refresh. Native seconds fallback remains when sweep APIs are
  absent. AOD stays hour/minute hands, dots and hub only.
- Host validation passes composition, real goal handling, leap-year/month math,
  daylight boundaries, rounded screen/hand clearance and timer teardown/resume.
  These are host mocks and design renders, not device validation.
- Zeus build attempted and failed during startup: spawnSync cmd.exe EPERM in
  getNodeVersions. See build.log. No new 0.8.0 package was produced here; run
  npm run build and npm run audit:package in the user's working shell before
  zeus preview. Check gauge direction, step changes/goal edits, AOD/wake and
  actual sweep smoothness on Bip 6 firmware.

## Matching AOD hand thickness, version 0.6.2 — 2026-11-15

- AOD hour/minute blades, connecting stems and hollow minute slot now use the
  exact awake geometry. AOD retains dim gray coloring and excludes seconds.
- Added pixel-alpha comparison of awake/AOD hour and minute resources so their
  silhouettes and outline thickness cannot silently diverge.
- Native dimensions/pivots, dial, complication layout and shortcuts are unchanged.
- Regenerated previews and verified identical hour/minute alpha masks; all host
  checks passed. Zeus build still fails at startup with spawnSync cmd.exe EPERM
  here, so no 0.6.2 package was produced in this environment. Build/install locally
  for device confirmation.

## Calendar handler, version 0.6.1 — 2026-11-15

- Deeper research found the exact legacy calendar invocation in the accepted
  answer at https://github.com/orgs/zepp-health/discussions/161:
  hmApp.startApp({appid:1,url:'ScheduleCalScreen',native:true}).
- The earlier conclusion that a newer runtime was necessary was too strong.
  The legacy startApp method and BUTTON click_func are documented APIs. The
  native screen route is community-published, not a stable officially supported
  contract; Zepp's reply explicitly warns that native routes may change.
- Added a transparent awake-only button over the calendar icon, month and day.
  It dispatches only on tap, logs unavailable/error cases, and retains the working
  legacy runtime and other shortcuts. config.calendarShortcut can disable it.
- Host tests pass for dispatch arguments, no launch during rendering, missing or
  throwing launcher, tap bounds, AOD exclusion and the disabled flag. No device
  launch is claimed; installation and a calendar tap on Bip 6 are still needed.
- Standard zeus build was attempted and failed at startup with the existing
  spawnSync cmd.exe EPERM environment error. No 0.6.1 package was produced here;
  build locally and generate a fresh preview QR to test the new handler.

## Native complication shortcuts, version 0.6.0

Device feedback: the user confirms the other shortcuts work on the watch and
calendar does not. The date currently has no click handler, so calendar is still
an unimplemented feature, not a verified native-launch failure. Firmware version
was not supplied. A follow-up check of official watchface data_type/IMG_CLICK
documentation still found no calendar action; the documented system-calendar
launcher is in @zos/router (API 3.0), outside this legacy watchface integration.

- Added documented IMG_CLICK native actions for steps/activity, weather and
  battery; optional HEART/CAL replacements bind their respective actions.
- Invisible touch areas cover each icon and full reading, are created last,
  are at least 44 x 44 and do not overlap. ONLY_NORMAL excludes all taps from
  AOD. Native navigation is used, not JavaScript timers or guessed app IDs.
- Calendar is incomplete: no supported legacy calendar jump type was verified
  in the official watch face API. Date remains display-only. The documented
  SYSTEM_APP_CALENDAR router uses the newer device-app API; this legacy watch
  face retains its working API 1 runtime selection.
- Destination availability, actual app launch, swipe interaction and returning
  to the face require physical Bip 6 validation. Battery may not expose a
  destination on every firmware. Host checks verify bindings/geometry only.
- Assets and host checks passed, including enum value zero, invisible overlays,
  minimum hit-area size, optional-action failure isolation and disabled shortcuts.
  Zeus startup still fails here with spawnSync cmd.exe EPERM; no 0.6.0 ZAB was
  produced in this environment. Build locally and generate a fresh preview QR.

## Temperature headroom and larger icons, version 0.5.5

- User reports a slightly clipped top edge on the on-device Celsius reading.
  Source number/unit glyphs were cropped flush to their top row. Added two fully
  transparent guard rows at top and bottom, with 30 px metric/unit cells and
  matching widgets. Date digits/months also receive guard rows. Visible text
  positions are preserved by adjusting the widget origins for the padding.
- Kept a gap between the weather icon and temperature widget; checked that no
  new icon frame overlaps the reading. This is a source-level clipping fix and
  needs a fresh on-device installation to confirm the reported symptom is gone.
- Enlarged calendar/health/battery icons to 21 x 19 and weather icons to 30 x 26.
  Added a calendar beside the month to give all four corners an icon; hands,
  typography sizes and dial proportions are unchanged.
- Regression checks inspect transparent alpha guard rows on every digit/month/
  unit, widget heights, icon/temperature separation and full hand-sweep clearance.
- Assets regenerated and all host checks passed; reviewed the awake/AOD preview.
  Zeus startup still fails with spawnSync cmd.exe EPERM in this environment, so
  no 0.5.5 package was produced here. The existing dist package is 0.5.4; rebuild
  locally and install from a fresh QR code to verify the clipping fix on hardware.

## Thicker hands/dots and slightly larger information, version 0.5.4

- Increased awake hour blade from 7.2 to 8.4 px, minute outline from 8 to 10 px
  with a 5 px transparent slot, and red needle from 1.5 to 2.2 px. AOD strokes
  were also modestly thickened while preserving the hollow minute and no seconds.
- Dot radii increased slightly: awake 3.6/2.3 px and AOD 2.8/1.9 px. Graphics now
  use 4x supersampling, with unchanged native pointer pivots and lengths.
- Following the user's next adjustment, enlarged readings from 20 to 22 px, date
  numerals from 24 to 26 px, month from 11 to 12 px and icons slightly. The 300 px
  clock remains dominant. Right-hand icons retain alignment with their values.
- Regenerated resources and design previews; these are not device screenshots.
  Hardware confirmation of runtime rendering and rotated-edge appearance remains
  outstanding. Source antialiasing cannot guarantee native rotation filtering.
- Asset generation and host checks passed, including the enlarged text's full
  hand-sweep clearance. Zeus startup still fails with spawnSync cmd.exe EPERM,
  so no 0.5.4 ZAB was produced here. Build locally and generate a fresh preview QR.

## Larger clock, smaller corner information, version 0.5.3

- Enlarged the dot circle from 234 to 300 px diameter (about 28%) and extended
  hour/minute/second hands from 66/96/100 to 86/126/132 px. Updated native pivots
  and generated pointer dimensions together, retaining hollow minute/red seconds.
- Reduced reading type from 24 to 20 px, date numerals from 32 to 24 px and
  month type from 13 to 11 px. Smaller corner icons and new placements keep the
  clock visually dominant. Both awake and AOD previews were regenerated.
- Host checks pass, including complete hand sweep clearance against all corner
  rectangles/icons with a 2 px margin, glyph bounds, unit widths and AOD isolation.
- npm run build passed assets/host tests, then Zeus startup failed with the
  existing spawnSync cmd.exe EPERM error. No 0.5.3 ZAB was produced here.
  Rebuild locally and generate a fresh preview QR. Device testing is outstanding.

## Red awake seconds hand, version 0.5.2

- Added a fine red needle and small circular counterweight using documented
  TIME_POINTER.second_* fields; the circular hub now has a red center pin.
- Python renders the same geometry into actual pointer resources and previews.
  The second hand appears only awake; no second fields are supplied to AOD.
- config.secondHand can disable it. No JS timer or frame animation is used.
- Host checks cover pointer pivots, full sweep clearance and awake/AOD isolation,
  including disabling seconds. Package audit requires the second pointer asset.
- This retains the legacy runtime correction from 0.5.1; that correction still
  requires hardware verification. Previews are design renders, not screenshots.
- Asset generation and host checks passed. Zeus build again failed at startup
  with spawnSync cmd.exe EPERM; no 0.5.2 package was produced here. Build locally
  and scan a fresh preview QR rather than reinstalling the existing 0.5.0 ZAB.

## Black-screen investigation, version 0.5.1

- User reports installed 0.5.0 displays black although PNG previews look correct.
  Inspected the actual 0.5.0 ZAB/ZPK/device.zip: entry bytecode and dial/hand
  resources exist, but minimum API is 3.0 and the entry lacks the legacy widget
  bootstrap. The installed official legacy watchface template uses minimum API
  1.0.0, target 1.0.1. ZPM's compiler selects a different bootstrap at >=2.0.
- Corrected the project's runtime declaration to match its legacy WatchFace/hmUI
  API, retaining explicit Bip 6 device targets. Device API maximum 4.2 was
  incorrectly used as a source-runtime requirement in the initial project.
  This mismatch is a likely cause, not a confirmed hardware diagnosis.
- Added build-stage/error logs and isolated optional AOD/complication failures
  after primary clock creation. Regression checks verify optional native widget
  failures leave the core clock constructed.
- Added tools/audit_package.py and npm run audit:package. It rejects the existing
  0.5.0 package for its stale version and incompatible legacy bootstrap. Future
  builds audit the actual compiled entry and required packaged resources.
- Host tests pass. npm run build still fails here during Zeus startup with
  spawnSync cmd.exe EPERM; no 0.5.1 ZAB was produced in this environment.
- Rebuild locally, ensure package audit passes, generate a new zeus preview QR,
  and reinstall. If still black, collect the [Still 0.5.1] messages/framework
  errors from Zepp developer logs. Awaiting device confirmation/logs.

## Icon-only complications and hollow hands, version 0.5.0

- Removed all complication text labels. Steps and battery use static identifying
  icons; weather uses an actual condition icon rather than a thermometer.
- Added rounded hands, a circular hub and a transparent hollow minute hand,
  including a dim outlined AOD version. Pointer cutouts now have odd widths.
- Mapped all 29 documented Zepp weather codes to original sun/moon/cloud/rain/
  snow/storm/sleet/hail/fog/dust artwork. Missing/invalid data uses a neutral mark.
- Condition source is today's synced forecast, not a guaranteed live condition.
  Verified WEATHER.getForecastWeather, index codes, TIME hour/minute, IMG updates
  and WIDGET_DELEGATE.resume_call against official docs linked in AGENTS.md.
- Build/resume refresh uses no background timer. Sunrise/sunset boundaries select
  moon variants only with valid data; no guessed evening hour is used.
- Host tests pass: all 29 mappings, day/night boundaries, post-sync resume refresh,
  sensor failure fallback, hollow alpha, odd cutouts, geometry and AOD isolation.
- Reviewed awake/AOD preview and artifacts/weather-icons.png. Previews use sample
  data, not a physical-watch capture. Actual sync and wake/resume behavior require
  hardware testing; no on-device verification is claimed.
- PNG output uses atomic replacement so preview readers cannot observe partial
  writes. No filesystem permissions or installed tool internals were changed.
- npm run build passed generation and host tests, then failed during Zeus startup
  with spawnSync cmd.exe EPERM. No 0.5.0 package was produced here. The complete
  current log is artifacts/build.log; build locally before scanning a new preview.

## Typography and layout redesign, version 0.4.0

- Replaced the hand-drawn font with actual installed Segoe UI, rasterized through
  Windows GDI using Python ctypes. No font file or third-party package is bundled.
- Removed the three-column footer and centered date. Date is upper left,
  temperature upper right, steps lower left and battery lower right. Complications
  have small text labels and larger values. The clock has an unobstructed center.
- Tightened the twelve dot markers around the dial; native hand pivots remain
  unchanged relative to the dial center. AOD still contains only hands and dots.
- Glyph and unit dimensions are checked to prevent clipping, including negative
  temperatures, Fahrenheit, five-digit steps and 100% battery.
- The supplied PhoneWorld image URL could not be fetched; this redesign is not
  represented as a match to that image. Awaiting an attached copy for that part.
- Preview images use sample data. No hardware validation is claimed.
- Asset generation and host tests pass for 0.4.0. npm run build fails during
  Zeus startup with the existing spawnSync cmd.exe EPERM error; no 0.4.0 ZAB was
  produced in this session. artifacts/build.log contains the latest output.

## Visual refinement, version 0.3.0

- Refined toward Apple Watch's restrained style using original generated assets:
  rounded numerals, brighter white hands with a stronger hour hand, clearer dots,
  an orange month and center accent, and small colored complication icons.
- Static battery icon is an outline only; native percentage supplies charge.
- AOD remains dim and monochrome with no complications or animation. Layout,
  native data bindings and pointer pivots are unchanged.
- Generated and visually reviewed awake/AOD comparison; host checks pass.
- npm run build passed asset generation and host checks, then failed during
  Zeus startup with spawnSync cmd.exe EPERM. No 0.3.0 package was produced here.
  No device validation is claimed. See build.log for the complete output.

## Still analog redesign, version 0.2.0

- Implemented native hour/minute hands and twelve dots, with muted ivory/sand
  colors awake and dim gray AOD. No seconds; animation is disabled by default.
- Date (month/day), steps, battery percentage and current synced temperature are
  awake-only. Celsius/Fahrenheit and a negative sign have separate native assets.
- Footer readings and date sit outside the complete hand sweep at every time.
- Generated 50 new supersampled analog assets and inspected awake/AOD comparison
  previews. They are illustrative design renders using sample data, not screenshots.
- Host checks pass for both layouts, pivots, sweep clearance, date array lengths,
  metric bindings, negative sign/unit resources, optional health substitutions,
  and strict separation of awake details from AOD.
- npm run build reaches and passes assets/validation, then Zeus fails before
  compilation with the same spawnSync cmd.exe EPERM error. artifacts/build.log
  records the latest attempt. A validated 0.2.0 ZAB has NOT been produced here.
- A pre-existing 0.1.0 Bip_6_Modular ZAB is present under dist, timestamp 21:50.
  It is the earlier digital face, not this redesign; do not use it to evaluate
  the analog face. Run npm run build and zeus preview in your working local shell.
- Still untested on a physical device: weather sync/missing-data behavior, unit
  selection, date rollover, actual hand alignment, and AOD refresh/transitions.
  Weather currently means temperature only, with no invented condition icon.

The following records the earlier scaffold work for context.

## Completed

- Inspected the initially empty workspace and installed tool packages.
- Initialized a source project manually from the official watch face manifest
  documentation and ColorWorld entry-point conventions. Zeus's generator could
  not start; this is not represented as a successfully generated Zeus template.
- Python 3.14.0 generated 46 RGBA PNG resources without external dependencies.
- Visually inspected artifacts/preview.png, which shows the default layout.
- node tools/validate.cjs passed: manifest invariants, resource existence and PNG
  decoding, layout bounds, native health/battery bindings, and separate AOD and
  animation composition. Both layouts and feature flags were exercised with a
  host mock of hmUI. These checks do not validate the real SDK implementation.

## Build attempt

npm run build ran asset generation and host validation successfully, then failed
with exit code 1 during Zeus CLI startup, before compilation:

```text
spawnSync C:\WINDOWS\system32\cmd.exe EPERM
getNodeVersions (.../@zeppos/zeus-cli/modules/version.js:12)
execSync('node -v')
```

Full output: artifacts/build.log. No ZAB package was produced. Zeus create and
zeus --version hit the same startup failure; installed package metadata reports
Zeus CLI 1.10.0 and zpm dependency 3.5.0. Node 26.13.1 and npm 11.20.0 ran.
The environment can launch cmd.exe directly but rejects this nested invocation.

## Outstanding validation and limitations

- Package validity is unconfirmed until a normal zeus build completes. Do not
  distribute this project as a validated watch face.
- No simulator or physical Bip 6 was connected or tested; actual watch firmware
  and JS-SDK version are unknown. The official device table lists maximum API 4.2
  and Zepp OS 5.0; those values do not identify an installed device runtime.
- Missing health data rendering and live native updates require device testing.
  No undocumented missing-value widget property or fabricated sensor value is used.
- Verify 12/24-hour display and localization on a device. This initial clock has
  no AM/PM graphics. Only English metric labels are supplied.
- Verify wake animation restart and stop behavior and AOD transition/refresh on
  hardware. The animation is normal-only, four fps and one cycle; AOD has no
  animation or health metrics.
- Customization is through source configuration followed by a rebuild, not a
  phone settings screen or on-watch editor.
- appId 1000000 is a development placeholder. Replace it with a unique assigned
  ID before distribution.

Next command in a working local shell: npm run build. After a successful build,
use zeus dev with supported simulator resources, then zeus preview and the Zepp
App developer-mode scanner for the manual checks in AGENTS.md.
