"""Generate one face's images and previews: python tools/generate_assets.py <face>
Add --hands to draw only the comparison of all hand styles."""
import importlib.util
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT/'base/art'))

from canvas import Canvas  # noqa: E402


def main(face, only_hands=False):
    folder = ROOT/'faces'/face
    images, artifacts = folder/'assets/images', folder/'artifacts'
    spec = importlib.util.spec_from_file_location('face_art', folder/'art.py')
    art = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(art)
    if only_hands:
        if not hasattr(art, 'hand_sheet'): sys.exit(f'faces/{face}/art.py has no hand_sheet()')
        from hands import check_clipping
        check_clipping()
        check_clipping(1.6)
        art.hand_sheet().save(artifacts/'hand-styles.png')
        print(f'See faces/{face}/artifacts/hand-styles.png')
        return
    awake, sleep = art.generate(images, artifacts)
    awake.save(artifacts/'preview-awake.png')
    sleep.save(artifacts/'preview-sleep.png')
    combined = Canvas(820, 500, (10, 12, 12, 255))
    combined.paste(awake, 10, 25)
    combined.paste(sleep, 420, 25)
    combined.save(artifacts/'preview-comparison.png')
    small = Canvas(266, 307, (0, 0, 0, 255))
    for y in range(307):
        for x in range(266):
            p = ((y*450//307)*390+x*390//266)*4
            small.rect(x, y, 1, 1, awake.data[p:p+4])
    small.save(images/'preview.png')
    print(f'{face}: generated {len(list(images.rglob("*.png")))} images; see faces/{face}/artifacts')


if __name__ == '__main__':
    main(sys.argv[1], '--hands' in sys.argv)
