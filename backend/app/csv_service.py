"""CSV parsing, column normalization, validation, and sample template generation."""

from __future__ import annotations

import csv
import io
from datetime import datetime
from typing import Any

HEADER_ALIASES: dict[str, list[str]] = {
    "tx_date": ["tx_date", "date", "transaction_date", "recorded_at"],
    "tx_type": ["tx_type", "type", "kind", "entry_type", "flow"],
    "category": ["category", "group", "account", "tag"],
    "amount": ["amount", "value", "total", "sum"],
    "description": ["description", "memo", "note", "notes", "details"],
    "status": ["status", "payment_status", "state"],
}

TYPE_MAP: dict[str, str] = {
    "revenue": "revenue",
    "income": "revenue",
    "inflow": "revenue",
    "credit": "revenue",
    "sales": "revenue",
    "expense": "expense",
    "cost": "expense",
    "outflow": "expense",
    "debit": "expense",
    "spend": "expense",
}

DATE_FORMATS = ("%Y-%m-%d", "%Y/%m/%d", "%d-%m-%Y", "%m/%d/%Y", "%d/%m/%Y")


def _normalize_date(raw: str) -> str:
    cleaned = raw.strip()
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(cleaned, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    raise ValueError(f"Unrecognized date '{raw}' (expected YYYY-MM-DD)")


def _normalize_amount(raw: str) -> float:
    cleaned = raw.strip().replace(",", "").replace("$", "").replace("€", "").replace("₹", "")
    try:
        value = float(cleaned)
    except ValueError as exc:
        raise ValueError(f"Invalid numeric amount '{raw}'") from exc
    if value <= 0:
        raise ValueError(f"Amount must be > 0 (got {value})")
    return round(value, 2)


def _resolve_columns(fieldnames: list[str] | None) -> dict[str, str]:
    if not fieldnames:
        raise ValueError("CSV file is empty or missing a header row.")
    lower_map = {col.strip().lower(): col for col in fieldnames if col is not None}
    resolved: dict[str, str] = {}
    for target, aliases in HEADER_ALIASES.items():
        for alias in aliases:
            if alias in lower_map:
                resolved[target] = lower_map[alias]
                break
    missing = [req for req in ("tx_date", "tx_type", "category", "amount") if req not in resolved]
    if missing:
        raise ValueError(
            "Missing required CSV column(s): "
            + ", ".join(missing)
            + ". Expected columns: date, type, category, amount (optional: description, status)."
        )
    return resolved


def parse_and_validate_csv(raw_bytes: bytes) -> dict[str, Any]:
    """Parse uploaded CSV bytes and classify rows into valid records vs row errors."""
    try:
        text = raw_bytes.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw_bytes.decode("latin-1")

    reader = csv.DictReader(io.StringIO(text))
    col_map = _resolve_columns(list(reader.fieldnames or []))

    valid_rows: list[dict[str, Any]] = []
    errors: list[dict[str, Any]] = []

    for row_num, raw_row in enumerate(reader, start=2):
        # Skip completely blank lines silently.
        if not any((v or "").strip() for v in raw_row.values()):
            continue
        try:
            tx_date = _normalize_date(raw_row.get(col_map["tx_date"], ""))
            raw_type = (raw_row.get(col_map["tx_type"], "") or "").strip().lower()
            if raw_type not in TYPE_MAP:
                raise ValueError(f"Invalid type '{raw_type}' (use revenue or expense)")
            tx_type = TYPE_MAP[raw_type]

            category = (raw_row.get(col_map["category"], "") or "").strip()
            if not category:
                raise ValueError("Category is blank")

            amount = _normalize_amount(raw_row.get(col_map["amount"], ""))
            description = (raw_row.get(col_map.get("description", ""), "") or "").strip()
            raw_status = (raw_row.get(col_map.get("status", ""), "") or "cleared").strip().lower() or "cleared"
            if raw_status not in {"cleared", "pending"}:
                raise ValueError(f"Invalid status '{raw_status}' (use cleared or pending)")

            valid_rows.append(
                {
                    "row": row_num,
                    "tx_date": tx_date,
                    "tx_type": tx_type,
                    "category": category[:64],
                    "amount": amount,
                    "description": description[:240],
                    "status": raw_status,
                }
            )
        except ValueError as err:
            errors.append({"row": row_num, "error": str(err), "raw": dict(raw_row)})

    return {
        "total_rows": len(valid_rows) + len(errors),
        "valid_count": len(valid_rows),
        "error_count": len(errors),
        "valid_rows": valid_rows,
        "errors": errors,
    }


SAMPLE_CSV_TEMPLATE = """date,type,category,amount,description,status
2026-10-03,revenue,SaaS Subscriptions,14500.00,Monthly recurring customer subscriptions,cleared
2026-10-15,revenue,Onboarding Services,3200.00,Setup fee (Net-30 invoice),pending
2026-10-01,expense,Payroll & Founders,12000.00,Core engineering and founder salaries,cleared
2026-10-06,expense,Cloud & Infrastructure,1850.00,AWS compute and managed database,cleared
2026-10-18,expense,Marketing & Growth,2400.00,Search ads and launch campaign,cleared
"""
