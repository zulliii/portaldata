import re
from datetime import datetime


def validate_16_digits(value) -> bool:
    return bool(re.fullmatch(r"\d{16}", str(value or "").strip()))


def validate_nik_birth_date(nik: str, birth_date: str) -> bool:
    """Day may be 40 + actual day for women; compares digits 7-12 in DDMMYY."""
    nik = str(nik or "").strip()
    if not validate_16_digits(nik) or not birth_date:
        return False
    try:
        text = str(birth_date).strip()
        parsed = None
        for fmt in ("%d-%m-%Y", "%d/%m/%Y", "%Y-%m-%d"):
            try:
                parsed = datetime.strptime(text, fmt)
                break
            except ValueError:
                continue
        if parsed is None:
            return True
        day = parsed.day
        nik_day = int(nik[6:8])
        if nik_day >= 40:
            nik_day -= 40
        return nik_day == day and nik[8:10] == f"{parsed.month:02d}" and nik[10:12] == f"{parsed.year % 100:02d}"
    except (ValueError, IndexError):
        return False


def validate_row(row: dict) -> dict:
    errors = []
    nik = row.get("NIK", "")
    no_kk = row.get("No KK", "")
    if not validate_16_digits(nik):
        errors.append("NIK harus 16 digit")
    if no_kk and not validate_16_digits(no_kk):
        errors.append("No KK harus 16 digit")
    if nik and not validate_nik_birth_date(nik, row.get("Tanggal Lahir", "")):
        errors.append("Tanggal lahir tidak cocok dengan NIK")
    return {"valid": not errors, "errors": errors}
