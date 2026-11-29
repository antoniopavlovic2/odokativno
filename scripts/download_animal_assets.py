"""Download the curated Animal Kingdom batch. Run from scripts/ in the project."""
import html
import hashlib
import io
import json
import re
import shutil
import time
from pathlib import Path
from email.utils import parsedate_to_datetime
from datetime import datetime, timezone
from urllib.parse import urlencode, urlparse, quote
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

from PIL import Image, ImageOps, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
BATCH = 'animals-01'
ORIGINALS = ROOT / '.asset-work' / 'originals' / BATCH
MANIFEST = ROOT / 'scripts' / 'shop-assets' / f'{BATCH}.json'
PREVIEW = ROOT / '.asset-work' / f'{BATCH}-preview.jpg'
API = 'https://commons.wikimedia.org/w/api.php'
USER_AGENT = 'OdokativnoAssetPreparation/1.4 (https://otprilikehr.netlify.app/)'
CACHE = ROOT / '.asset-work' / 'downloads' / BATCH
THUMB_WIDTH = 960
REQUEST_INTERVAL = 3
_last_request = 0.0
LIMIT = 35 * 1024 * 1024

# Exact Commons file titles, not search results chosen at random.
SOURCES = [
    ('froggo', 'Frog Close-Up - Flickr - treegrow.jpg'),
    ('pigeon', 'The Curious Pigeon.jpg'),
    ('trash_panda', 'Procyon lotor, L. (Raccoon).jpg'),
    ('confused_owl', 'Head of a Eurasian eagle owl.jpg'),
    ('angry_manul', "Zelenogorsk the Pallas's Cat.jpg"),
    ('axolotl', 'Ambystoma mexicanum 4.jpg'),
    ('red_panda', 'Face of a red panda (8087935024).jpg'),
    ('void_cat', 'BAPhoto-Portrait.jpg'),
    ('arctic_fox', 'Arctic-fox.jpg'),
    ('wolf', 'Portrait of a common european wolf.jpg'),
    ('lion', 'Lion front view portrait.jpg'),
    ('snow_leopard', 'Snow leopard (Panthera uncia).JPG'),
    ('golden_eagle', 'Golden eagle close up - DPLA - 4582cb9fbe93dae4583fe34f2244c234.jpg'),
    ('white_tiger', 'WhiteTiger.jpg'),
    ('black_panther', 'Tryst with Black Panther.jpg'),
    ('white_peacock', 'White Peacock.jpg'),
]

LICENSES = {
    'CC-BY-2.0': 'https://creativecommons.org/licenses/by/2.0/',
    'CC-BY-4.0': 'https://creativecommons.org/licenses/by/4.0/',
    'CC-BY-SA-4.0': 'https://creativecommons.org/licenses/by-sa/4.0/',
    'CC0-1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
}


