"""Prepare animated banners without changing the static asset pipeline."""
import argparse
import hashlib
import io
import json
import re
from pathlib import Path

from PIL import Image, ImageOps
import manage_shop_assets as manager
import prepare_shop_assets as static

SIZE = (960, 320)
MAX_BYTES = 1500 * 1024
MAX_FRAMES = 150


def digest(data):
    return hashlib.sha256(data).hexdigest()[:12]


def encode(frames, durations):
    for quality in (85, 75, 65, 55, 45):
        out = io.BytesIO()
        frames[0].save(out, format='WEBP', save_all=True,
                       append_images=frames[1:], duration=durations,
                       loop=0, quality=quality, method=4)
        data = out.getvalue()
        if len(data) <= MAX_BYTES:
            with Image.open(io.BytesIO(data)) as check:
                if not check.is_animated or check.n_frames < 2 or check.size != SIZE:
                    raise ValueError('Encoded animation lost its frames.')
                poster = io.BytesIO()
                check.seek(0)
                check.convert('RGB').save(poster, format='WEBP', quality=85, method=4)
            return data, poster.getvalue()
    raise ValueError('Animation exceeds 1500 KiB. Shorten or simplify the loop.')


def prepare(item, source, ready):
    frames, durations = [], []
    with Image.open(source) as original:
        if not 2 <= getattr(original, 'n_frames', 1) <= MAX_FRAMES:
            raise ValueError('Expected 2–150 animation frames.')
        if original.width * original.height > 4_000_000:
            raise ValueError('Source frames are too large.')
        for i in range(original.n_frames):
            original.seek(i)
            rgba = ImageOps.fit(original.convert('RGBA'), SIZE,
                               method=Image.Resampling.NEAREST if item.get('pixelArt') else Image.Resampling.LANCZOS,
                               centering=tuple(item.get('cropCenter', [0.5, 0.5])))
            background = Image.new('RGBA', SIZE, '#181818')
            background.alpha_composite(rgba)
            frames.append(background.convert('RGB'))
            # WebP exposes duration after the frame is decoded.
            durations.append(max(40, min(1000, int(original.info.get('duration', 100) or 100))))
    if sum(durations) > 15000:
        raise ValueError('Animation must be at most 15 seconds.')
    animation, poster = encode(frames, durations)
    slug = item['code'].removeprefix('banner_').replace('_', '-')
    prefix = f'shop/banners/animated/{slug}'
    poster_hash = digest(poster)
    image_path = f'{prefix}-p{poster_hash}-{digest(animation)}.webp'
    poster_path = f'{prefix}-poster-{poster_hash}.webp'
    for path, data in ((image_path, animation), (poster_path, poster)):
        destination = ready / path
        destination.parent.mkdir(parents=True, exist_ok=True)
        destination.write_bytes(data)
    print(f'[OK] {item["code"]} | {len(frames)} frames | {len(animation)/1024:.1f} KiB + poster {len(poster)/1024:.1f} KiB')
    return {**item, 'imagePath': image_path, 'posterPath': poster_path,
            'bytes': len(animation), 'posterBytes': len(poster), 'width': SIZE[0], 'height': SIZE[1],
            'changes': 'Obrezivanje i optimizacija animiranog WebP-a; statični poster.'}


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('batch', type=manager.batch_name)
    paths = manager.get_paths(parser.parse_args().batch)
    paths['output'].mkdir(parents=True, exist_ok=True)
    for key in ('sql', 'credits', 'upload_list'):
        paths[key].unlink(missing_ok=True)
    static.ORIGINALS = paths['originals']
    static.SQL_FILE = paths['sql']
    static.COLLECTIONS['banner'].add('animated')
    try:
        items = json.loads(paths['manifest'].read_text(encoding='utf-8'))
        if not isinstance(items, list) or not items:
            raise ValueError('Empty manifest.')
        seen, validated = set(), []
        for item in items:
            if (item['itemType'] != 'banner' or item['collection'] != 'animated'
                or not re.fullmatch(r'banner_animated_[a-z0-9_]+', item['code'])
                or item['code'] in seen):
                raise ValueError('Invalid or duplicate animated banner code.')
            seen.add(item['code'])
            validated.append((item, static.validate_item(item)))
        results = [prepare(item, source, paths['ready']) for item, source in validated]
        static.generate_sql(results)
        paths['credits'].write_text(json.dumps(results, ensure_ascii=False, indent=2), encoding='utf-8')
        paths['upload_list'].write_text(''.join(r[key]+'\n' for r in results for key in ('imagePath', 'posterPath')), encoding='utf-8')
        print(f'Prepared banners: {len(results)} | R2 objects: {2*len(results)}')
        print(f'SQL: {paths["sql"]}')
    except BaseException:
        for key in ('sql', 'credits', 'upload_list'):
            paths[key].unlink(missing_ok=True)
        raise


if __name__ == '__main__':
    main()
