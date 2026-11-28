
import hashlib
import io
import json
import re
from pathlib import Path

from PIL import Image, ImageOps


# =====================================
# PUTANJE
# =====================================

ROOT = Path(__file__).resolve().parents[1]

WORK = ROOT / ".asset-work"

ORIGINALS = WORK / "originals"

READY = WORK / "ready"

MANIFEST = ROOT / "scripts" / "shop-assets.json"

SQL_FILE = WORK / "76-link-shop-assets.sql"

CREDITS_FILE = WORK / "asset-credits.json"

UPLOAD_FILE = WORK / "upload-list.txt"


# =====================================
# KONFIGURACIJA
# =====================================

SIZES = {
    "avatar": (256, 256),
    "banner": (960, 320),
}

TARGET_BYTES = {
    "avatar": 50 * 1024,
    "banner": 100 * 1024,
}

COLLECTIONS = {
    "avatar": {
        "meme",
        "pixel_art",
        "animals",
        "fantasy",
    },
    "banner": {
        "meme",
        "pixel_art",
        "atmosphere",
    },
}


# =====================================
# VALIDACIJA
# =====================================

def validate_item(item):

    code = item["code"]
    item_type = item["itemType"]

    if item_type not in SIZES:
        raise ValueError(f"Unknown type: {item_type}")

    if not re.fullmatch(
        r"[a-z0-9_]+", code
    ):
        raise ValueError(f"Invalid code: {code}")

    if not code.startswith(item_type + "_"):
        raise ValueError(f"Invalid type prefix: {code}")

    if item["collection"] not in COLLECTIONS[item_type]:
        raise ValueError(f"Invalid collection: {code}")

    filename = item["file"]

    if Path(filename).name != filename:
        raise ValueError(f"Invalid filename: {filename}")

    for field in (
        "sourceUrl",
        "author",
        "license",
        "licenseUrl",
    ):
        if not str(item.get(field, "")).strip():
            raise ValueError(
                f"Missing {field}: {code}"
            )

    center = item.get("cropCenter", [0.5, 0.5])

    if len(center) != 2 or not all(
        isinstance(n, (int, float))
        and 0 <= n <= 1
        for n in center
    ):
        raise ValueError(f"Invalid cropCenter: {code}")

    source = ORIGINALS / filename

    if not source.is_file():
        raise FileNotFoundError(source)

    return source


# =====================================
# OBRADA SLIKE
# =====================================

def prepare_image(item, source):

    item_type = item["itemType"]

    target_size = SIZES[item_type]

    pixel_art = item.get("pixelArt", False)

    resampling = (
        Image.Resampling.NEAREST
        if pixel_art
        else Image.Resampling.LANCZOS
    )

    with Image.open(source) as original:

        image = ImageOps.exif_transpose(original)

        image = image.convert("RGBA")

        # Pixel art zadržava oštre rubove.
        # Fotografije koriste glatko skaliranje.

        image = ImageOps.fit(
            image,
            target_size,
            method=resampling,
            centering=tuple(
                item.get("cropCenter", [0.5, 0.5])
            ),
        )

        if not pixel_art:

            background = Image.new(
                "RGBA",
                target_size,
                "#181818",
            )

            background.alpha_composite(image)

            image = background.convert("RGB")

        # Ne prenosimo EXIF/GPS podatke.

        image.info.clear()

        data = encode_webp(
            image,
            item_type,
            pixel_art,
        )

    # Hash mijenja naziv kada se slika promijeni.
    # Stari browser cache neće zadržati staru sliku.

    version = hashlib.sha256(data).hexdigest()[:12]

    slug = item["code"].split("_", 1)[1]

    slug = slug.replace("_", "-")

    collection = item["collection"].replace("_", "-")

    folder = (
        "avatars"
        if item_type == "avatar"
        else "banners"
    )

    relative_path = (
        f"shop/{folder}/{collection}/"
        f"{slug}-{version}.webp"
    )

    destination = READY / relative_path

    destination.parent.mkdir(
        parents=True,
        exist_ok=True,
    )

    destination.write_bytes(data)

    size_kb = len(data) / 1024

    print(
        f"[OK] {item['code']} | "
        f"{target_size[0]}x{target_size[1]} | "
        f"{size_kb:.1f} KB"
    )

    if len(data) > TARGET_BYTES[item_type]:

        print(
            "     WARNING: "
            "Image exceeds target file size."
        )

    return {
        **item,
        "imagePath": relative_path,
        "bytes": len(data),
        "width": target_size[0],
        "height": target_size[1],
        "changes": (
            "Obrezivanje, promjena dimenzija "
            "i WebP optimizacija."
        ),
    }


