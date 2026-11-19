"""FastAPI entrypoint for the InsightIQ Financial Intelligence platform.

Supports multi-tenant authentication, workspace isolation, deterministic analytics,
and dual-platform (web and mobile) client consumers.
"""

from __future__ import annotations

from contextlib import asynccontextmanager
from datetime import datetime, timezone
from typing import Optional

from fastapi import Depends, FastAPI, File, Header, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import PlainTextResponse

from .ai_hook import answer_grounded_question, get_ai_status
from .auth import create_access_token, decode_access_token, hash_password, verify_password
from .csv_service import SAMPLE_CSV_TEMPLATE, parse_and_validate_csv
from .db import (
    clear_workspace_transactions,
    create_additional_workspace,
    create_user_with_workspace,
    get_connection,
    get_user_by_email,
    get_user_by_id,
    get_workspace_for_user,
    init_db,
    list_user_workspaces,
    log_audit_event,
    reset_and_seed_demo,
)
from .finance_engine import compute_dashboard_analytics, render_markdown_report
from .models import (
    InsightQuestion,
    TokenResponse,
    TransactionCreate,
    UserLogin,
    UserProfile,
    UserRegister,
    WorkspaceCreate,
    WorkspaceResponse,
    WorkspaceUpdate,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db(seed_demo_if_empty=True)
    yield


app = FastAPI(
    title="InsightIQ Multi-Tenant API",
    version="2.0.0",
    description="Multi-Tenant Financial Intelligence and Decision-Support Platform for SaaS Startups",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


# --- Multi-Tenant Authentication & Context Dependencies ---

async def get_current_user_optional(authorization: Optional[str] = Header(None)) -> Optional[dict]:
    """Extract authenticated user if Authorization Bearer header is present."""
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ", 1)[1].strip()
    payload = decode_access_token(token)
    if not payload or "sub" not in payload:
        return None
    user_row = get_user_by_email(payload["sub"])
    return dict(user_row) if user_row else None


async def get_current_user_required(authorization: Optional[str] = Header(None)) -> dict:
    """Enforce valid JWT Bearer authentication."""
    user = await get_current_user_optional(authorization)
    if user is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Provide a valid Bearer token.",
            headers={"WWW-Authenticate": "Bearer"},
        )
    return user


async def get_active_workspace(
    x_workspace_id: Optional[int] = Header(None, alias="X-Workspace-Id"),
    user: dict = Depends(get_current_user_required),
) -> dict:
    """Resolve and verify user access to the active startup workspace."""
    if x_workspace_id is not None:
        ws = get_workspace_for_user(x_workspace_id, user["id"])
        if ws is None:
            raise HTTPException(status_code=403, detail="Access denied to requested workspace.")
        return ws

    workspaces = list_user_workspaces(user["id"])
    if not workspaces:
        # Create fallback workspace if user has none
        ws = create_additional_workspace(user["id"], f"{user['full_name']}'s Startup")
        return ws
    return workspaces[0]


def _load_workspace_and_transactions(workspace_id: int) -> tuple[dict, list[dict]]:
    with get_connection() as conn:
        ws_row = conn.execute("SELECT * FROM workspaces WHERE id = ?", (workspace_id,)).fetchone()
        if ws_row is None:
            raise HTTPException(status_code=404, detail=f"Workspace {workspace_id} not found.")
        tx_rows = conn.execute(
            "SELECT * FROM transactions WHERE workspace_id = ? ORDER BY tx_date ASC, id ASC",
            (workspace_id,),
        ).fetchall()
    return dict(ws_row), [dict(r) for r in tx_rows]


# =====================================================================
# 1. Health & Meta
# =====================================================================

@app.get("/api/health")
def health_check() -> dict:
    return {
        "status": "ok",
        "service": "insightiq-api",
        "version": "2.0.0",
        "multi_tenant": True,
        "ai": get_ai_status(),
    }


# =====================================================================
# 2. Authentication & User Account Endpoints (/api/v1/auth)
# =====================================================================

@app.post("/api/v1/auth/register", response_model=TokenResponse, status_code=201)
def register_user(payload: UserRegister) -> dict:
    existing = get_user_by_email(payload.email)
    if existing is not None:
        raise HTTPException(status_code=400, detail="An account with this email already exists.")

    pwd_hash = hash_password(payload.password)
    startup_name = payload.startup_name.strip() if payload.startup_name else f"{payload.full_name}'s Startup"
    currency = payload.currency.strip().upper() if payload.currency else "USD"
    starting_cash = payload.starting_cash if payload.starting_cash is not None else 0.0

    user_id, workspace_id = create_user_with_workspace(
        email=payload.email,
        password_hash=pwd_hash,
        full_name=payload.full_name,
        startup_name=startup_name,
        currency=currency,
        starting_cash=starting_cash,
    )

    log_audit_event(workspace_id, user_id, "USER_REGISTERED", "users", user_id, f"Registered {payload.email}")

    token = create_access_token({"sub": payload.email, "user_id": user_id})
    user_row = dict(get_user_by_id(user_id))
    ws_row = get_workspace_for_user(workspace_id, user_id)

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user_row["id"],
            "email": user_row["email"],
            "full_name": user_row["full_name"],
            "created_at": user_row["created_at"],
        },
        "active_workspace": ws_row,
    }


