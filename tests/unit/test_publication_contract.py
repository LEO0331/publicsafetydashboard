import json
import math
import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT))

from scripts.publication_contract import normalize_location, public_pdf, valid_coordinates, valid_digest, valid_types
from pdf_parser import records_from_pdf
from unittest.mock import patch, MagicMock


class PublicationContracts(unittest.TestCase):
    def test_shared_fixtures(self):
        data = json.loads((ROOT / "contracts/publication-fixtures.json").read_text())
        for url, expected in data["urls"]:
            self.assertEqual(public_pdf(url), expected)
        for lat, lng, expected in data["coordinates"]:
            self.assertEqual(valid_coordinates(lat, lng), expected)
        for value, expected in data["types"]:
            self.assertEqual(valid_types(value), expected)
        for value, expected in data["locations"]:
            self.assertEqual(normalize_location(value), expected)
        self.assertTrue(valid_digest("a" * 64))
        self.assertFalse(valid_digest("A" * 64))
        self.assertFalse(valid_coordinates(math.inf, 0))

    def test_mixed_page_parser_preserves_text_fallback(self):
        table = MagicMock()
        table.extract_tables.return_value = [
            [
                ["序號", "姓名", "違規日", "違規條款", "違規地點", "違規事實"],
                ["1", "Synthetic", "115.05.23", "酒駕", "Synthetic Road", "酒駕第2次"],
            ]
        ]
        text = MagicMock()
        text.extract_tables.return_value = []
        text.extract_text.return_value = "2 Synthetic 115.05.24 Synthetic路 酒駕第2次"
        pdf = MagicMock()
        pdf.pages = [table, text]
        with patch("pdfplumber.open") as opened:
            opened.return_value.__enter__.return_value = pdf
            records = records_from_pdf("synthetic.pdf")
        self.assertEqual(len(records), 2)
        self.assertEqual([r.sequence_no for r in records], ["1", "2"])


if __name__ == "__main__":
    unittest.main()
