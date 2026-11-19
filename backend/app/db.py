"""Multi-tenant SQLite persistence, schema migrations, and demo seeding for InsightIQ."""

from __future__ import annotations

import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterator, Optional

from .auth import hash_password

DEFAULT_DB_PATH = Path(__file__).resolve().parents[1] / "insightiq.db"


def get_db_path() -> Path:
    """Resolve active SQLite database path (respects INSIGHTIQ_DB_PATH override)."""
    override = os.environ.get("INSIGHTIQ_DB_PATH")
    return Path(override) if override else DEFAULT_DB_PATH


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


@contextmanager
def get_connection() -> Iterator[sqlite3.Connection]:
    """Open a SQLite connection with row factory and foreign keys enabled."""
    db_path = get_db_path()
    db_path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


SCHEMA_SQL = """
CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    is_active INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspaces (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL DEFAULT 'NovaFlow SaaS (Pre-Seed)',
    currency TEXT NOT NULL DEFAULT 'USD',
    starting_cash REAL NOT NULL DEFAULT 185000.0 CHECK (starting_cash >= 0),
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS workspace_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role TEXT NOT NULL DEFAULT 'owner' CHECK (role IN ('owner', 'admin', 'viewer')),
    created_at TEXT NOT NULL,
    UNIQUE(workspace_id, user_id)
);

CREATE TABLE IF NOT EXISTS csv_imports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    filename TEXT NOT NULL,
    imported_rows INTEGER NOT NULL,
    skipped_rows INTEGER NOT NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    tx_date TEXT NOT NULL,
    tx_type TEXT NOT NULL CHECK (tx_type IN ('revenue', 'expense')),
    category TEXT NOT NULL,
    amount REAL NOT NULL CHECK (amount > 0),
    description TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'cleared' CHECK (status IN ('cleared', 'pending')),
    import_id INTEGER REFERENCES csv_imports(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    action TEXT NOT NULL,
    entity_type TEXT NOT NULL,
    entity_id INTEGER,
    details TEXT,
    created_at TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_transactions_ws_date ON transactions(workspace_id, tx_date);
CREATE INDEX IF NOT EXISTS idx_transactions_ws_type ON transactions(workspace_id, tx_type);
CREATE INDEX IF NOT EXISTS idx_members_user ON workspace_members(user_id);
"""