@app.post("/api/v1/auth/login", response_model=TokenResponse)
def login_user(payload: UserLogin) -> dict:
    user_row = get_user_by_email(payload.email)
    if user_row is None or not verify_password(payload.password, user_row["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password.")

    user_dict = dict(user_row)
    if not user_dict.get("is_active", 1):
        raise HTTPException(status_code=403, detail="Account is disabled.")

    workspaces = list_user_workspaces(user_dict["id"])
    if not workspaces:
        active_ws = create_additional_workspace(user_dict["id"], f"{user_dict['full_name']}'s Startup")
    else:
        active_ws = workspaces[0]

    token = create_access_token({"sub": user_dict["email"], "user_id": user_dict["id"]})
    log_audit_event(active_ws["id"], user_dict["id"], "USER_LOGIN", "users", user_dict["id"], "User logged in")

    return {
        "access_token": token,
        "token_type": "bearer",
        "user": {
            "id": user_dict["id"],
            "email": user_dict["email"],
            "full_name": user_dict["full_name"],
            "created_at": user_dict["created_at"],
        },
        "active_workspace": active_ws,
    }


@app.get("/api/v1/auth/me")
def get_current_user_profile(user: dict = Depends(get_current_user_required)) -> dict:
    workspaces = list_user_workspaces(user["id"])
    return {
        "user": {
            "id": user["id"],
            "email": user["email"],
            "full_name": user["full_name"],
            "created_at": user["created_at"],
        },
        "workspaces": workspaces,
    }


# =====================================================================
# 3. Workspaces Management Endpoints (/api/v1/workspaces)
# =====================================================================

@app.get("/api/v1/workspaces")
def list_workspaces(user: dict = Depends(get_current_user_required)) -> list[dict]:
    return list_user_workspaces(user["id"])


@app.post("/api/v1/workspaces", response_model=WorkspaceResponse, status_code=201)
def create_workspace(payload: WorkspaceCreate, user: dict = Depends(get_current_user_required)) -> dict:
    ws = create_additional_workspace(
        user_id=user["id"],
        name=payload.name,
        currency=payload.currency.upper(),
        starting_cash=payload.starting_cash,
    )
    log_audit_event(ws["id"], user["id"], "WORKSPACE_CREATED", "workspaces", ws["id"], f"Created workspace {payload.name}")
    return ws


@app.get("/api/v1/workspaces/{ws_id}")
def get_workspace_details(ws_id: int, user: dict = Depends(get_current_user_required)) -> dict:
    ws = get_workspace_for_user(ws_id, user["id"])
    if ws is None:
        raise HTTPException(status_code=403, detail="Access denied to requested workspace.")
    with get_connection() as conn:
        tx_count = conn.execute("SELECT COUNT(*) FROM transactions WHERE workspace_id = ?", (ws_id,)).fetchone()[0]
        recent_imports = [
            dict(r)
            for r in conn.execute(
                "SELECT * FROM csv_imports WHERE workspace_id = ? ORDER BY id DESC LIMIT 10",
                (ws_id,),
            ).fetchall()
        ]
    ws["transaction_count"] = tx_count
    ws["recent_imports"] = recent_imports
    return ws


@app.patch("/api/v1/workspaces/{ws_id}")
def update_workspace_details(
    ws_id: int,
    payload: WorkspaceUpdate,
    user: dict = Depends(get_current_user_required),
) -> dict:
    ws = get_workspace_for_user(ws_id, user["id"])
    if ws is None:
        raise HTTPException(status_code=403, detail="Access denied to requested workspace.")
    if ws["role"] not in {"owner", "admin"}:
        raise HTTPException(status_code=403, detail="Only owners and admins can update workspace settings.")

    updates: list[str] = []
    params: list = []
    if payload.name is not None:
        updates.append("name = ?")
        params.append(payload.name.strip())
    if payload.currency is not None:
        updates.append("currency = ?")
        params.append(payload.currency.strip().upper())
    if payload.starting_cash is not None:
        updates.append("starting_cash = ?")
        params.append(round(payload.starting_cash, 2))

    if updates:
        updates.append("updated_at = ?")
        params.append(_now_iso())
        params.append(ws_id)
        with get_connection() as conn:
            conn.execute(f"UPDATE workspaces SET {', '.join(updates)} WHERE id = ?", params)
        log_audit_event(ws_id, user["id"], "WORKSPACE_UPDATED", "workspaces", ws_id, "Settings updated")

    return get_workspace_details(ws_id, user)


# =====================================================================
# 4. Multi-Tenant Financial Analytics & Ledger Endpoints (/api/v1/...)
# =====================================================================

def _clean_param(val: Any) -> Optional[str]:
    return val if isinstance(val, str) else None


@app.get("/api/v1/analytics/dashboard")
def get_v1_dashboard(
    month: Optional[str] = Query(default=None, pattern=r"^\d{4}-\d{2}$"),
    ws: dict = Depends(get_active_workspace),
) -> dict:
    month_val = _clean_param(month)
    workspace, transactions = _load_workspace_and_transactions(ws["id"])
    return compute_dashboard_analytics(workspace=workspace, transactions=transactions, focus_month=month_val)


@app.get("/api/v1/analytics/pnl")
def get_v1_pnl(ws: dict = Depends(get_active_workspace)) -> dict:
    workspace, transactions = _load_workspace_and_transactions(ws["id"])
    analytics = compute_dashboard_analytics(workspace=workspace, transactions=transactions)
    return {
        "workspace": analytics["workspace"],
        "monthly_series": analytics["monthly_series"],
        "expense_breakdown": analytics["expense_breakdown"],
        "revenue_breakdown": analytics["revenue_breakdown"],
    }


@app.get("/api/v1/transactions")
def list_v1_transactions(
    month: Optional[str] = Query(default=None, pattern=r"^\d{4}-\d{2}$"),
    tx_type: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
    ws: dict = Depends(get_active_workspace),
) -> dict:
    month_val = _clean_param(month)
    tx_type_val = _clean_param(tx_type)
    category_val = _clean_param(category)
    search_val = _clean_param(search)

    clauses = ["workspace_id = ?"]
    params: list = [ws["id"]]
    if month_val:
        clauses.append("tx_date LIKE ?")
        params.append(f"{month_val}-%")
    if tx_type_val in {"revenue", "expense"}:
        clauses.append("tx_type = ?")
        params.append(tx_type_val)
    if category_val:
        clauses.append("category = ?")
        params.append(category_val)
    if search_val:
        clauses.append("(category LIKE ? OR description LIKE ?)")
        like = f"%{search_val.strip()}%"
        params.extend([like, like])

    sql = f"SELECT * FROM transactions WHERE {' AND '.join(clauses)} ORDER BY tx_date DESC, id DESC"
    with get_connection() as conn:
        rows = [dict(r) for r in conn.execute(sql, params).fetchall()]
        cats = [
            r[0]
            for r in conn.execute(
                "SELECT DISTINCT category FROM transactions WHERE workspace_id = ? ORDER BY category ASC",
                (ws["id"],),
            ).fetchall()
        ]
    return {"count": len(rows), "categories": cats, "transactions": rows}


@app.post("/api/v1/transactions", status_code=201)
def create_v1_transaction(
    payload: TransactionCreate,
    ws: dict = Depends(get_active_workspace),
    user: dict = Depends(get_current_user_required),
) -> dict:
    now = _now_iso()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO transactions (workspace_id, tx_date, tx_type, category, amount, description, status, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                ws["id"],
                payload.tx_date,
                payload.tx_type,
                payload.category,
                round(payload.amount, 2),
                payload.description,
                payload.status,
                now,
            ),
        )
        tx_id = cur.lastrowid
        row = dict(conn.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,)).fetchone())

    log_audit_event(ws["id"], user["id"], "TX_CREATED", "transactions", tx_id, f"{payload.tx_type} {payload.amount}")
    return row


