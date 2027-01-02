from __future__ import annotations

import json
from typing import Any

from .config import Config

SYSTEM_PROMPT = (
    "Ekstrak data Kartu Keluarga Indonesia dari OCR menjadi JSON. "
    "Kembalikan JSON object dengan key: no_kk, kepala_keluarga, alamat, rt, rw, "
    "desa, kecamatan, kabupaten, provinsi, dan anggota (array). Setiap anggota "
    "memiliki nama, nik, jenis_kelamin, tempat_lahir, tanggal_lahir, agama, "
    "pendidikan, jenis_pekerjaan, status_perkawinan, status_hubungan, nama_ayah, "
    "nama_ibu, golongan_darah, kewarganegaraan. Jangan tambahkan markdown."
)


def _decode_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = text.strip("`")
        if text.lower().startswith("json"):
            text = text[4:].strip()
    start = text.find("{")
    end = text.rfind("}")
    if start >= 0 and end >= start:
        text = text[start:end + 1]
    return json.loads(text)


def extract_with_ai(ocr_text: str, provider: str | None = None) -> dict[str, Any]:
    provider = (provider or Config.AI_PROVIDER).lower()
    if provider == "gemini":
        import google.generativeai as genai
        if not Config.GEMINI_API_KEY:
            raise RuntimeError("GEMINI_API_KEY belum diatur")
        genai.configure(api_key=Config.GEMINI_API_KEY)
        model_name = Config.AI_MODEL or "gemini-1.5-flash"
        model = genai.GenerativeModel(model_name, system_instruction=SYSTEM_PROMPT)
        response = model.generate_content(f"TEKS OCR:\n{ocr_text}")
        return _decode_json(response.text)

    if provider == "claude":
        import anthropic
        if not Config.CLAUDE_API_KEY:
            raise RuntimeError("CLAUDE_API_KEY belum diatur")
        client = anthropic.Anthropic(api_key=Config.CLAUDE_API_KEY)
        message = client.messages.create(
            model=Config.AI_MODEL or "claude-3-5-sonnet-latest",
            max_tokens=4096,
            system=SYSTEM_PROMPT,
            messages=[{"role": "user", "content": ocr_text}],
        )
        return _decode_json(message.content[0].text)

    if provider in ("deepseek", "openai"):
        from openai import OpenAI
        api_key = Config.DEEPSEEK_API_KEY if provider == "deepseek" else Config.OPENAI_API_KEY
        if not api_key:
            raise RuntimeError(f"{provider.upper()} API key belum diatur")
        base_url = "https://api.deepseek.com" if provider == "deepseek" else Config.OPENAI_BASE_URL
        client = OpenAI(api_key=api_key, base_url=base_url)
        model = Config.AI_MODEL or ("deepseek-chat" if provider == "deepseek" else "gpt-4o-mini")
        response = client.chat.completions.create(
            model=model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": ocr_text},
            ],
            temperature=0,
            response_format={"type": "json_object"},
        )
        return _decode_json(response.choices[0].message.content)
    raise RuntimeError("AI provider tidak didukung")
