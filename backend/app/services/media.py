"""Checks and cleans an uploaded report photo before it is stored.

Every photo is decoded and saved again as a new JPEG. That proves it is a real image, drops
anything hidden after the picture data, and removes EXIF metadata, which often holds the exact
GPS position and the phone model of the person who took it.
"""

from io import BytesIO

from PIL import Image, ImageOps, UnidentifiedImageError

ALLOWED_FORMATS = {"JPEG", "PNG", "WEBP"}
# Refuse images whose pixel count could exhaust memory when decoded (decompression bombs).
MAX_PIXELS = 40_000_000


class MediaError(ValueError):
    """The upload is not an image this service accepts. The message is safe to show."""


def clean_photo(data: bytes, max_dimension: int) -> bytes:
    try:
        with Image.open(BytesIO(data)) as probe:
            if probe.format not in ALLOWED_FORMATS:
                raise MediaError("Send a JPEG, PNG or WebP photo.")
            if probe.width * probe.height > MAX_PIXELS:
                raise MediaError("That photo is too large. Send a smaller one.")
            probe.load()
            image = ImageOps.exif_transpose(probe)
            if image.mode not in ("RGB", "L"):
                background = Image.new("RGB", image.size, "white")
                rgba = image.convert("RGBA")
                background.paste(rgba, mask=rgba.getchannel("A"))
                image = background
            image.thumbnail((max_dimension, max_dimension))
            out = BytesIO()
            image.convert("RGB").save(out, format="JPEG", quality=85, optimize=True)
            return out.getvalue()
    except MediaError:
        raise
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, SyntaxError) as exc:
        raise MediaError("That file is not a photo we can read. Send a JPEG, PNG or WebP image.") from exc