def atomic_write(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_name(path.name + '.tmp')
    temp.write_bytes(data)
    temp.replace(path)


def write_json(path, value):
    atomic_write(path, (json.dumps(value, ensure_ascii=False, indent=2) + '\n').encode('utf-8'))


def retry_seconds(headers):
    value = (headers.get('Retry-After', '') if headers else '').strip()
    if value.isdigit():
        return max(1, int(value))
    if value:
        try:
            return max(1, int(parsedate_to_datetime(value).timestamp() - time.time()) + 1)
        except (ValueError, TypeError, OverflowError):
            pass
    return 900  # conservative fallback if server provides no valid Retry-After


def check_cooldown():
    path = CACHE / 'retry-until.json'
    if path.is_file():
        until = float(json.loads(path.read_text(encoding='utf-8'))['until'])
        if time.time() < until:
            local = datetime.fromtimestamp(until, timezone.utc).astimezone()
            raise SystemExit(f'Wikimedia cooldown: retry no earlier than {local.isoformat(timespec="seconds")}. Progress saved.')
        path.unlink()


def fetch(url, limit=LIMIT):
    global _last_request
    hosts = {'commons.wikimedia.org', 'upload.wikimedia.org', 'thumb.wikimedia.org'}
    if urlparse(url).scheme != 'https' or urlparse(url).hostname not in hosts:
        raise ValueError(f'Unexpected download host: {url}')
    for attempt in range(3):
        check_cooldown()
        time.sleep(max(0, REQUEST_INTERVAL - (time.monotonic() - _last_request)))
        _last_request = time.monotonic()
        try:
            with urlopen(Request(url, headers={'User-Agent': USER_AGENT}), timeout=60) as response:
                final = urlparse(response.geturl())
                if final.scheme != 'https' or final.hostname not in hosts:
                    raise ValueError('Unexpected redirect host')
                data = response.read(limit + 1)
                if len(data) > limit:
                    raise ValueError('File exceeds download size limit')
                return data
        except HTTPError as error:
            if error.code == 429 or (error.code == 503 and error.headers.get('Retry-After')):
                until = time.time() + retry_seconds(error.headers)
                write_json(CACHE / 'retry-until.json', {'until': until})
                check_cooldown()
                raise SystemExit('Wikimedia requested a pause. Progress saved.')
            if error.code not in {500, 502, 503, 504} or attempt == 2:
                raise
        except (URLError, TimeoutError):
            if attempt == 2:
                raise
        time.sleep(5 * (attempt + 1))


def plain(value):
    return ' '.join(html.unescape(re.sub(r'<[^>]*>', ' ', value or '')).split())


def metadata(title):
    params = urlencode({
        'action': 'query', 'format': 'json', 'formatversion': 2,
        'titles': 'File:' + title, 'prop': 'imageinfo',
        'iiprop': 'url|mime|size|extmetadata', 'iiextmetadatalanguage': 'en',
        'iiurlwidth': THUMB_WIDTH,
        'redirects': 1,
    })
    result = json.loads(fetch(API + '?' + params, 2 * 1024 * 1024))
    pages = result.get('query', {}).get('pages', [])
    if len(pages) != 1 or not pages[0].get('imageinfo'):
        raise ValueError(f'File not found: {title}')
    page = pages[0]
    info = page['imageinfo'][0]
    meta = info.get('extmetadata', {})

    def field(key):
        return plain(meta.get(key, {}).get('value', ''))

    short = field('LicenseShortName').upper().replace(' ', '-')
    if short in {'CC0', 'CC-ZERO', 'CC0-1.0'}:
        short = 'CC0-1.0'
    license_url = LICENSES.get(short)
    reported_url = field('LicenseUrl').replace('http://', 'https://', 1)
    # Accept canonical Creative Commons URLs and official localized deeds.
    license_pattern = (
        re.escape(license_url.rstrip('/'))
        + r'(?:/(?:deed|legalcode)(?:\.[a-zA-Z]{2,3}(?:[-_][a-zA-Z0-9]{2,8})*)?)?/?'
        if license_url else None
    )
    if not license_pattern or not re.fullmatch(license_pattern, reported_url):
        raise ValueError(f'Unsupported or inconsistent license: {title}: {short} / {reported_url}')
    if field('Restrictions'):
        raise ValueError(f'Additional restrictions require manual review: {title}: {field("Restrictions")}')
    author = field('Attribution') or field('Artist')
    if not author:
        raise ValueError(f'Missing author: {title}')
    if info.get('mime') != 'image/jpeg':
        raise ValueError(f'Unexpected format or size: {title}')
    source_url = 'https://commons.wikimedia.org/wiki/' + quote(page['title'].replace(' ', '_'), safe=':')
    thumbnail = info.get('thumburl')
    if not thumbnail:
        raise ValueError(f'No thumbnail returned: {title}')
    return thumbnail, author, short, license_url, source_url


def preview_image(data, title):
    with Image.open(io.BytesIO(data)) as image:
        image.verify()
    with Image.open(io.BytesIO(data)) as image:
        if image.format != 'JPEG' or min(image.size) < 256:
            raise ValueError(f'Invalid JPEG or too small: {title}')
        return ImageOps.fit(ImageOps.exif_transpose(image).convert('RGB'), (256, 256), method=Image.Resampling.LANCZOS)


def load_item(slug, title):
    filename = slug.replace('_', '-') + '.jpg'
    image_path = CACHE / filename
    record_path = CACHE / (slug + '.json')
    record = json.loads(record_path.read_text(encoding='utf-8')) if record_path.is_file() else {}
    if record.get('title') != title or record.get('width') != THUMB_WIDTH:
        record = {}
    if not record.get('item'):
        url, author, license_name, license_url, source_url = metadata(title)
        record = {
            'title': title, 'width': THUMB_WIDTH, 'url': url,
            'item': {
                'code': 'avatar_' + slug, 'itemType': 'avatar', 'collection': 'animals',
                'file': filename, 'sourceUrl': source_url, 'author': author,
                'license': license_name, 'licenseUrl': license_url,
                'pixelArt': False, 'cropCenter': [0.5, 0.5],
            },
        }
        # Save validated metadata even if downloading the image fails.
        write_json(record_path, record)
    if image_path.is_file() and record.get('sha256'):
        data = image_path.read_bytes()
        if hashlib.sha256(data).hexdigest() == record['sha256']:
            return record['item'], preview_image(data, title), True
    data = fetch(record['url'], 8 * 1024 * 1024)
    thumb = preview_image(data, title)
    atomic_write(image_path, data)
    record['sha256'] = hashlib.sha256(data).hexdigest()
    write_json(record_path, record)
    return record['item'], thumb, False


def main():
    if MANIFEST.exists():
        raise SystemExit(f'Manifest already exists: {MANIFEST}. Not overwriting it.')
    if ORIGINALS.exists() and any(ORIGINALS.iterdir()):
        raise SystemExit(f'Originals directory is not empty: {ORIGINALS}. Not overwriting it.')
    check_cooldown()
    CACHE.mkdir(parents=True, exist_ok=True)
    ORIGINALS.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST.parent.mkdir(parents=True, exist_ok=True)
    manifest = []
    preview = Image.new('RGB', (4 * 256, 4 * 284), '#181818')
    draw = ImageDraw.Draw(preview)
    for index, (slug, title) in enumerate(SOURCES):
        item, thumb, cached = load_item(slug, title)
        x, y = (index % 4) * 256, (index // 4) * 284
        preview.paste(thumb, (x, y))
        draw.text((x + 8, y + 264), slug.replace('_', ' ').title(), fill='white')
        manifest.append(item)
        status = 'CACHED' if cached else 'SAVED'
        print(f'[{index + 1}/16] [{status}] {slug}: {item["license"]} | {item["author"]}', flush=True)

    # Publish the completed batch only when every image has been validated.
    # Staging avoids a partially populated originals directory on ordinary errors.
    stage = CACHE / 'completed-originals'
    stage.mkdir(exist_ok=True)
    for item in manifest:
        shutil.copyfile(CACHE / item['file'], stage / item['file'])
    preview_buffer = io.BytesIO()
    preview.save(preview_buffer, format='JPEG', quality=90)
    atomic_write(PREVIEW, preview_buffer.getvalue())
    stage.replace(ORIGINALS)
    write_json(MANIFEST, manifest)
    print(f'\nPrepared: {len(manifest)} originals')
    print(f'Manifest: {MANIFEST}')
    print(f'Preview: {PREVIEW}')
    print('Review crops and source licenses before running prepare/upload.')


if __name__ == '__main__':
    main()
