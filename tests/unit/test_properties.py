from pathlib import Path
import sys
import unittest
from hypothesis import given, settings, strategies as st

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT))
from scripts.publication_contract import valid_coordinates, valid_types, normalize_location
import math


# Stable executors allow mutmut to repeat the same properties without disabling health checks.
@settings(max_examples=200, derandomize=True)
@given(st.floats(), st.floats())
def _coordinate_refinement(lat, lng):
    expected = math.isfinite(lat) and math.isfinite(lng) and -90 <= lat <= 90 and -180 <= lng <= 180
    assert valid_coordinates(lat, lng) == expected


@settings(max_examples=200, derandomize=True)
@given(st.text(max_size=200))
def _normalization_idempotent(text):
    assert normalize_location(normalize_location(text)) == normalize_location(text)
    assert isinstance(valid_types(text), bool)


class PublicationProperties(unittest.TestCase):
    def test_coordinate_refinement(self):
        _coordinate_refinement()

    def test_normalization_idempotent(self):
        _normalization_idempotent()
