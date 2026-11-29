import argparse
import re
import sys

from pathlib import Path


# =====================================
# PUTANJE
# =====================================

ROOT = Path(__file__).resolve().parents[1]

WORK = ROOT / '.asset-work'

MANIFESTS = ROOT / 'scripts' / 'shop-assets'


# =====================================
# VALIDACIJA PAKETA
# =====================================

def batch_name(value):
    if not re.fullmatch(r'[a-z0-9]+(?:-[a-z0-9]+)*', value):
        raise argparse.ArgumentTypeError(
            'Batch name must contain lowercase letters, '
            'numbers and single hyphens.'
        )

    if len(value) > 80:
        raise argparse.ArgumentTypeError('Batch name is too long.')

    return value


def get_paths(batch):
    output = WORK / 'batches' / batch

    return {
        'manifest': MANIFESTS / f'{batch}.json',
        'originals': WORK / 'originals' / batch,
        'output': output,
        'ready': output / 'ready',
        'sql': output / 'link-shop-assets.sql',
        'credits': output / 'asset-credits.json',
        'upload_list': output / 'upload-list.txt',
    }


# =====================================
# PRIPREMA PAKETA
# =====================================

def prepare_batch(paths):
    import prepare_shop_assets as prepare

    if not paths['manifest'].is_file():
        raise FileNotFoundError(paths['manifest'])

    paths['output'].mkdir(parents=True, exist_ok=True)

    # Uklanjamo samo stare generirane popise ovog paketa.
    # Ako priprema ne uspije, ne smije se koristiti stari SQL.
    for key in ('sql', 'credits', 'upload_list'):
        paths[key].unlink(missing_ok=True)

    prepare.MANIFEST = paths['manifest']
    prepare.ORIGINALS = paths['originals']
    prepare.READY = paths['ready']
    prepare.SQL_FILE = paths['sql']
    prepare.CREDITS_FILE = paths['credits']
    prepare.UPLOAD_FILE = paths['upload_list']

    try:
        prepare.main()
    except BaseException:
        for key in ('sql', 'credits', 'upload_list'):
            paths[key].unlink(missing_ok=True)
        raise


# =====================================
# UPLOAD I PROVJERA PAKETA
# =====================================

def upload_batch(paths, action):
    if not all(
        paths[key].is_file()
        for key in ('sql', 'credits', 'upload_list')
    ):
        raise ValueError(
            'Batch is not prepared. Run the prepare command first.'
        )

    import upload_shop_assets as uploader

    uploader.READY = paths['ready']
    uploader.UPLOAD_LIST = paths['upload_list']

    # Postojeci uploader i dalje koristi vlastiti argparse.
    # Prosljedujemo mu samo njegove postojece argumente.
    original_argv = sys.argv[:]

    flags = {
        'dry-run': ['--dry-run'],
        'upload': [],
        'verify': ['--verify-only'],
    }

    try:
        sys.argv = [str(ROOT / 'scripts' / 'upload_shop_assets.py')]
        sys.argv.extend(flags[action])
        uploader.main()
    finally:
        sys.argv = original_argv


# =====================================
# GLAVNI PROGRAM
# =====================================

def main():
    parser = argparse.ArgumentParser(
        description='Prepare, upload and verify isolated shop asset batches.'
    )

    parser.add_argument(
        'action',
        choices=('prepare', 'dry-run', 'upload', 'verify'),
    )

    parser.add_argument('batch', type=batch_name)

    args = parser.parse_args()
    paths = get_paths(args.batch)

    print(f'\nBATCH: {args.batch}')
    print(f'ACTION: {args.action}\n')

    if args.action == 'prepare':
        prepare_batch(paths)
    else:
        upload_batch(paths, args.action)


if __name__ == '__main__':
    main()