@app.put("/api/v1/transactions/{tx_id}")
def update_v1_transaction(
    tx_id: int,
    payload: TransactionCreate,
    ws: dict = Depends(get_active_workspace),
    user: dict = Depends(get_current_user_required),
) -> dict:
    with get_connection() as conn:
        existing = conn.execute(
            "SELECT id FROM transactions WHERE id = ? AND workspace_id = ?",
            (tx_id, ws["id"]),
        ).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Transaction not found in active workspace.")
        conn.execute(
            """
            UPDATE transactions
            SET tx_date = ?, tx_type = ?, category = ?, amount = ?, description = ?, status = ?
            WHERE id = ? AND workspace_id = ?
            """,
            (
                payload.tx_date,
                payload.tx_type,
                payload.category,
                round(payload.amount, 2),
                payload.description,
                payload.status,
                tx_id,
                ws["id"],
            ),
        )
        row = dict(conn.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,)).fetchone())

    log_audit_event(ws["id"], user["id"], "TX_UPDATED", "transactions", tx_id, f"Updated tx {tx_id}")
    return row


@app.delete("/api/v1/transactions/{tx_id}")
def delete_v1_transaction(
    tx_id: int,
    ws: dict = Depends(get_active_workspace),
    user: dict = Depends(get_current_user_required),
) -> dict:
    with get_connection() as conn:
        cur = conn.execute(
            "DELETE FROM transactions WHERE id = ? AND workspace_id = ?",
            (tx_id, ws["id"]),
        )
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Transaction not found in active workspace.")
    log_audit_event(ws["id"], user["id"], "TX_DELETED", "transactions", tx_id, f"Deleted tx {tx_id}")
    return {"deleted": tx_id}


