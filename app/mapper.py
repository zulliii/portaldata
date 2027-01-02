from __future__ import annotations

import re
from datetime import datetime

COLUMNS = [
    "No", "Nama Lengkap", "NIK", "No KK", "Jenis Kelamin", "Tempat Lahir",
    "Tanggal Lahir", "Umur", "Status Perkawinan", "Agama", "Pendidikan",
    "Jenis Pekerjaan", "Golongan Darah", "Status Hubungan Dalam Keluarga",
    "Nama Ayah", "Nama Ibu", "Nama Kepala Keluarga", "Alamat", "RT", "RW",
    "Dusun", "Desa/Kelurahan", "Kecamatan", "Kabupaten/Kota", "Provinsi",
    "Kode Pos", "Kewarganegaraan", "Akta Lahir", "Tanggal Akta Lahir",
    "Akta Perkawinan", "Tanggal Akta Perkawinan", "Akta Perceraian",
    "Tanggal Akta Perceraian", "Waktu Pindah", "Waktu Datang", "Disabilitas",
    "Cara KB", "Akseptor KB", "Penderita Penyakit", "Asuransi",
    "Jenis Asuransi", "Nomor Asuransi", "Wali 1", "NIK Wali 1",
    "Wali 2", "NIK Wali 2", "Hubungan Wali", "Tanggal Pernikahan",
    "Tanggal Perceraian", "Catatan", "Status Data", "Nomor Urut",
    "Tanggal Ekspor", "Petugas",
]

MONTHS = {
    "januari": "01", "februari": "02", "maret": "03", "april": "04",
    "mei": "05", "juni": "06", "juli": "07", "agustus": "08",
    "september": "09", "oktober": "10", "november": "11", "desember": "12",
}


def _digits(value) -> str:
    return re.sub(r"\D", "", str(value or ""))


def format_indonesian_date(value: str) -> str:
    if not value:
        return ""
    value = str(value).strip()
    match = re.search(r"(\d{1,2})[-/](\d{1,2})[-/](\d{4})", value)
    if match:
        day, month, year = match.groups()
        return f"{int(day):02d}-{month}-{year}"
    match = re.search(r"(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})", value)
    if match:
        day, month, year = match.groups()
        month_num = MONTHS.get(month.lower())
        if month_num:
            return f"{int(day):02d}-{month_num}-{year}"
    match = re.search(r"(\d{4})[-/](\d{1,2})[-/](\d{1,2})", value)
    if match:
        year, month, day = match.groups()
        return f"{int(day):02d}-{int(month):02d}-{year}"
    return value


def normalize_gender(value: str) -> str:
    v = str(value or "").upper()
    if v.startswith("L") or "LAKI" in v:
        return "LAKI-LAKI"
    if v.startswith("P") or "PEREMPUAN" in v:
        return "PEREMPUAN"
    return ""


def normalize_religion(value: str) -> str:
    aliases = {"ISLAM": "ISLAM", "KRISTEN": "KRISTEN", "KATOLIK": "KATOLIK",
               "HINDU": "HINDU", "BUDHA": "BUDHA", "BUDDHA": "BUDHA",
               "KHONGHUCU": "KHONGHUCU"}
    v = str(value or "").upper().strip()
    return aliases.get(v, v)


def empty_row(index: int = 1) -> dict:
    row = {column: "" for column in COLUMNS}
    row["No"] = index
    row["Tanggal Ekspor"] = datetime.now().strftime("%d-%m-%Y")
    return row