# 8-month realistic pre-seed startup ledger showing growth, delayed receivables, and a recent burn jump.
DEMO_TRANSACTIONS: list[tuple[str, str, str, float, str, str]] = [
    # 2026-04
    ("2026-04-03", "revenue", "SaaS Subscriptions", 9200.0, "Starter & Pro monthly plans", "cleared"),
    ("2026-04-14", "revenue", "Onboarding Services", 2800.0, "Implementation package - Pilot Co", "cleared"),
    ("2026-04-01", "expense", "Payroll & Founders", 12500.0, "2 founders + 1 contract engineer", "cleared"),
    ("2026-04-05", "expense", "Cloud & Infrastructure", 1450.0, "AWS hosting & managed DB", "cleared"),
    ("2026-04-11", "expense", "Software & SaaS Tools", 720.0, "Figma, GitHub, analytics", "cleared"),
    ("2026-04-18", "expense", "Marketing & Growth", 2100.0, "Search ads & launch assets", "cleared"),
    ("2026-04-25", "expense", "Operations & Legal", 1100.0, "Incorporation & bookkeeping", "cleared"),
    # 2026-05
    ("2026-05-04", "revenue", "SaaS Subscriptions", 11400.0, "MRR growth (+24%)", "cleared"),
    ("2026-05-19", "revenue", "Onboarding Services", 2400.0, "Team training workshop", "cleared"),
    ("2026-05-01", "expense", "Payroll & Founders", 12500.0, "Core team salaries", "cleared"),
    ("2026-05-06", "expense", "Cloud & Infrastructure", 1580.0, "AWS compute & logging", "cleared"),
    ("2026-05-12", "expense", "Software & SaaS Tools", 780.0, "CRM & dev tooling", "cleared"),
    ("2026-05-20", "expense", "Marketing & Growth", 2650.0, "Content & LinkedIn campaign", "cleared"),
    ("2026-05-27", "expense", "Operations & Legal", 950.0, "Co-working & office ops", "cleared"),
    # 2026-06
    ("2026-06-03", "revenue", "SaaS Subscriptions", 13600.0, "Annual + monthly SaaS renewals", "cleared"),
    ("2026-06-21", "revenue", "Consulting & Setup", 3100.0, "Custom API integration", "cleared"),
    ("2026-06-01", "expense", "Payroll & Founders", 14200.0, "Added part-time frontend contractor", "cleared"),
    ("2026-06-08", "expense", "Cloud & Infrastructure", 1720.0, "Redis cache & higher tier RDS", "cleared"),
    ("2026-06-16", "expense", "Software & SaaS Tools", 890.0, "Intercom & Notion", "cleared"),
    ("2026-06-22", "expense", "Marketing & Growth", 3100.0, "Founder podcast sponsorships", "cleared"),
    ("2026-06-28", "expense", "Operations & Legal", 1250.0, "Accounting & compliance software", "cleared"),
    # 2026-07
    ("2026-07-04", "revenue", "SaaS Subscriptions", 16200.0, "Self-serve signup acceleration", "cleared"),
    ("2026-07-18", "revenue", "Enterprise Retainer", 5500.0, "Quarterly pilot contract", "cleared"),
    ("2026-07-01", "expense", "Payroll & Founders", 14200.0, "Core payroll", "cleared"),
    ("2026-07-07", "expense", "Cloud & Infrastructure", 1890.0, "Traffic peak server scaling", "cleared"),
    ("2026-07-14", "expense", "Software & SaaS Tools", 950.0, "Security scanning & CI tools", "cleared"),
    ("2026-07-23", "expense", "Marketing & Growth", 3800.0, "Targeted founder newsletter ads", "cleared"),
    ("2026-07-29", "expense", "Operations & Legal", 800.0, "Tax filing advisory", "cleared"),
    # 2026-08
    ("2026-08-05", "revenue", "SaaS Subscriptions", 18900.0, "Expansion revenue from tier upgrades", "cleared"),
    ("2026-08-15", "revenue", "Enterprise Retainer", 5500.0, "Retainer month 2", "cleared"),
    ("2026-08-01", "expense", "Payroll & Founders", 16800.0, "Brought on full-time backend engineer", "cleared"),
    ("2026-08-09", "expense", "Cloud & Infrastructure", 2150.0, "Production cluster upgrade", "cleared"),
    ("2026-08-17", "expense", "Software & SaaS Tools", 1120.0, "Error tracking & product telemetry", "cleared"),
    ("2026-08-22", "expense", "Marketing & Growth", 4200.0, "SaaS conference booth & collateral", "cleared"),
    ("2026-08-30", "expense", "Operations & Legal", 1450.0, "IP assignment & contract review", "cleared"),
    # 2026-09
    ("2026-09-04", "revenue", "SaaS Subscriptions", 22100.0, "240 paying customers", "cleared"),
    ("2026-09-19", "revenue", "Enterprise Retainer", 5500.0, "Retainer month 3", "cleared"),
    ("2026-09-01", "expense", "Payroll & Founders", 16800.0, "Team payroll", "cleared"),
    ("2026-09-08", "expense", "Cloud & Infrastructure", 2320.0, "Data pipelines & backups", "cleared"),
    ("2026-09-14", "expense", "Software & SaaS Tools", 1180.0, "Customer success platform", "cleared"),
    ("2026-09-21", "expense", "Marketing & Growth", 4600.0, "Paid search & founder community ads", "cleared"),
    ("2026-09-28", "expense", "Operations & Legal", 920.0, "Insurance renewal", "cleared"),
    # 2026-10
    ("2026-10-02", "revenue", "SaaS Subscriptions", 24800.0, "Strong monthly recurring revenue", "cleared"),
    ("2026-10-18", "revenue", "Enterprise Retainer", 7500.0, "Custom tier pilot billed (Net-30 invoice)", "pending"),
    ("2026-10-01", "expense", "Payroll & Founders", 19200.0, "Hired growth marketer + engineering bonus", "cleared"),
    ("2026-10-06", "expense", "Cloud & Infrastructure", 2650.0, "High throughput vector & model endpoints", "cleared"),
    ("2026-10-12", "expense", "Software & SaaS Tools", 1340.0, "AI eval tools & developer seats", "cleared"),
    ("2026-10-20", "expense", "Marketing & Growth", 5400.0, "Product Hunt push & sponsored webinars", "cleared"),
    ("2026-10-27", "expense", "Operations & Legal", 1600.0, "Legal counsel on commercial contracts", "cleared"),
    # 2026-11 (latest month with uncollected receivable)
    ("2026-11-03", "revenue", "SaaS Subscriptions", 26900.0, "Core SaaS subscription run-rate", "cleared"),
    ("2026-11-15", "revenue", "Enterprise Retainer", 9000.0, "Enterprise SLA contract (invoice pending)", "pending"),
    ("2026-11-01", "expense", "Payroll & Founders", 21500.0, "Full 5-person team payroll", "cleared"),
    ("2026-11-05", "expense", "Cloud & Infrastructure", 2980.0, "Database replicas & cache cluster", "cleared"),
    ("2026-11-10", "expense", "Software & SaaS Tools", 1450.0, "Annual security compliance subscription", "cleared"),
    ("2026-11-18", "expense", "Marketing & Growth", 6100.0, "Q4 paid acquisition push (Burn Spike)", "cleared"),
    ("2026-11-25", "expense", "Operations & Legal", 1200.0, "Bookkeeping & payroll compliance", "cleared"),
]