# =====================================
# WEBP KOMPRESIJA
# =====================================

def encode_webp(image, item_type, pixel_art):

    if pixel_art:

        buffer = io.BytesIO()

        image.save(
            buffer,
            format="WEBP",
            lossless=True,
            method=6,
        )

        return buffer.getvalue()

    for quality in (88, 80, 72, 64, 56, 48):

        buffer = io.BytesIO()

        image.save(
            buffer,
            format="WEBP",
            quality=quality,
            method=6,
        )

        data = buffer.getvalue()

        if len(data) <= TARGET_BYTES[item_type]:
            return data

    return data


# =====================================
# SQL GENERATOR
# =====================================

def sql_string(value):

    value = str(value)

    if "$asset$" in value:
        raise ValueError("Invalid SQL marker.")

    return "'" + value.replace("'", "''") + "'"


def generate_sql(items):

    lines = [
        "-- Query 76 - Link prepared shop assets",
        "begin;",
        "set local standard_conforming_strings = on;",
        "",
        "do $asset$",
        "begin",
        "",
    ]

    for item in items:

        credit = (
            item["author"]
            + " — "
            + item["changes"]
        )

        lines.extend([
            "  update odokativno_private.shop_items",
            "  set",
            "    image_path = "
            + sql_string(item["imagePath"])
            + ",",
            "    image_source_url = "
            + sql_string(item["sourceUrl"])
            + ",",
            "    image_credit = "
            + sql_string(credit)
            + ",",
            "    image_license = "
            + sql_string(item["license"]),
            "  where code = "
            + sql_string(item["code"]),
            "    and item_type = "
            + sql_string(item["itemType"]),
            "    and collection_key = "
            + sql_string(item["collection"]),
            "    and is_active = false;",
            "",
            "  if not found then",
            "    raise exception "
            + sql_string(
                "Missing or active item: " + item["code"]
            )
            + ";",
            "  end if;",
            "",
        ])

    lines.extend([
        "end;",
        "$asset$;",
        "",
        "commit;",
        "",
    ])

    SQL_FILE.write_text(
        "\n".join(lines),
        encoding="utf-8",
    )


# =====================================
# GLAVNI PROGRAM
# =====================================

def main():

    READY.mkdir(
        parents=True,
        exist_ok=True,
    )

    items = json.loads(
        MANIFEST.read_text(encoding="utf-8")
    )

    if not isinstance(items, list) or not items:
        raise ValueError("Empty asset manifest.")

    seen_codes = set()

    validated = []

    # Prvo provjeravamo sve originale.
    # Ne generiramo SQL ako nedostaje slika.

    for item in items:

        code = item["code"]

        if code in seen_codes:
            raise ValueError(f"Duplicate code: {code}")

        seen_codes.add(code)

        source = validate_item(item)

        validated.append((item, source))

    results = []

    print("\nODOKATIVNO ASSET PREPARATION\n")

    for item, source in validated:

        result = prepare_image(item, source)

        results.append(result)

    generate_sql(results)

    CREDITS_FILE.write_text(

        json.dumps(
            results,
            ensure_ascii=False,
            indent=2,
        ),

        encoding="utf-8",

    )

    UPLOAD_FILE.write_text(

        "\n".join(
            item["imagePath"]
            for item in results
        ) + "\n",

        encoding="utf-8",

    )

    total_kb = sum(
        item["bytes"]
        for item in results
    ) / 1024

    print("\n============================")
    print(f"Prepared assets: {len(results)}")
    print(f"Total size: {total_kb:.1f} KB")
    print(f"SQL: {SQL_FILE}")
    print(f"Credits: {CREDITS_FILE}")
    print(f"Upload list: {UPLOAD_FILE}")
    print("============================")
    print("Review images before uploading.")


if __name__ == "__main__":
    main()
