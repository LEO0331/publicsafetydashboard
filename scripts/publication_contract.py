"""Pure cross-language publication refinements."""

from __future__ import annotations

import json
import math
import re
from announcement_reviews import is_public_announcement_pdf
from common import normalize_space

TYPES = frozenset(("酒駕", "毒駕/藥駕", "拒測", "無照"))


def valid_digest(value: object) -> bool:
    return isinstance(value, str) and re.fullmatch(r"[a-f0-9]{64}", value) is not None


def valid_coordinates(lat: object, lng: object) -> bool:
    return (
        isinstance(lat, (int, float))
        and not isinstance(lat, bool)
        and isinstance(lng, (int, float))
        and not isinstance(lng, bool)
        and math.isfinite(lat)
        and math.isfinite(lng)
        and -90 <= lat <= 90
        and -180 <= lng <= 180
    )


def valid_types(value: object) -> bool:
    if not isinstance(value, str):
        return False
    try:
        parsed = json.loads(value)
        return (
            isinstance(parsed, list)
            and bool(parsed)
            and all(isinstance(item, str) and item in TYPES for item in parsed)
            and len(set(parsed)) == len(parsed)
        )
    except (ValueError, TypeError):
        return False


def normalize_location(location: str) -> str:
    value = normalize_space(location)
    return value if value.startswith(("臺北市", "台北市")) else f"臺北市 {value}".rstrip()


def public_pdf(value: object) -> bool:
    return isinstance(value, str) and is_public_announcement_pdf(value)