def init_db(seed_demo_if_empty: bool = True) -> None:
    """Initialize SQLite database, perform zero-downtime multi-tenant migrations, and seed default workspace."""
    now = _utc_now_iso()
    with get_connection() as conn:
        # Check if workspaces table exists with old CHECK (id = 1) constraint and migrate if needed
        row = conn.execute(
            "SELECT sql FROM sqlite_master WHERE type='table' AND name='workspaces'"
        ).fetchone()
        if row and "CHECK (id = 1)" in (row["sql"] or ""):
            conn.execute("PRAGMA foreign_keys = OFF;")
            conn.execute("ALTER TABLE workspaces RENAME TO _workspaces_legacy;")
            conn.execute("""
                CREATE TABLE workspaces (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    name TEXT NOT NULL DEFAULT 'NovaFlow SaaS (Pre-Seed)',
                    currency TEXT NOT NULL DEFAULT 'USD',
                    starting_cash REAL NOT NULL DEFAULT 185000.0 CHECK (starting_cash >= 0),
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
            """)
            conn.execute("""
                INSERT INTO workspaces (id, name, currency, starting_cash, created_at, updated_at)
                SELECT id, name, currency, starting_cash, created_at, updated_at FROM _workspaces_legacy;
            """)
            conn.execute("DROP TABLE _workspaces_legacy;")
            conn.execute("PRAGMA foreign_keys = ON;")

        # Check if transactions table references legacy workspaces table and repair foreign key
        tx_meta = conn.execute(
            "SELECT sql FROM sqlite_master WHERE type='table' AND name='transactions'"
        ).fetchone()
        if tx_meta and "_workspaces_legacy" in (tx_meta["sql"] or ""):
            conn.execute("PRAGMA foreign_keys = OFF;")
            conn.execute("""
                CREATE TABLE transactions_migrated (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                    tx_date TEXT NOT NULL,
                    tx_type TEXT NOT NULL CHECK (tx_type IN ('revenue', 'expense')),
                    category TEXT NOT NULL,
                    amount REAL NOT NULL CHECK (amount > 0),
                    description TEXT NOT NULL DEFAULT '',
                    status TEXT NOT NULL DEFAULT 'cleared' CHECK (status IN ('cleared', 'pending')),
                    import_id INTEGER REFERENCES csv_imports(id) ON DELETE SET NULL,
                    created_at TEXT NOT NULL
                );
            """)
            conn.execute("""
                INSERT INTO transactions_migrated (id, workspace_id, tx_date, tx_type, category, amount, description, status, import_id, created_at)
                SELECT id, workspace_id, tx_date, tx_type, category, amount, description, status, import_id, created_at FROM transactions;
            """)
            conn.execute("DROP TABLE transactions;")
            conn.execute("ALTER TABLE transactions_migrated RENAME TO transactions;")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_transactions_ws_date ON transactions(workspace_id, tx_date);")
            conn.execute("CREATE INDEX IF NOT EXISTS idx_transactions_ws_type ON transactions(workspace_id, tx_type);")
            conn.execute("PRAGMA foreign_keys = ON;")

        # Check if csv_imports table references legacy workspaces table and repair foreign key
        csv_meta = conn.execute(
            "SELECT sql FROM sqlite_master WHERE type='table' AND name='csv_imports'"
        ).fetchone()
        if csv_meta and "_workspaces_legacy" in (csv_meta["sql"] or ""):
            conn.execute("PRAGMA foreign_keys = OFF;")
            conn.execute("""
                CREATE TABLE csv_imports_migrated (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    workspace_id INTEGER NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
                    filename TEXT NOT NULL,
                    imported_rows INTEGER NOT NULL,
                    skipped_rows INTEGER NOT NULL,
                    created_at TEXT NOT NULL
                );
            """)
            conn.execute("""
                INSERT INTO csv_imports_migrated (id, workspace_id, filename, imported_rows, skipped_rows, created_at)
                SELECT id, workspace_id, filename, imported_rows, skipped_rows, created_at FROM csv_imports;
            """)
            conn.execute("DROP TABLE csv_imports;")
            conn.execute("ALTER TABLE csv_imports_migrated RENAME TO csv_imports;")
            conn.execute("PRAGMA foreign_keys = ON;")

        # Apply target multi-tenant schema
        conn.executescript(SCHEMA_SQL)

        # Ensure demo user exists
        demo_user = conn.execute("SELECT id FROM users WHERE email = 'demo@insightiq.local'").fetchone()
        if demo_user is None:
            demo_pwd_hash = hash_password("password123")
            cur = conn.execute(
                """
                INSERT INTO users (email, password_hash, full_name, is_active, created_at)
                VALUES ('demo@insightiq.local', ?, 'Demo Founder', 1, ?)
                """,
                (demo_pwd_hash, now),
            )
            demo_user_id = cur.lastrowid
        else:
            demo_user_id = demo_user["id"]

        # Ensure primary default workspace exists
        ws = conn.execute("SELECT id FROM workspaces WHERE id = 1").fetchone()
        if ws is None:
            conn.execute(
                """
                INSERT INTO workspaces (id, name, currency, starting_cash, created_at, updated_at)
                VALUES (1, 'NovaFlow SaaS (Pre-Seed)', 'USD', 185000.0, ?, ?)
                """,
                (now, now),
            )
            if seed_demo_if_empty:
                _insert_demo_rows(conn, now, workspace_id=1)

        # Ensure demo user is owner of workspace 1
        member = conn.execute(
            "SELECT id FROM workspace_members WHERE workspace_id = 1 AND user_id = ?",
            (demo_user_id,),
        ).fetchone()
        if member is None:
            conn.execute(
                """
                INSERT INTO workspace_members (workspace_id, user_id, role, created_at)
                VALUES (1, ?, 'owner', ?)
                """,
                (demo_user_id, now),
            )


