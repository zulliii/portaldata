from __future__ import annotations

import re
from .mapper import format_indonesian_date

try:
    from rapidocr_onnxruntime import RapidOCR
    _OCR = RapidOCR()
except Exception:
    _OCR = None


def extract_text(image) -> str:
    if _OCR is None:
        raise RuntimeError("RapidOCR belum terpasang")
    result, _ = _OCR(image)
    if not result:
        return ""
    lines = sorted(result, key=lambda item: (item[0][0][1], item[0][0][0]))
    return "\n".join(str(item[1]) for item in lines)


def extract_no_kk(text: str) -> str:
    match = re.search(r"(?<!\d)(\d{16})(?!\d)", text)
    if not match:
        return ""
    return match.group(1)


def parse_kk_text(text: str) -> list[dict]:
    """Parse the common KK/Family Card layout into member records."""
    lines = [re.sub(r"\s+", " ", line).strip() for line in text.splitlines() if line.strip()]
    no_kk = extract_no_kk(text)
    records = []
    for line in lines:
        nik_match = re.search(r"(?<!\d)(\d{16})(?!\d)", line)
        if not nik_match:
            continue
        nik = nik_match.group(1)
        after_nik = line[line.find(nik) + 16:].strip(" |")
        fields = [p.strip() for p in re.split(r"\s{2,}|\s+\|\s+", after_nik) if p.strip()]
        record = {"nik": nik, "no_kk": no_kk}
        if fields:
            record["nama"] = fields[0]
        if len(fields) > 1:
            record["jenis_kelamin"] = fields[1]
        if len(fields) > 2:
            record["tempat_lahir"] = fields[2]
        if len(fields) > 3:
            record["tanggal_lahir"] = format_indonesian_date(fields[3])
        if len(fields) > 4:
            record["agama"] = fields[4]
        if len(fields) > 5:
            record["status_perkawinan"] = fields[5]
        if len(fields) > 6:
            record["status_hubungan"] = fields[6]
        if len(fields) > 7:
            record["pendidikan"] = fields[7]
        if len(fields) > 8:
            record["pekerjaan"] = fields[8]
        records.append(record)
    return records
