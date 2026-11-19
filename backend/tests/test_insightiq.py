"""Unit and API handler integration tests for InsightIQ backend."""

from __future__ import annotations

import os
import sys
import tempfile
import unittest
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app import main as api  # noqa: E402
from app.auth import decode_access_token
from app.db import get_connection, init_db  # noqa: E402
from app.models import (
    InsightQuestion,
    TransactionCreate,
    UserLogin,
    UserRegister,
    WorkspaceCreate,
    WorkspaceUpdate,
)  # noqa: E402


class InsightIQBackendTests(unittest.TestCase):
    """End-to-end backend endpoint and financial calculation tests with isolated SQLite DB."""

    def setUp(self) -> None:
        self._tmpdir = tempfile.TemporaryDirectory()
        self.db_file = Path(self._tmpdir.name) / "test_insightiq.db"
        os.environ["INSIGHTIQ_DB_PATH"] = str(self.db_file)
        os.environ.pop("INSIGHTIQ_LLM_API_KEY", None)
        init_db(seed_demo_if_empty=True)

    def tearDown(self) -> None:
        self._tmpdir.cleanup()

    def test_health_and_seeded_demo_dashboard(self) -> None:
        health = api.health_check()
        self.assertEqual(health["status"], "ok")
        self.assertEqual(health["ai"]["mode"], "deterministic_grounded")

        dash = api.get_dashboard()
        self.assertTrue(dash["has_data"])
        self.assertEqual(len(dash["monthly_series"]), 8)
        self.assertEqual(len(dash["forecast_series"]), 6)
        self.assertGreater(dash["kpis"]["trailing_net_burn"], 0)
        self.assertIsNotNone(dash["kpis"]["runway_months"])
        self.assertTrue(dash["summary"]["headline"])

    def test_reset_workspace_and_manual_crud_burn_runway(self) -> None:
        api.reset_workspace()
        ws = api.update_workspace(
            WorkspaceUpdate(name="SeedTest Co", currency="USD", starting_cash=20000.0)
        )
        self.assertEqual(ws["name"], "SeedTest Co")

        empty_dash = api.get_dashboard()
        self.assertFalse(empty_dash["has_data"])
        self.assertEqual(empty_dash["kpis"]["current_cash"], 20000.0)

        entries = [
            TransactionCreate(tx_date="2026-09-05", tx_type="revenue", category="SaaS", amount=4000, status="cleared"),
            TransactionCreate(tx_date="2026-09-10", tx_type="revenue", category="Setup", amount=2000, status="pending"),
            TransactionCreate(tx_date="2026-09-01", tx_type="expense", category="Payroll", amount=10000, status="cleared"),
            TransactionCreate(tx_date="2026-10-05", tx_type="revenue", category="SaaS", amount=5000, status="cleared"),
            TransactionCreate(tx_date="2026-10-01", tx_type="expense", category="Payroll", amount=14000, status="cleared"),
        ]
        created_ids = [api.create_transaction(e)["id"] for e in entries]

        dash = api.get_dashboard()
        kpis = dash["kpis"]
        self.assertEqual(kpis["current_cash"], 5000.0)
        self.assertEqual(kpis["trailing_net_burn"], 7500.0)
        self.assertEqual(kpis["runway_months"], 0.7)
        self.assertEqual(kpis["runway_status"], "critical")

        alert_codes = {a["code"] for a in dash["alerts"]}
        self.assertIn("LOW_RUNWAY", alert_codes)
        self.assertIn("EXPENSE_SPIKE", alert_codes)
        self.assertIn("PENDING_RECEIVABLES", alert_codes)

        updated = api.update_transaction(
            created_ids[-1],
            TransactionCreate(tx_date="2026-10-01", tx_type="expense", category="Payroll", amount=2000, status="cleared"),
        )
        self.assertEqual(updated["amount"], 2000.0)
        deleted = api.delete_transaction(created_ids[-1])
        self.assertEqual(deleted["deleted"], created_ids[-1])

    def test_cash_flow_positive_runway_handling(self) -> None:
        api.reset_workspace()
        api.update_workspace(WorkspaceUpdate(starting_cash=10000.0))
        api.create_transaction(
            TransactionCreate(tx_date="2026-10-05", tx_type="revenue", category="Sales", amount=15000, status="cleared")
        )
        api.create_transaction(
            TransactionCreate(tx_date="2026-10-08", tx_type="expense", category="Ops", amount=5000, status="cleared")
        )
        dash = api.get_dashboard()
        self.assertIsNone(dash["kpis"]["runway_months"])
        self.assertEqual(dash["kpis"]["runway_status"], "healthy")
        self.assertEqual(dash["kpis"]["trailing_net_burn"], 0.0)

    def test_csv_preview_import_qa_and_export(self) -> None:
        api.reset_workspace()
        csv_bytes = (
            "transaction_date,kind,category,value,memo,status\n"
            "2026-10-02,income,SaaS,9500,Customer plans,cleared\n"
            "2026-10-04,spend,Hosting,1500,Cloud servers,cleared\n"
            "bad-date,expense,Tools,-10,Invalid row,cleared\n"
        ).encode("utf-8")

        prev = api.preview_csv_bytes(csv_bytes, "test.csv")
        self.assertEqual(prev["valid_count"], 2)
        self.assertEqual(prev["error_count"], 1)

        imp = api.import_csv_bytes(csv_bytes, "test.csv")
        self.assertEqual(imp["imported_rows"], 2)
        self.assertEqual(imp["skipped_rows"], 1)

        qa = api.ask_insights(InsightQuestion(question="What is my burn and runway?"))
        self.assertEqual(qa["mode"], "deterministic_grounded")
        self.assertIn("cited_metrics", qa)

        rep = api.export_monthly_report()
        self.assertIn("Financial Intelligence Report", rep.body.decode("utf-8"))

    def test_auth_registration_and_login_flow(self) -> None:
        reg_payload = UserRegister(
            email="founder@novasaas.io",
            password="StrongPassword123!",
            full_name="Alex Founder",
            startup_name="NovaSaas Inc",
            currency="USD",
            starting_cash=50000.0,
        )
        res = api.register_user(reg_payload)
        self.assertIn("access_token", res)
        self.assertEqual(res["user"]["email"], "founder@novasaas.io")
        self.assertEqual(res["active_workspace"]["name"], "NovaSaas Inc")
        self.assertEqual(res["active_workspace"]["starting_cash"], 50000.0)

        # Token must decode cleanly
        decoded = decode_access_token(res["access_token"])
        self.assertIsNotNone(decoded)
        self.assertEqual(decoded["sub"], "founder@novasaas.io")

        # Duplicate registration should raise 400
        from fastapi import HTTPException
        with self.assertRaises(HTTPException) as ctx:
            api.register_user(reg_payload)
        self.assertEqual(ctx.exception.status_code, 400)

        # Login with correct password
        login_res = api.login_user(UserLogin(email="founder@novasaas.io", password="StrongPassword123!"))
        self.assertIn("access_token", login_res)
        self.assertEqual(login_res["user"]["email"], "founder@novasaas.io")

        # Login with incorrect password should raise 401
        with self.assertRaises(HTTPException) as ctx:
            api.login_user(UserLogin(email="founder@novasaas.io", password="WrongPassword!"))
        self.assertEqual(ctx.exception.status_code, 401)

    def test_multitenant_workspace_isolation(self) -> None:
        from fastapi import HTTPException

        # Register User A (Alpha Co)
        user_a_res = api.register_user(
            UserRegister(
                email="alice@alpha.io",
                password="PasswordAlice123!",
                full_name="Alice Alpha",
                startup_name="Alpha Co",
                currency="USD",
                starting_cash=30000.0,
            )
        )
        user_a = user_a_res["user"]
        ws_a = user_a_res["active_workspace"]

        # Register User B (Beta Co)
        user_b_res = api.register_user(
            UserRegister(
                email="bob@beta.io",
                password="PasswordBob123!",
                full_name="Bob Beta",
                startup_name="Beta Co",
                currency="EUR",
                starting_cash=10000.0,
            )
        )
        user_b = user_b_res["user"]
        ws_b = user_b_res["active_workspace"]

        # Verify workspaces have different IDs
        self.assertNotEqual(ws_a["id"], ws_b["id"])

        # User A creates a transaction in Alpha Co
        tx_a = api.create_v1_transaction(
            payload=TransactionCreate(
                tx_date="2026-10-01",
                tx_type="revenue",
                category="SaaS",
                amount=5000.0,
                status="cleared",
            ),
            ws=ws_a,
            user=user_a,
        )
        self.assertEqual(tx_a["amount"], 5000.0)

        # User B queries their transactions in Beta Co -> must see 0 transactions!
        tx_list_b = api.list_v1_transactions(ws=ws_b)
        self.assertEqual(tx_list_b["count"], 0)
        self.assertEqual(len(tx_list_b["transactions"]), 0)

        # User B dashboard -> has_data must be False
        dash_b = api.get_v1_dashboard(ws=ws_b)
        self.assertFalse(dash_b["has_data"])
        self.assertEqual(dash_b["workspace"]["name"], "Beta Co")
        self.assertEqual(dash_b["kpis"]["current_cash"], 10000.0)

        # User B attempts to access User A's workspace details directly -> must raise 403 Forbidden!
        with self.assertRaises(HTTPException) as ctx:
            api.get_workspace_details(ws_id=ws_a["id"], user=user_b)
        self.assertEqual(ctx.exception.status_code, 403)

        # User A creates an additional workspace
        extra_ws = api.create_workspace(
            payload=WorkspaceCreate(name="Alpha Mobile App", currency="USD", starting_cash=5000.0),
            user=user_a,
        )
        self.assertEqual(extra_ws["name"], "Alpha Mobile App")

        # User A lists workspaces -> sees both Alpha Co and Alpha Mobile App
        user_a_workspaces = api.list_workspaces(user=user_a)
        self.assertEqual(len(user_a_workspaces), 2)
        ws_names = {w["name"] for w in user_a_workspaces}
        self.assertIn("Alpha Co", ws_names)
        self.assertIn("Alpha Mobile App", ws_names)

        # Verify audit logs recorded events
        with get_connection() as conn:
            logs = conn.execute("SELECT * FROM audit_logs WHERE workspace_id = ?", (ws_a["id"],)).fetchall()
            actions = {l["action"] for l in logs}
            self.assertIn("USER_REGISTERED", actions)
            self.assertIn("TX_CREATED", actions)


if __name__ == "__main__":
    unittest.main()
