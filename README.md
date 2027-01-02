# Portal Data KK

Aplikasi Flask untuk ekstraksi data Kartu Keluarga (maksimal 3 foto) menggunakan OCR lokal atau provider AI, penyuntingan data, validasi NIK, dan ekspor XLSX/TSV.

## Menjalankan

```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
python run.py
```

Buka `http://localhost:5000`. Atur kredensial operator dan API key di `.env`. File `.env` hanya untuk lokal dan tidak boleh di-commit.