def _insert_demo_rows(conn: sqlite3.Connection, now: str, workspace_id: int = 1) -> int:
    conn.executemany(
        """
        INSERT INTO transactions (workspace_id, tx_date, tx_type, category, amount, description, status, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        [(workspace_id, d, t, c, a, desc, st, now) for d, t, c, a, desc, st in DEMO_TRANSACTIONS],
    )
    return len(DEMO_TRANSACTIONS)


def reset_and_seed_demo(workspace_id: int = 1) -> int:
    """Replace all transactions in a specific workspace with the curated 8-month pre-seed demo dataset."""
    now = _utc_now_iso()
    with get_connection() as conn:
        conn.execute("DELETE FROM transactions WHERE workspace_id = ?", (workspace_id,))
        conn.execute("DELETE FROM csv_imports WHERE workspace_id = ?", (workspace_id,))
        conn.execute(
            """
            UPDATE workspaces
            SET name = 'NovaFlow SaaS (Pre-Seed)', currency = 'USD', starting_cash = 185000.0, updated_at = ?
            WHERE id = ?
            """,
            (now, workspace_id),
        )
        return _insert_demo_rows(conn, now, workspace_id=workspace_id)


def clear_workspace_transactions(workspace_id: int = 1) -> None:
    """Clear all transactions and CSV import history for a specific workspace while keeping settings."""
    with get_connection() as conn:
        conn.execute("DELETE FROM transactions WHERE workspace_id = ?", (workspace_id,))
        conn.execute("DELETE FROM csv_imports WHERE workspace_id = ?", (workspace_id,))


# --- Multi-Tenant Repository Helpers ---

def get_user_by_email(email: str) -> Optional[sqlite3.Row]:
    with get_connection() as conn:
        return conn.execute("SELECT * FROM users WHERE email = ?", (email.lower(),)).fetchone()


def get_user_by_id(user_id: int) -> Optional[sqlite3.Row]:
    with get_connection() as conn:
        return conn.execute("SELECT * FROM users WHERE id = ?", (user_id,)).fetchone()


def create_user_with_workspace(
    email: str,
    password_hash: str,
    full_name: str,
    startup_name: str,
    currency: str = "USD",
    starting_cash: float = 0.0,
) -> tuple[int, int]:
    """Atomically create a user, their initial startup workspace, and owner membership."""
    now = _utc_now_iso()
    with get_connection() as conn:
        u_cur = conn.execute(
            """
            INSERT INTO users (email, password_hash, full_name, is_active, created_at)
            VALUES (?, ?, ?, 1, ?)
            """,
            (email.lower(), password_hash, full_name, now),
        )
        user_id = u_cur.lastrowid

        w_cur = conn.execute(
            """
            INSERT INTO workspaces (name, currency, starting_cash, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (startup_name, currency, starting_cash, now, now),
        )
        workspace_id = w_cur.lastrowid

        conn.execute(
            """
            INSERT INTO workspace_members (workspace_id, user_id, role, created_at)
            VALUES (?, ?, 'owner', ?)
            """,
            (workspace_id, user_id, now),
        )
        return user_id, workspace_id


def list_user_workspaces(user_id: int) -> list[dict[str, Any]]:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT w.id, w.name, w.currency, w.starting_cash, w.created_at, w.updated_at, m.role
            FROM workspaces w
            JOIN workspace_members m ON w.id = m.workspace_id
            WHERE m.user_id = ?
            ORDER BY w.id ASC
            """,
            (user_id,),
        ).fetchall()
        return [dict(r) for r in rows]


def get_workspace_for_user(workspace_id: int, user_id: int) -> Optional[dict[str, Any]]:
    with get_connection() as conn:
        row = conn.execute(
            """
            SELECT w.id, w.name, w.currency, w.starting_cash, w.created_at, w.updated_at, m.role
            FROM workspaces w
            JOIN workspace_members m ON w.id = m.workspace_id
            WHERE w.id = ? AND m.user_id = ?
            """,
            (workspace_id, user_id),
        ).fetchone()
        return dict(row) if row else None


def create_additional_workspace(user_id: int, name: str, currency: str = "USD", starting_cash: float = 0.0) -> dict[str, Any]:
    now = _utc_now_iso()
    with get_connection() as conn:
        w_cur = conn.execute(
            """
            INSERT INTO workspaces (name, currency, starting_cash, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (name, currency, starting_cash, now, now),
        )
        workspace_id = w_cur.lastrowid
        conn.execute(
            """
            INSERT INTO workspace_members (workspace_id, user_id, role, created_at)
            VALUES (?, ?, 'owner', ?)
            """,
            (workspace_id, user_id, now),
        )
        return {
            "id": workspace_id,
            "name": name,
            "currency": currency,
            "starting_cash": starting_cash,
            "role": "owner",
            "created_at": now,
            "updated_at": now,
        }


def log_audit_event(workspace_id: int, user_id: Optional[int], action: str, entity_type: str, entity_id: Optional[int], details: str = "") -> None:
    now = _utc_now_iso()
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO audit_logs (workspace_id, user_id, action, entity_type, entity_id, details, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (workspace_id, user_id, action, entity_type, entity_id, details, now),
        )
