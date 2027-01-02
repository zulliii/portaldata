from __future__ import annotations

from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment
from openpyxl.utils import get_column_letter

from .mapper import COLUMNS


def generate_xlsx(rows: list[dict], output_path: Path) -> Path:
    wb = Workbook()
    ws = wb.active
    ws.title = "Data Kartu Keluarga"
    ws.append(COLUMNS)
    for cell in ws[1]:
        cell.font = Font(bold=True, color="FFFFFF")
        cell.fill = PatternFill("solid", fgColor="1E5631")
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = ws.dimensions

    for row in rows:
        ws.append([row.get(column, "") for column in COLUMNS])

    for index, column in enumerate(COLUMNS, start=1):
        max_len = max([len(str(column))] + [len(str(ws.cell(r, index).value or "")) for r in range(2, ws.max_row + 1)])
        ws.column_dimensions[get_column_letter(index)].width = min(max(max_len + 2, 12), 30)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    wb.save(output_path)
    return output_path


def format_tsv(rows: list[dict]) -> str:
    lines = ["\t".join(COLUMNS)]
    for row in rows:
        lines.append("\t".join(str(row.get(column, "")).replace("\t", " ").replace("\r", " ").replace("\n", " ") for column in COLUMNS))
    return "\n".join(lines)
