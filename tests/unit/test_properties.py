from pathlib import Path
import sys
import unittest
from hypothesis import given, settings, strategies as st

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT))
from scripts.publication_contract import valid_coordinates, valid_types, normalize_location
import math


class PublicationProperties(unittest.TestCase):
    @settings(max_examples=200, derandomize=True)
    @given(st.floats(), st.floats())
    def test_coordinate_refinement(self, lat, lng):
        expected = math.isfinite(lat) and math.isfinite(lng) and -90 <= lat <= 90 and -180 <= lng <= 180
        self.assertEqual(valid_coordinates(lat, lng), expected)

    @settings(max_examples=200, derandomize=True)
    @given(st.text(max_size=200))
    def test_normalization_idempotent(self, text):
        self.assertEqual(normalize_location(normalize_location(text)), normalize_location(text))
        self.assertIsInstance(valid_types(text), bool)
