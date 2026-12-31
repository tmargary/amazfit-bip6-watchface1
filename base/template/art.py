"""Images for this face. Reusable drawing lives in base/art/analog.py."""
from analog import clock_preview, save_clock, save_common


def generate(images, artifacts):
    """Write images/ and return the (awake, AOD) design previews."""
    out = images/'analog'
    save_common(out)
    save_clock(out)
    return clock_preview(False).finish(), clock_preview(True).finish()
