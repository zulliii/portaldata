from __future__ import annotations

import base64
import uuid
from io import BytesIO
from pathlib import Path

from flask import (Flask, jsonify, redirect, render_template, request,
                   send_file, session, url_for)
from PIL import Image
from werkzeug.utils import secure_filename

from .config import Config
from .mapper import COLUMNS, map_record
from .ocr_local import extract_text, parse_kk_text
from .preprocess import preprocess_image
from .validator import validate_row
from .exporter import generate_xlsx, format_tsv
from .ai_providers import extract_with_ai


def create_app() -> Flask:
    app = Flask(
        __name__,
        template_folder=str(Config.BASE_DIR / "templates"),
        static_folder=str(Config.BASE_DIR / "static"),
    )
    app.config.from_object(Config)
    Config.UPLOAD_FOLDER.mkdir(parents=True, exist_ok=True)
    Config.EXPORT_FOLDER.mkdir(parents=True, exist_ok=True)
    app.secret_key = Config.SECRET_KEY

    def login_required(view):
        from functools import wraps
        @wraps(view)
        def wrapped(*args, **kwargs):
            if not session.get("operator"):
                return redirect(url_for("login"))
            return view(*args, **kwargs)
        return wrapped

    @app.route("/login", methods=["GET", "POST"])
    def login():
        error = ""
        if request.method == "POST":
            if (request.form.get("username") == Config.OPERATOR_USERNAME
                    and request.form.get("password") == Config.OPERATOR_PASSWORD):
                session["operator"] = request.form["username"]
                return redirect(url_for("index"))
            error = "Username atau password salah"
        return render_template("index.html", login=True, error=error)

    @app.route("/logout")
    def logout():
        session.clear()
        return redirect(url_for("login"))

    @app.route("/")
    @login_required
    def index():
        return render_template("index.html", login=False, columns=COLUMNS)

    def allowed_file(filename: str) -> bool:
        return "." in filename and filename.rsplit(".", 1)[1].lower() in Config.ALLOWED_EXTENSIONS

    @app.route("/api/process", methods=["POST"])
    @login_required
    def process_files():
        files = request.files.getlist("files")
        mode = request.form.get("mode", Config.OCR_MODE)
        provider = request.form.get("provider", Config.AI_PROVIDER)
        if not files:
            return jsonify({"error": "Tidak ada file unggahan"}), 400
        if len(files) > Config.MAX_KK_FILES:
            return jsonify({"error": f"Maksimal {Config.MAX_KK_FILES} KK"}), 400

        previews = []
        all_rows = []
        sources = []
        next_index = 1
        for upload in files:
            if not upload or not allowed_file(upload.filename):
                return jsonify({"error": f"Format file tidak didukung: {upload.filename}"}), 400
            original = upload.read()
            filename = f"{uuid.uuid4().hex}_{secure_filename(upload.filename)}"
            upload_path = Config.UPLOAD_FOLDER / filename
            upload_path.write_bytes(original)
            processed = preprocess_image(original)

            preview_path = Config.UPLOAD_FOLDER / f"preview_{filename.rsplit('.', 1)[0]}.jpg"
            ok, encoded = __import__("cv2").imencode(".jpg", processed)
            if ok:
                preview_path.write_bytes(encoded.tobytes())

            pil_preview = Image.open(BytesIO(original)).convert("RGB")
            pil_preview.thumbnail((1000, 1000))
            buffer = BytesIO()
            pil_preview.save(buffer, format="JPEG", quality=82)
            previews.append(base64.b64encode(buffer.getvalue()).decode("ascii"))

            if mode == "ai":
                from .ocr_local import extract_text
                text = extract_text(processed)
                ai_data = extract_with_ai(text, provider)
                no_kk = str(ai_data.get("no_kk", "")).replace(" ", "")
                common = {key: ai_data.get(key, "") for key in
                          ("alamat", "rt", "rw", "dusun", "desa", "kelurahan",
                           "kecamatan", "kabupaten", "kabupaten_kota", "provinsi",
                           "kode_pos", "kepala_keluarga")}
                common["no_kk"] = no_kk
                members = ai_data.get("anggota", []) or ai_data.get("members", [])
                if not members:
                    members = [ai_data]
                for member in members:
                    raw = {**common, **member}
                    all_rows.append(map_record(raw, next_index, no_kk))
                    next_index += 1
                sources.append({"filename": upload.filename, "mode": "ai", "text": text[:500]})
            else:
                text = extract_text(processed)
                parsed = parse_kk_text(text)
                no_kk = parse_kk_text(text)[0].get("no_kk", "") if parsed else ""
                if not parsed:
                    parsed = [{"nama": "(Perlu koreksi manual)", "no_kk": no_kk, "nik": ""}]
                for member in parsed:
                    all_rows.append(map_record(member, next_index, no_kk))
                    next_index += 1
                sources.append({"filename": upload.filename, "mode": "local", "text": text[:500]})

        validation = []
        for row in all_rows:
            result = validate_row(row)
            validation.append(result)
        return jsonify({
            "columns": COLUMNS,
            "rows": all_rows,
            "previews": previews,
            "validation": validation,
            "sources": sources,
        })

    @app.route("/api/export", methods=["POST"])
    @login_required
    def export():
        payload = request.get_json(silent=True) or {}
        rows = payload.get("rows", [])
        format_name = payload.get("format", "xlsx")
        if format_name == "tsv":
            return jsonify({"tsv": format_tsv(rows)})
        for index, row in enumerate(rows, start=1):
            row["No"] = index
        filename = f"KK_export_{uuid.uuid4().hex[:8]}.xlsx"
        path = generate_xlsx(rows, Config.EXPORT_FOLDER / filename)
        return send_file(path, as_attachment=True, download_name=filename)

    @app.route("/api/validate", methods=["POST"])
    @login_required
    def validate():
        payload = request.get_json(silent=True) or {}
        rows = payload.get("rows", [])
        return jsonify({"validation": [validate_row(row) for row in rows]})

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
