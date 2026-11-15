# Bip 6 Still

Minimal analog watch face with crisp white hands, twelve dots and a black canvas.
On wake, weather is centered above the dial and date below it; steps and battery
occupy the lower corners. A slim red seconds hand with a small counterweight runs only
when awake. AOD shows only dim hour/minute hands and dots. No default animation.
The date and readings stay outside the hands' full sweep.

Version 0.12.1 uses rounded 6 px concentric arcs sharing the clock's center, with
a 187 px radius outside the 150 px dot circle. Weather at 12 o'clock and date at
6 o'clock span 18 degrees, exactly 60% of the 30-degree step/battery side arcs.
Curved text uses a 207 px radius. This revision moves the arcs 6 px outward and
uses smaller 15 px main complication readings.
The calendar icon has a 4 px downward optical adjustment toward its bottom arc.
The calendar progress fills from left to right. The current temperature uses
its own smaller 12 px numeric/unit assets; steps, battery and date remain 15 px.
Orange date shows day / days in the month; coral steps show actual steps / the
watch's actual goal; green battery shows charge remaining. Weather is a cool-to-warm
daily temperature range, with native WEATHER_LOW/HIGH numbers in its header and
the current temperature beside its icon underneath. The previous daylight percentage was removed.
The supersampled blue-to-orange weather gradient is not a progress fill or current-position marker:
documented legacy WEATHER supplies forecast low/high but no numeric current
temperature getter for JS. Do not infer the current value from a condition code or
invent an API. Missing/invalid forecast bounds leave a neutral track. Native weather
bindings handle temperature units. Missing/invalid goal readings leave an empty
progress track; no default goal is invented.
The gauge refreshes on resume and every five seconds while awake, stopping on
pause, AOD detection and destruction. With timer/screen APIs unavailable, refresh
is resume-only. Gauges never appear in AOD. Set config.gauges=false to hide them.
HEART/CAL replacements retain their native numbers without an invented gauge.
Inspiration: https://developer.apple.com/design/human-interface-guidelines/complications
Implementation: https://docs.zepp.com/docs/1.0/watchface/api/hmUI/widget/ARC_PROGRESS/

The larger 300 px dial leads the design; smaller details use 15 px readings,
15 px date numerals, 9 px month/range lettering and compact
18 x 16 / 26 x 22 icons. The hollow minute hand and red seconds hand
scale with the dial. AOD uses the same larger clock geometry.
Slightly thicker hands and dots, rendered with 4x supersampling, improve visibility.
AOD hour and minute hands have the same thickness as awake hands, in dim gray.
Complication icons include a calendar above the bottom date. Padded digit/unit assets
and taller widgets protect the temperature and other readings from edge clipping.

The refined visual style uses real Segoe UI numerals, an orange month/center accent,
and icon-only complications. Rounded hands have a circular hub and transparent
hollow minute blade. AOD stays dim and monochrome.

Python generates antialiased assets; JavaScript uses documented native Zepp watch
face bindings. No Python dependencies or runtime npm libraries. Typography is
rasterized from installed Segoe UI using Windows GDI; regeneration requires
Windows and that font. Font files are not bundled.

```powershell
python tools/generate_assets.py
node tools/validate.cjs
npm run build
npm run audit:package
```

Change watchface/config.js to select minimal or airy, reorder the three readings,
or disable date/AOD. HEART and CAL can replace a reading. Rebuild after changes.
Set secondHand to false to hide the awake seconds hand.
smoothSeconds enables a 20 ms awake-only image-rotation timer when the documented
timer and screen APIs exist. It stops on pause/AOD detection/destruction; native
TIME_POINTER seconds remain the fallback. Actual smoothness needs hardware testing.
This requests up to 50 updates per second; firmware scheduling and image rotation
precision can limit the result. It does not establish a measured device frame rate.

