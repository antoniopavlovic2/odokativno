import argparse
import hashlib
import re

from pathlib import Path
from getpass import getpass

import boto3

from botocore.config import Config
from botocore.exceptions import ClientError


# PUTANJE

ROOT = Path(__file__).resolve().parents[1]

WORK = ROOT / ".asset-work"

READY = WORK / "ready"

UPLOAD_LIST = WORK / "upload-list.txt"

BUCKET = "odokativno-assets"


# VALIDACIJA SLIKA

def load_assets():

    keys = UPLOAD_LIST.read_text(
        encoding="utf-8"
    ).splitlines()

    assets = []

    for key in keys:

        key = key.strip()

        if not key:
            continue

        if not re.fullmatch(
            r"shop/(avatars|banners)/"
            r"[a-z0-9-]+/"
            r"[a-z0-9-]+-[a-f0-9]{12}\.webp",
            key,
        ):
            raise ValueError(
                f"Invalid asset path: {key}"
            )

        path = READY / key

        if not path.is_file():
            raise FileNotFoundError(path)

        data = path.read_bytes()

        digest = hashlib.sha256(
            data
        ).hexdigest()

        if not key.endswith(
            f"-{digest[:12]}.webp"
        ):
            raise ValueError(
                f"Invalid image hash: {key}"
            )

        assets.append((key, data))

    if not assets:
        raise ValueError("No assets found.")

    return assets


# R2 KONEKCIJA

def create_client():

    print("\nCLOUDFLARE R2 CONNECTION\n")

    endpoint = input(
        "S3 API endpoint: "
    ).strip().rstrip("/")

    if not re.fullmatch(
        r"https://[a-f0-9]{32}"
        r"(?:\.(?:eu|us|fedramp))?"
        r"\.r2\.cloudflarestorage\.com",
        endpoint,
    ):
        raise ValueError(
            "Invalid R2 S3 endpoint."
        )

    access_key = getpass(
        "Access Key ID: "
    ).strip()

    secret_key = getpass(
        "Secret Access Key: "
    ).strip()

    if not access_key or not secret_key:
        raise ValueError(
            "Missing credentials."
        )

    return boto3.client(

        "s3",

        endpoint_url=endpoint,

        aws_access_key_id=access_key,

        aws_secret_access_key=secret_key,

        region_name="auto",

        config=Config(
            signature_version="s3v4",
            request_checksum_calculation="when_required",
            response_checksum_validation="when_required",
            s3={
                "addressing_style": "path"
            },
        ),

    )


# PROVJERA UPLOADANE SLIKE

def verify_asset(client, key, data):

    response = client.get_object(
        Bucket=BUCKET,
        Key=key,
    )

    body = response["Body"]

    try:
        remote_data = body.read()
    finally:
        body.close()

    if remote_data != data:

        raise ValueError(
            f"Remote image mismatch: {key}"
        )


# UPLOAD

def upload_asset(client, key, data):

    try:

        client.put_object(

            Bucket=BUCKET,

            Key=key,

            Body=data,

            ContentType="image/webp",

            CacheControl=(
                "public, max-age=31536000, immutable"
            ),

            StorageClass="STANDARD",

            IfNoneMatch="*",

        )

        status = "UPLOADED"

    except ClientError as error:

        code = error.response.get(
            "Error", {}
        ).get("Code", "")

        if code not in (
            "PreconditionFailed",
            "412",
        ):
            raise

        status = "SKIPPED"

    verify_asset(client, key, data)

    print(
        f"[{status}] {key}"
    )

    return status


# GLAVNI PROGRAM

def main():

    parser = argparse.ArgumentParser()

    parser.add_argument(
        "--dry-run",
        action="store_true",
    )

    parser.add_argument(
        "--verify-only",
        action="store_true",
    )

    args = parser.parse_args()

    assets = load_assets()

    total_bytes = sum(
        len(data)
        for _, data in assets
    )

    print("\nODOKATIVNO ASSET UPLOADER")

    print("============================")

    print(f"Bucket: {BUCKET}")

    print(f"Assets: {len(assets)}")

    print(
        f"Total size: "
        f"{total_bytes / 1024:.1f} KB"
    )

    print("============================\n")

    if args.dry_run:

        for key, _ in assets:
            print(f"[READY] {key}")

        print("\nDry run complete.")

        return

    client = create_client()

    uploaded = 0

    skipped = 0

    verified = 0

    for key, data in assets:

        if args.verify_only:

            verify_asset(
                client,
                key,
                data,
            )

            print(f"[VERIFIED] {key}")

        else:

            status = upload_asset(
                client,
                key,
                data,
            )

            if status == "UPLOADED":
                uploaded += 1
            else:
                skipped += 1

        verified += 1

    print("\n============================")

    print(f"Uploaded: {uploaded}")

    print(f"Skipped: {skipped}")

    print(f"Verified: {verified}")

    print("============================")

    print("SUCCESS")


if __name__ == "__main__":
    main()