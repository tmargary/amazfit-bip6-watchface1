"""Rays: the shared ray dial on black, with day and weekday."""
from canvas import Canvas
from rays import draw_date, draw_dial, ray_preview, save_ray_clock


def dial_with_date(art, x, y, asleep):
    # Date goes below the hands, as on the watch.
    draw_dial(art, x, y, asleep)
    draw_date(art)


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    Canvas(1, 1).save(out/'tap.png')
    save_ray_clock(out)
    return ray_preview(False, dial_with_date), ray_preview(True)