curvedDetails (default true) draws STEP/BATTERY as individual IMG glyphs along a
207 px radius, each rotated tangentially with tighter spacing. Values come from documented sensor.current
and refresh on wake/every five seconds with the gauge lifecycle. Missing values
clear the previous reading; zero is valid. Set curvedDetails=false for native
TEXT_IMG fallback. With gauges disabled, native bindings are used automatically.
Daily low/high sit beyond the two ends of the top weather scale (about
26 px from their end caps). The weather icon and 13 px current reading form a
single centered group beneath the arc, with a 6 px gap and a raised optical baseline
alignment. Documented native automatic sizing/getProperty(MORE).w determines
the group's width when available; a signed three-digit capacity is the fallback.
The calendar icon centers inside the bottom arc; activity and battery
retain their side anchors. Enlarged touch regions cover all of them without overlap.
The date follows the bottom arc as orange month letters and a zero-padded day
(AUG14), taken from the device's local JavaScript Date and refreshed every five
seconds while awake/on resume. Native IMG_DATE remains the fallback when gauges
or curvedDetails is disabled. Calendar tap bounds cover the full curved label.
Current temperature/low/high retain native bindings and remain upright, naturally
matching the horizontal tangent at the top of the dial:
those widgets have no documented curved-text transform, and legacy WEATHER has
no numeric current-temperature getter. Weather values are spatially arranged
along the arc but are not rotated or bent; that part of the requested design
cannot be claimed using the verified native widget. Forecast numbers use
cool/warm glyphs. The step symbol is an original walking figure.

config.nativeWeatherMarker enables a native IMG_POINTER bound directly to
WEATHER_CURRENT. It uses the same 187 px radius and -9..9 degree top sweep,
is normal-display only, and requests hiding for invalid native data. The official
API documents data binding but does not define its daily-low/high normalization.
Verify the position on Bip 6 firmware before treating it as a calibrated daily
temperature marker; disable the flag if it does not match. The preview dot is
illustrative and does not establish device mapping. No JS current-temperature
getter, guessed numeric value or fabricated percentage is used.
https://docs.zepp.com/docs/1.0/watchface/api/hmUI/widget/IMG_POINTER/
With shortcuts enabled, tap the steps or weather icon/reading to request its
native activity/weather screen. Battery uses the native battery action; the
destination depends on firmware. HEART/CAL substitutions use corresponding
native actions. These touch areas operate only while awake and need on-watch
verification. Set shortcuts to false to disable them.

The date now has a tap handler covering calendar icon, month and day. It uses the
legacy startApp call published in an accepted answer on Zepp's developer forum,
so no runtime migration is needed. Zepp describes the native screen route as
internal and firmware-dependent; the handler needs confirmation on your Bip 6.
Set calendarShortcut to false to disable it. Source and caveat:
https://github.com/orgs/zepp-health/discussions/161
This is not on-watch customization. Animation remains available but off by default.

See artifacts/preview-comparison.png for awake (left) and AOD (right). Sample
preview data is illustrative; the watch uses its native current time and data.
Temperature uses Celsius/Fahrenheit unit assets. Weather condition icons include
sun, moon, clouds, rain, snow, storms and more, mapped from today's documented
Zepp forecast code. They refresh when the face resumes. Valid sunrise/sunset
data selects moon variants at night; missing weather shows a neutral unavailable
mark. Availability and freshness depend on Zepp synchronization, not live sensing.
See artifacts/weather-icons.png for the generated icon set.

Use zeus dev for a supported simulator and zeus preview for Zepp developer-mode
installation. Replace the development app ID before distribution. AOD must also
be enabled in the watch's Display settings.

If you installed 0.5.0 and saw a black screen, rebuild 0.5.2 and generate a fresh
preview QR code. This includes the 0.5.1 legacy runtime correction and logs rendering
stages/errors. The device API ceiling (4.2) is separate from this watch face's
legacy API requirement (1.0). Actual ZAB resources and version are checked by
audit:package; preview PNGs alone do not demonstrate runtime rendering.

See AGENTS.md for verified capabilities, official sources, conventions and the
device test checklist. See artifacts/BUILD_STATUS.md for build limitations.
