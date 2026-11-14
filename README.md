# Bip 6 Still

Minimal analog watch face with crisp white hands, twelve dots and a black canvas.
On wake, date and temperature occupy the upper corners; steps and battery occupy
the lower corners. A slim red seconds hand with a small counterweight runs only
when awake. AOD shows only dim hour/minute hands and dots. No default animation.
The date and readings stay outside the hands' full sweep.

Version 0.8.1 uses short concentric corner arcs: their center matches the clock,
with a 166 px radius just outside the 150 px dot circle and a 30-degree sweep.
Orange date shows day / days in the month; coral steps show actual steps / the
watch's actual goal; green battery shows charge remaining. Weather is a cool-to-warm
daily temperature range, with native WEATHER_LOW/HIGH numbers at its endpoints and
the current temperature above. The previous daylight percentage was removed.
The two-color weather scale is not a progress fill or current-position marker:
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

The larger 300 px dial leads the design; corner details use 22 px readings,
26 px date numerals and compact icons. The hollow minute hand and red seconds hand
scale with the dial. AOD uses the same larger clock geometry.
Slightly thicker hands and dots, rendered with 4x supersampling, improve visibility.
AOD hour and minute hands have the same thickness as awake hands, in dim gray.
Larger corner icons include a calendar beside the month. Padded digit/unit assets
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
smoothSeconds enables a 50 ms awake-only image-rotation timer when the documented
timer and screen APIs exist. It stops on pause/AOD detection/destruction; native
TIME_POINTER seconds remain the fallback. Actual smoothness needs hardware testing.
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