def map_record(raw: dict, index: int = 1, no_kk: str = "") -> dict:
    """Map OCR/AI output to the 54-column portal format."""
    row = empty_row(index)
    if not isinstance(raw, dict):
        raw = {}

    def pick(*keys):
        for key in keys:
            value = raw.get(key)
            if value not in (None, ""):
                return value
        return ""

    row["Nama Lengkap"] = str(pick("nama", "nama_lengkap", "name")).strip()
    row["NIK"] = _digits(pick("nik", "NIK"))
    row["No KK"] = _digits(pick("no_kk", "nomor_kk", "kk")) or _digits(no_kk)
    row["Jenis Kelamin"] = normalize_gender(pick("jenis_kelamin", "gender"))
    row["Tempat Lahir"] = str(pick("tempat_lahir", "place_of_birth")).strip()
    row["Tanggal Lahir"] = format_indonesian_date(pick("tanggal_lahir", "date_of_birth"))
    row["Umur"] = str(pick("umur", "age") or "").strip()
    row["Status Perkawinan"] = str(pick("status_perkawinan", "marital_status")).strip()
    row["Agama"] = normalize_religion(pick("agama", "religion"))
    row["Pendidikan"] = str(pick("pendidikan", "education")).strip()
    row["Jenis Pekerjaan"] = str(pick("pekerjaan", "jenis_pekerjaan", "occupation")).strip()
    row["Golongan Darah"] = str(pick("golongan_darah", "blood_type")).strip() or "TIDAK TAHU"
    row["Status Hubungan Dalam Keluarga"] = str(
        pick("status_hubungan", "status_hubungan_dalam_keluarga", "relationship")
    ).strip()
    row["Nama Ayah"] = str(pick("nama_ayah", "father_name")).strip()
    row["Nama Ibu"] = str(pick("nama_ibu", "mother_name")).strip()
    row["Nama Kepala Keluarga"] = str(pick("nama_kk", "kepala_keluarga", "head_of_household")).strip()
    row["Alamat"] = str(pick("alamat", "address")).strip()
    row["RT"] = str(pick("rt")).strip()
    row["RW"] = str(pick("rw")).strip()
    row["Dusun"] = str(pick("dusun")).strip()
    row["Desa/Kelurahan"] = str(pick("desa", "kelurahan", "desa_kelurahan")).strip()
    row["Kecamatan"] = str(pick("kecamatan")).strip()
    row["Kabupaten/Kota"] = str(pick("kabupaten", "kabupaten_kota", "kota")).strip()
    row["Provinsi"] = str(pick("provinsi")).strip()
    row["Kode Pos"] = str(pick("kode_pos", "postal_code")).strip()
    row["Kewarganegaraan"] = str(pick("kewarganegaraan", "citizenship")).strip() or "WNI"

    for output_key, source_keys in {
        "Akta Lahir": ("akta_lahir",),
        "Tanggal Akta Lahir": ("tanggal_akta_lahir",),
        "Akta Perkawinan": ("akta_perkawinan",),
        "Tanggal Akta Perkawinan": ("tanggal_akta_perkawinan",),
        "Akta Perceraian": ("akta_perceraian",),
        "Tanggal Akta Perceraian": ("tanggal_akta_perceraian",),
        "Waktu Pindah": ("tanggal_pindah", "waktu_pindah"),
        "Waktu Datang": ("tanggal_datang", "waktu_datang"),
        "Disabilitas": ("disabilitas", "disability"),
        "Cara KB": ("cara_kb",),
        "Akseptor KB": ("akseptor_kb",),
        "Penderita Penyakit": ("penderita_penyakit", "penyakit"),
        "Asuransi": ("asuransi",),
        "Jenis Asuransi": ("jenis_asuransi",),
        "Nomor Asuransi": ("nomor_asuransi",),
        "Wali 1": ("wali_1",),
        "NIK Wali 1": ("nik_wali_1",),
        "Wali 2": ("wali_2",),
        "NIK Wali 2": ("nik_wali_2",),
        "Hubungan Wali": ("hubungan_wali",),
        "Tanggal Pernikahan": ("tanggal_pernikahan",),
        "Tanggal Perceraian": ("tanggal_perceraian",),
        "Catatan": ("catatan",),
    }.items():
        value = pick(*source_keys)
        row[output_key] = format_indonesian_date(value) if "Tanggal" in output_key or "Waktu" in output_key else str(value).strip()

    row["Status Data"] = str(pick("status_data", "status")).strip() or "AKTIF"
    row["Nomor Urut"] = str(pick("nomor_urut", "urut") or index)
    row["Petugas"] = str(pick("petugas", "operator")).strip()
    return row
