import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "scripts"))
from pdf_parser import records_from_pdf


class SyntheticPDFGolden(unittest.TestCase):
    def test_actual_pdf_unrecognized_row_is_quarantined(self):
        stream = b"BT /F1 12 Tf 50 700 Td (1 Synthetic 115.05.23 Unknown layout) Tj ET"
        objects = [
            b"<< /Type /Catalog /Pages 2 0 R >>",
            b"<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
            b"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
            b"<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
            b"<< /Length " + str(len(stream)).encode() + b" >>\nstream\n" + stream + b"\nendstream",
        ]
        payload = bytearray(b"%PDF-1.4\n")
        offsets = [0]
        for index, obj in enumerate(objects, 1):
            offsets.append(len(payload))
            payload.extend(f"{index} 0 obj\n".encode() + obj + b"\nendobj\n")
        start = len(payload)
        payload.extend(b"xref\n0 6\n0000000000 65535 f \n")
        for offset in offsets[1:]:
            payload.extend(f"{offset:010d} 00000 n \n".encode())
        payload.extend(f"trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{start}\n%%EOF\n".encode())
        with tempfile.TemporaryDirectory() as folder:
            path = Path(folder) / "fixture.pdf"
            path.write_bytes(payload)
            rows = records_from_pdf(str(path))
        self.assertEqual(len(rows), 1)
        self.assertEqual(rows[0].sequence_no, "1")
        self.assertEqual(rows[0].name, "Synthetic")
        self.assertTrue(rows[0].needs_review)