@app.post("/api/v1/csv/preview")
async def preview_v1_csv(file: UploadFile = File(...), _ws: dict = Depends(get_active_workspace)) -> dict:
    raw = await file.read()
    return preview_csv_bytes(raw, file.filename or "upload.csv")


@app.post("/api/v1/csv/import")
async def import_v1_csv(
    file: UploadFile = File(...),
    ws: dict = Depends(get_active_workspace),
    user: dict = Depends(get_current_user_required),
) -> dict:
    raw = await file.read()
    res = import_csv_bytes(raw, file.filename or "upload.csv", workspace_id=ws["id"])
    log_audit_event(ws["id"], user["id"], "CSV_IMPORTED", "csv_imports", res.get("import_id"), f"Imported {res['imported_rows']} rows")
    return res


@app.post("/api/v1/insights/ask")
def ask_v1_insights(payload: InsightQuestion, ws: dict = Depends(get_active_workspace)) -> dict:
    workspace, transactions = _load_workspace_and_transactions(ws["id"])
    analytics = compute_dashboard_analytics(workspace=workspace, transactions=transactions, focus_month=payload.month)
    return answer_grounded_question(payload.question, analytics)


@app.get("/api/v1/analytics/report/export")
def export_v1_monthly_report(
    month: Optional[str] = Query(default=None, pattern=r"^\d{4}-\d{2}$"),
    ws: dict = Depends(get_active_workspace),
) -> PlainTextResponse:
    workspace, transactions = _load_workspace_and_transactions(ws["id"])
    analytics = compute_dashboard_analytics(workspace=workspace, transactions=transactions, focus_month=month)
    content = render_markdown_report(analytics)
    filename = f"insightiq_report_{analytics['focus_month'] or 'all'}.md"
    return PlainTextResponse(
        content=content,
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


@app.post("/api/v1/workspace/seed-demo")
def seed_v1_demo(ws: dict = Depends(get_active_workspace), user: dict = Depends(get_current_user_required)) -> dict:
    inserted = reset_and_seed_demo(workspace_id=ws["id"])
    log_audit_event(ws["id"], user["id"], "WORKSPACE_SEEDED", "workspaces", ws["id"], f"Seeded {inserted} demo transactions")
    return {"message": "Loaded 8-month pre-seed SaaS demo dataset.", "inserted": inserted}


@app.post("/api/v1/workspace/reset")
def reset_v1_workspace(ws: dict = Depends(get_active_workspace), user: dict = Depends(get_current_user_required)) -> dict:
    clear_workspace_transactions(workspace_id=ws["id"])
    log_audit_event(ws["id"], user["id"], "WORKSPACE_RESET", "workspaces", ws["id"], "Transactions cleared")
    return {"message": "Workspace transactions cleared."}


# =====================================================================
# 5. Core CSV Processing Helpers
# =====================================================================

def preview_csv_bytes(raw: bytes, filename: str = "upload.csv") -> dict:
    """Validate raw CSV bytes and return preview summary and row errors."""
    try:
        parsed = parse_and_validate_csv(raw)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return {"filename": filename, **parsed}


def import_csv_bytes(raw: bytes, filename: str = "upload.csv", workspace_id: int = 1) -> dict:
    """Validate and persist valid CSV rows in SQLite for the target workspace."""
    parsed = preview_csv_bytes(raw, filename)
    if parsed["valid_count"] == 0:
        raise HTTPException(
            status_code=400,
            detail="No valid rows found in CSV. Fix the validation errors before importing.",
        )

    now = _now_iso()
    with get_connection() as conn:
        imp = conn.execute(
            """
            INSERT INTO csv_imports (workspace_id, filename, imported_rows, skipped_rows, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (workspace_id, filename, parsed["valid_count"], parsed["error_count"], now),
        )
        import_id = imp.lastrowid
        conn.executemany(
            """
            INSERT INTO transactions
            (workspace_id, tx_date, tx_type, category, amount, description, status, import_id, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            [
                (
                    workspace_id,
                    r["tx_date"],
                    r["tx_type"],
                    r["category"],
                    r["amount"],
                    r["description"],
                    r["status"],
                    import_id,
                    now,
                )
                for r in parsed["valid_rows"]
            ],
        )

    return {
        "filename": filename,
        "import_id": import_id,
        "imported_rows": parsed["valid_count"],
        "skipped_rows": parsed["error_count"],
        "errors": parsed["errors"],
    }


# =====================================================================
# 6. Legacy / Backward-Compatible Unversioned Routes (/api/...)
# =====================================================================

@app.get("/api/workspace")
def get_legacy_workspace() -> dict:
    with get_connection() as conn:
        ws_row = conn.execute("SELECT * FROM workspaces WHERE id = 1").fetchone()
        if ws_row is None:
            init_db(seed_demo_if_empty=True)
            ws_row = conn.execute("SELECT * FROM workspaces WHERE id = 1").fetchone()
        ws = dict(ws_row)
        tx_count = conn.execute("SELECT COUNT(*) FROM transactions WHERE workspace_id = 1").fetchone()[0]
        imports = [
            dict(r)
            for r in conn.execute(
                "SELECT * FROM csv_imports WHERE workspace_id = 1 ORDER BY id DESC LIMIT 10"
            ).fetchall()
        ]
    ws["transaction_count"] = tx_count
    ws["recent_imports"] = imports
    return ws


@app.patch("/api/workspace")
def update_legacy_workspace(payload: WorkspaceUpdate) -> dict:
    updates: list[str] = []
    params: list = []
    if payload.name is not None:
        updates.append("name = ?")
        params.append(payload.name.strip())
    if payload.currency is not None:
        updates.append("currency = ?")
        params.append(payload.currency.strip().upper())
    if payload.starting_cash is not None:
        updates.append("starting_cash = ?")
        params.append(round(payload.starting_cash, 2))

    if updates:
        updates.append("updated_at = ?")
        params.append(_now_iso())
        params.append(1)
        with get_connection() as conn:
            conn.execute(f"UPDATE workspaces SET {', '.join(updates)} WHERE id = ?", params)
    return get_legacy_workspace()


@app.post("/api/workspace/seed-demo")
def seed_legacy_demo() -> dict:
    inserted = reset_and_seed_demo(workspace_id=1)
    return {"message": "Loaded 8-month pre-seed SaaS demo dataset.", "inserted": inserted}


@app.post("/api/workspace/reset")
def reset_legacy_workspace() -> dict:
    clear_workspace_transactions(workspace_id=1)
    return {"message": "Workspace transactions cleared."}


@app.get("/api/transactions")
def list_legacy_transactions(
    month: Optional[str] = Query(default=None, pattern=r"^\d{4}-\d{2}$"),
    tx_type: Optional[str] = Query(default=None),
    category: Optional[str] = Query(default=None),
    search: Optional[str] = Query(default=None),
) -> dict:
    clauses = ["workspace_id = 1"]
    params: list = []
    if month:
        clauses.append("tx_date LIKE ?")
        params.append(f"{month}-%")
    if tx_type in {"revenue", "expense"}:
        clauses.append("tx_type = ?")
        params.append(tx_type)
    if category:
        clauses.append("category = ?")
        params.append(category)
    if search:
        clauses.append("(category LIKE ? OR description LIKE ?)")
        like = f"%{search.strip()}%"
        params.extend([like, like])

    sql = f"SELECT * FROM transactions WHERE {' AND '.join(clauses)} ORDER BY tx_date DESC, id DESC"
    with get_connection() as conn:
        rows = [dict(r) for r in conn.execute(sql, params).fetchall()]
        cats = [
            r[0]
            for r in conn.execute(
                "SELECT DISTINCT category FROM transactions WHERE workspace_id = 1 ORDER BY category ASC"
            ).fetchall()
        ]
    return {"count": len(rows), "categories": cats, "transactions": rows}


@app.post("/api/transactions", status_code=201)
def create_legacy_transaction(payload: TransactionCreate) -> dict:
    now = _now_iso()
    with get_connection() as conn:
        cur = conn.execute(
            """
            INSERT INTO transactions (workspace_id, tx_date, tx_type, category, amount, description, status, created_at)
            VALUES (1, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                payload.tx_date,
                payload.tx_type,
                payload.category,
                round(payload.amount, 2),
                payload.description,
                payload.status,
                now,
            ),
        )
        row = dict(conn.execute("SELECT * FROM transactions WHERE id = ?", (cur.lastrowid,)).fetchone())
    return row


@app.put("/api/transactions/{tx_id}")
def update_legacy_transaction(tx_id: int, payload: TransactionCreate) -> dict:
    with get_connection() as conn:
        existing = conn.execute("SELECT id FROM transactions WHERE id = ? AND workspace_id = 1", (tx_id,)).fetchone()
        if existing is None:
            raise HTTPException(status_code=404, detail="Transaction not found.")
        conn.execute(
            """
            UPDATE transactions
            SET tx_date = ?, tx_type = ?, category = ?, amount = ?, description = ?, status = ?
            WHERE id = ? AND workspace_id = 1
            """,
            (
                payload.tx_date,
                payload.tx_type,
                payload.category,
                round(payload.amount, 2),
                payload.description,
                payload.status,
                tx_id,
            ),
        )
        row = dict(conn.execute("SELECT * FROM transactions WHERE id = ?", (tx_id,)).fetchone())
    return row


@app.delete("/api/transactions/{tx_id}")
def delete_legacy_transaction(tx_id: int) -> dict:
    with get_connection() as conn:
        cur = conn.execute("DELETE FROM transactions WHERE id = ? AND workspace_id = 1", (tx_id,))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Transaction not found.")
    return {"deleted": tx_id}


@app.get("/api/csv/template")
def download_csv_template() -> PlainTextResponse:
    return PlainTextResponse(
        content=SAMPLE_CSV_TEMPLATE,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=insightiq_template.csv"},
    )


@app.post("/api/csv/preview")
async def preview_legacy_csv(file: UploadFile = File(...)) -> dict:
    raw = await file.read()
    return preview_csv_bytes(raw, file.filename or "upload.csv")


@app.post("/api/csv/import")
async def import_legacy_csv(file: UploadFile = File(...)) -> dict:
    raw = await file.read()
    return import_csv_bytes(raw, file.filename or "upload.csv", workspace_id=1)


@app.get("/api/analytics/dashboard")
def get_legacy_dashboard(month: Optional[str] = Query(default=None, pattern=r"^\d{4}-\d{2}$")) -> dict:
    workspace, transactions = _load_workspace_and_transactions(workspace_id=1)
    return compute_dashboard_analytics(workspace=workspace, transactions=transactions, focus_month=month)


@app.get("/api/analytics/pnl")
def get_legacy_pnl() -> dict:
    workspace, transactions = _load_workspace_and_transactions(workspace_id=1)
    analytics = compute_dashboard_analytics(workspace=workspace, transactions=transactions)
    return {
        "workspace": analytics["workspace"],
        "monthly_series": analytics["monthly_series"],
        "expense_breakdown": analytics["expense_breakdown"],
        "revenue_breakdown": analytics["revenue_breakdown"],
    }


@app.post("/api/insights/ask")
def ask_legacy_insights(payload: InsightQuestion) -> dict:
    workspace, transactions = _load_workspace_and_transactions(workspace_id=1)
    analytics = compute_dashboard_analytics(workspace=workspace, transactions=transactions, focus_month=payload.month)
    return answer_grounded_question(payload.question, analytics)


@app.get("/api/analytics/report/export")
def export_legacy_monthly_report(month: Optional[str] = Query(default=None, pattern=r"^\d{4}-\d{2}$")) -> PlainTextResponse:
    workspace, transactions = _load_workspace_and_transactions(workspace_id=1)
    analytics = compute_dashboard_analytics(workspace=workspace, transactions=transactions, focus_month=month)
    content = render_markdown_report(analytics)
    filename = f"insightiq_report_{analytics['focus_month'] or 'all'}.md"
    return PlainTextResponse(
        content=content,
        media_type="text/markdown",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )


# Backward-compatible function aliases for tests & scripts
get_dashboard = get_legacy_dashboard
get_workspace = get_legacy_workspace
update_workspace = update_legacy_workspace
reset_workspace = reset_legacy_workspace
list_transactions = list_legacy_transactions
create_transaction = create_legacy_transaction
update_transaction = update_legacy_transaction
delete_transaction = delete_legacy_transaction
ask_insights = ask_legacy_insights
export_monthly_report = export_legacy_monthly_report
seed_demo = seed_legacy_demo

